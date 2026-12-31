// lib/billing.js — Stripe-Logik für Tarife (Preise, Kundenportal, Abo-Abgleich)
import { PLANS, PAID_PLANS, BILLING_INTERVALS, planAmountCents } from './plans.js';

/** Stripe-Client oder null, wenn kein Schlüssel gesetzt ist. */
export async function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  const { default: Stripe } = await import('stripe');
  // STRIPE_API_BASE nur für lokale Tests (z. B. stripe-mock)
  const base = process.env.STRIPE_API_BASE ? new URL(process.env.STRIPE_API_BASE) : null;
  return new Stripe(key, {
    apiVersion: '2024-06-20',
    ...(base ? { host: base.hostname, port: base.port, protocol: base.protocol.replace(':', '') } : {}),
  });
}

export const lookupKey = (plan, billing) => `invoiq_${plan}_${billing}`;
const envPriceId = (plan, billing) =>
  process.env[`STRIPE_PRICE_${plan.toUpperCase()}${billing === 'yearly' ? '_YEARLY' : ''}`];

/** Entspricht der Stripe-Preis exakt dem auf der Website beworbenen? */
export function priceMatches(price, plan, billing) {
  return !!price && price.active !== false
    && price.currency === 'eur'
    && price.unit_amount === planAmountCents(plan, billing)
    && price.recurring?.interval === BILLING_INTERVALS[billing]
    && (price.recurring?.interval_count ?? 1) === 1;
}

const priceCache = new Map();
export const clearPriceCache = () => priceCache.clear();

/**
 * Liefert die Stripe-Price-ID zum Tarif — und garantiert, dass sie den
 * beworbenen Betrag hat:
 *   1. STRIPE_PRICE_* aus der Umgebung, sofern der Betrag stimmt
 *   2. ein vorhandener Preis mit unserem lookup_key
 *   3. sonst wird Produkt + Preis einmalig in Stripe angelegt
 */
export async function resolvePriceId(stripe, plan, billing, log) {
  const key = lookupKey(plan, billing);
  if (priceCache.has(key)) return priceCache.get(key);
  const remember = (id) => { priceCache.set(key, id); return id; };

  const envId = envPriceId(plan, billing);
  if (envId) {
    try {
      const price = await stripe.prices.retrieve(envId);
      if (priceMatches(price, plan, billing)) return remember(price.id);
      log?.warn({ plan, billing, envId, amount: price.unit_amount }, 'STRIPE_PRICE_* weicht vom beworbenen Preis ab und wird ignoriert');
    } catch (err) {
      if (err.code !== 'resource_missing') throw err;
      log?.warn({ plan, billing, envId }, 'STRIPE_PRICE_* existiert in Stripe nicht');
    }
  }

  const found = await stripe.prices.list({ lookup_keys: [key], active: true, limit: 1 });
  if (priceMatches(found.data[0], plan, billing)) return remember(found.data[0].id);

  const productId = `invoiq_plan_${plan}`;
  try {
    await stripe.products.create({ id: productId, name: `invoiq ${PLANS[plan].name}`, metadata: { plan } });
  } catch (err) {
    if (err.code !== 'resource_already_exists') throw err;
  }
  const amount = planAmountCents(plan, billing);
  const price = await stripe.prices.create({
    product: productId,
    currency: 'eur',
    unit_amount: amount,
    recurring: { interval: BILLING_INTERVALS[billing] },
    tax_behavior: 'exclusive', // beworben wird netto zzgl. USt.
    lookup_key: key,
    transfer_lookup_key: true,
    metadata: { plan, billing },
  }, { idempotencyKey: `${key}_${amount}` });
  log?.info({ plan, billing, price: price.id }, 'Stripe-Preis angelegt');
  return remember(price.id);
}

/** Tarif eines Abos: zuerst aus dem tatsächlich gebuchten Preis, dann Metadata. */
export function planFromSubscription(sub) {
  const price = sub.items?.data?.[0]?.price;
  for (const plan of PAID_PLANS) {
    for (const billing of Object.keys(BILLING_INTERVALS)) {
      if (!price) break;
      if (price.lookup_key === lookupKey(plan, billing) || price.id === envPriceId(plan, billing)) return plan;
    }
  }
  if (PAID_PLANS.includes(price?.metadata?.plan)) return price.metadata.plan;
  return PAID_PLANS.includes(sub.metadata?.plan) ? sub.metadata.plan : null;
}

const ACTIVE = ['active', 'trialing', 'past_due'];
const ENDED = ['canceled', 'unpaid', 'incomplete_expired'];
export const isActiveSubscription = (sub) => ACTIVE.includes(sub?.status);

/**
 * Welche Änderung an der Organisation folgt aus dem Abo-Stand? null = keine.
 * Das Ende eines ALTEN Abos darf den Tarif eines neueren nicht zurücksetzen.
 */
export function orgPatchForSubscription(org, sub) {
  if (isActiveSubscription(sub)) {
    const plan = planFromSubscription(sub);
    if (!plan) return null;
    return {
      plan,
      plan_doc_limit: PLANS[plan].docs_limit,
      stripe_customer_id: typeof sub.customer === 'string' ? sub.customer : sub.customer?.id,
      stripe_subscription_id: sub.id,
    };
  }
  if (ENDED.includes(sub.status) && org.stripe_subscription_id === sub.id) {
    return { plan: 'free', plan_doc_limit: PLANS.free.docs_limit, stripe_subscription_id: null };
  }
  return null;
}

/** Kundenportal öffnen; fehlt in Stripe eine Portal-Konfiguration, anlegen. */
export async function createPortalSession(stripe, customer, returnUrl) {
  const params = { customer, return_url: returnUrl, locale: 'de' };
  try {
    return await stripe.billingPortal.sessions.create(params);
  } catch (err) {
    if (!/configuration/i.test(err.message || '')) throw err;
    const existing = await stripe.billingPortal.configurations.list({ active: true, limit: 1 });
    const config = existing.data[0] || await stripe.billingPortal.configurations.create({
      business_profile: {
        privacy_policy_url: `${new URL(returnUrl).origin}/datenschutz`,
        terms_of_service_url: `${new URL(returnUrl).origin}/agb`,
      },
      features: {
        customer_update: { enabled: true, allowed_updates: ['email', 'address', 'name', 'tax_id'] },
        invoice_history: { enabled: true },
        payment_method_update: { enabled: true },
        subscription_cancel: { enabled: true, mode: 'at_period_end' },
      },
    });
    return stripe.billingPortal.sessions.create({ ...params, configuration: config.id });
  }
}
