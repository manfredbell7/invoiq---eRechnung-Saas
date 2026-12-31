// routes/payments/index.js — Tarife, Checkout, Tarifwechsel, Portal, Webhook
//
// Sicherheitsmodell:
// - Alles außer /payments/plans und /payments/webhook läuft hinter JWT-Auth;
//   buchen, wechseln und verwalten dürfen nur Owner/Admin.
// - /payments/webhook verifiziert die Stripe-Signatur über den ROHEN Body.
//   Fastify parst JSON standardmäßig, daher registriert dieses Plugin einen
//   eigenen Content-Type-Parser (encapsulated, gilt nur für /payments/*).
// - Der Tarif wird immer aus dem aktuellen Abo bei Stripe abgeleitet, nie aus
//   Angaben des Clients. Webhook und /payments/confirm nutzen denselben Weg,
//   doppelte oder vertauschte Ereignisse sind deshalb unschädlich.

import { authMiddleware, requireRole } from '../../middleware/auth.js';
import { supabase } from '../../config/database.js';
import { db } from '../../config/db.js';
import { PLANS, PLAN_KEYS, PAID_PLANS, BILLING_INTERVALS, TRIAL_DAYS } from '../../lib/plans.js';
import { getStripe, resolvePriceId, planFromSubscription, isActiveSubscription, orgPatchForSubscription, createPortalSession } from '../../lib/billing.js';

const frontendUrl = () => (process.env.FRONTEND_URL || 'https://invoiq.de').replace(/\/+$/, '');
const billingOwner = [authMiddleware, requireRole('owner', 'admin', 'super_admin')];

export async function paymentRoutes(fastify) {

  // Raw-Body für Stripe-Signaturprüfung aufheben (nur in diesem Plugin-Scope).
  fastify.addContentTypeParser('application/json', { parseAs: 'buffer' }, (req, body, done) => {
    req.rawBody = body;
    try {
      done(null, body.length ? JSON.parse(body.toString('utf8')) : {});
    } catch (err) {
      err.statusCode = 400;
      done(err, undefined);
    }
  });

  // Tarif der Organisation an den Stand des Abos angleichen. Wirft bei
  // DB-Fehlern, damit Stripe den Webhook erneut zustellt.
  const syncSubscription = async (orgId, sub) => {
    const { data: org, error } = await supabase.from('organizations')
      .select('id, plan, stripe_customer_id, stripe_subscription_id').eq('id', orgId).maybeSingle();
    if (error) throw new Error(`Organisation nicht lesbar: ${error.message}`);
    if (!org) { fastify.log.error({ orgId, sub: sub.id }, 'Abo ohne passende Organisation'); return null; }
    const patch = orgPatchForSubscription(org, sub);
    if (!patch) return null;
    await db.updateOrg(org.id, patch);
    if (patch.plan !== org.plan || patch.stripe_subscription_id !== org.stripe_subscription_id) {
      await db.createAuditLog({ org_id: org.id, action: 'plan_changed', details: { from: org.plan, to: patch.plan, subscription: sub.id, status: sub.status } });
    }
    return patch;
  };

  // Laufendes Abo der Organisation. Gleicht den Tarif nebenbei ab, falls ein
  // Webhook verloren ging (z. B. nach einer Kündigung).
  const currentSubscription = async (stripe, org) => {
    if (!org.stripe_subscription_id) return null;
    let sub;
    try {
      sub = await stripe.subscriptions.retrieve(org.stripe_subscription_id);
    } catch (err) {
      if (err.code === 'resource_missing') return null;
      throw err;
    }
    Object.assign(org, await syncSubscription(org.id, sub));
    return isActiveSubscription(sub) ? sub : null;
  };

  const subscriptionView = (sub) => sub && {
    plan: planFromSubscription(sub),
    billing: sub.items?.data?.[0]?.price?.recurring?.interval === 'year' ? 'yearly' : 'monthly',
    status: sub.status,
    trial_end: sub.trial_end ? new Date(sub.trial_end * 1000).toISOString() : null,
    current_period_end: sub.current_period_end ? new Date(sub.current_period_end * 1000).toISOString() : null,
    cancel_at_period_end: !!sub.cancel_at_period_end,
  };

  // ── GET /payments/plans — öffentliche Tarifübersicht ─────
  fastify.get('/payments/plans', async () => ({
    plans: PLAN_KEYS.map(id => ({ id, ...PLANS[id] })),
    trial_days: TRIAL_DAYS,
  }));

  // ── GET /payments/subscription — aktuelles Abo ───────────
  fastify.get('/payments/subscription', { preHandler: authMiddleware }, async (req, reply) => {
    const { org } = req;
    const view = (extra) => ({
      plan: PLANS[org.plan] ? org.plan : 'free',
      can_manage: ['owner', 'admin', 'super_admin'].includes(req.user?.role),
      has_customer: !!org.stripe_customer_id,
      trial_available: !org.stripe_customer_id,
      ...extra,
    });
    const stripe = await getStripe();
    if (!stripe) return view({ payments_available: false, subscription: null });
    try {
      const sub = await currentSubscription(stripe, org);
      return view({ payments_available: true, subscription: subscriptionView(sub) });
    } catch (err) {
      fastify.log.error(err, 'Stripe-Abo nicht abrufbar');
      return reply.code(502).send({ error: 'Abo-Daten sind gerade nicht abrufbar. Bitte später erneut versuchen.' });
    }
  });

  // ── POST /payments/checkout — buchen oder Tarif wechseln ──
  // Ohne Abo: Stripe-Checkout. Mit laufendem Abo entsteht KEIN zweites Abo —
  // der Wechsel braucht confirm_change:true und ändert das bestehende.
  fastify.post('/payments/checkout', { preHandler: billingOwner }, async (req, reply) => {
    const { plan, billing = 'monthly', confirm_change = false } = req.body || {};

    if (!PLAN_KEYS.includes(plan)) return reply.code(400).send({ error: 'Ungültiger Tarif' });
    if (!Object.hasOwn(BILLING_INTERVALS, billing)) return reply.code(400).send({ error: 'Ungültiger Abrechnungszeitraum' });
    if (!PAID_PLANS.includes(plan)) return reply.code(400).send({ error: 'Der Free-Tarif braucht keine Buchung. Ein laufendes Abo kündigen Sie im Kundenportal.' });

    const stripe = await getStripe();
    if (!stripe) {
      return reply.code(503).send({ error: 'Zahlungen sind derzeit nicht verfügbar. Bitte kontaktieren Sie den Support.' });
    }

    try {
      const metadata = { org_id: req.org.id, plan, billing };
      const sub = await currentSubscription(stripe, req.org);
      const price = await resolvePriceId(stripe, plan, billing, fastify.log);

      if (sub) {
        const item = sub.items.data[0];
        if (item.price.id === price) {
          return reply.code(409).send({ code: 'ALREADY_ACTIVE', error: `Der Tarif ${PLANS[plan].name} ist bereits aktiv.` });
        }
        if (confirm_change !== true) {
          return reply.code(409).send({ code: 'CHANGE_CONFIRMATION_REQUIRED', error: `Bitte bestätigen Sie den Wechsel zu ${PLANS[plan].name}.`, subscription: subscriptionView(sub) });
        }
        const updated = await stripe.subscriptions.update(sub.id, {
          items: [{ id: item.id, price }],
          proration_behavior: 'create_prorations',
          payment_behavior: 'error_if_incomplete',
          metadata,
        });
        await syncSubscription(req.org.id, updated);
        return { changed: true, subscription: subscriptionView(updated) };
      }

      const customer = req.org.stripe_customer_id;
      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        // Zahlungsarten kommen aus den Stripe-Einstellungen. Eine feste Liste
        // lässt den Checkout scheitern, sobald eine davon nicht aktiviert ist.
        locale: 'de',
        line_items: [{ price, quantity: 1 }],
        success_url: `${frontendUrl()}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${frontendUrl()}/?checkout=cancelled`,
        client_reference_id: req.org.id,
        // Bestandskunden: Name/Adresse aus dem Checkout übernehmen — verlangt
        // Stripe für automatic_tax und tax_id_collection.
        ...(customer
          ? { customer, customer_update: { name: 'auto', address: 'auto' } }
          : { customer_email: req.user.email }),
        metadata,
        subscription_data: {
          metadata,
          // Testphase nur einmal, nicht bei jeder Neubuchung
          ...(customer ? {} : { trial_period_days: TRIAL_DAYS }),
        },
        allow_promotion_codes: true,
        billing_address_collection: 'required',
        tax_id_collection: { enabled: true },
        automatic_tax: { enabled: true },
      });
      return { checkout_url: session.url, session_id: session.id };
    } catch (err) {
      fastify.log.error(err, 'Stripe checkout error');
      if (err.type === 'StripeCardError') {
        return reply.code(402).send({ error: 'Die Zahlung wurde abgelehnt. Bitte hinterlegen Sie im Kundenportal eine andere Zahlungsart.' });
      }
      // Nur der Stripe-Fehlercode, nie die Meldung (kann Schlüsselteile enthalten)
      return reply.code(502).send({
        error: 'Der Bezahlvorgang konnte nicht gestartet werden. Bitte später erneut versuchen.',
        reason: err.code || err.type || 'unknown',
        ...(err.param ? { param: err.param } : {}),
      });
    }
  });

  // ── POST /payments/confirm — Rückkehr aus dem Checkout ───
  // Schaltet den Tarif sofort frei, auch wenn der Webhook sich verspätet.
  fastify.post('/payments/confirm', { preHandler: authMiddleware }, async (req, reply) => {
    const sessionId = String(req.body?.session_id || '');
    if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return reply.code(400).send({ error: 'Ungültige Checkout-Sitzung' });
    const stripe = await getStripe();
    if (!stripe) return reply.code(503).send({ error: 'Zahlungen sind derzeit nicht verfügbar.' });
    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ['subscription'] });
      if (session.metadata?.org_id !== req.org.id) return reply.code(404).send({ error: 'Checkout-Sitzung nicht gefunden' });
      if (session.status !== 'complete' || !isActiveSubscription(session.subscription)) {
        return { active: false, plan: req.org.plan };
      }
      const patch = await syncSubscription(req.org.id, session.subscription);
      return { active: !!patch, plan: patch?.plan || req.org.plan, plan_name: PLANS[patch?.plan]?.name, subscription: subscriptionView(session.subscription) };
    } catch (err) {
      if (err.code === 'resource_missing') return reply.code(404).send({ error: 'Checkout-Sitzung nicht gefunden' });
      fastify.log.error(err, 'Checkout-Bestätigung fehlgeschlagen');
      return reply.code(502).send({ error: 'Die Buchung konnte noch nicht bestätigt werden. Der Tarif wird in Kürze automatisch freigeschaltet.' });
    }
  });

  // ── POST /payments/portal — Rechnungen, Zahlungsart, Kündigung ──
  fastify.post('/payments/portal', { preHandler: billingOwner }, async (req, reply) => {
    const stripe = await getStripe();
    if (!stripe) {
      return reply.code(503).send({ error: 'Abrechnungsportal derzeit nicht verfügbar.' });
    }
    // customer_id NIE vom Client übernehmen — sonst kann jeder fremde
    // Stripe-Portale öffnen. Immer aus der eigenen Org lesen.
    const customerId = req.org.stripe_customer_id;
    if (!customerId) {
      return reply.code(400).send({ error: 'Noch kein Abonnement vorhanden. Bitte zuerst einen Tarif buchen.' });
    }
    try {
      const session = await createPortalSession(stripe, customerId, `${frontendUrl()}/?open=billing`);
      return { portal_url: session.url };
    } catch (err) {
      fastify.log.error(err, 'Stripe portal error');
      return reply.code(502).send({ error: 'Portal konnte nicht geöffnet werden' });
    }
  });

  // ── POST /payments/webhook — Stripe-Ereignisse ───────────
  fastify.post('/payments/webhook', async (req, reply) => {
    const stripe = await getStripe();
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!stripe || !webhookSecret) {
      fastify.log.warn('Stripe webhook empfangen, aber Stripe ist nicht konfiguriert');
      return reply.code(503).send({ error: 'Stripe nicht konfiguriert' });
    }

    let event;
    try {
      event = stripe.webhooks.constructEvent(req.rawBody, req.headers['stripe-signature'], webhookSecret);
    } catch (err) {
      fastify.log.error(err, 'Webhook signature failed');
      return reply.code(400).send({ error: 'Webhook signature verification failed' });
    }

    fastify.log.info({ type: event.type }, 'Stripe webhook received');

    const findOrgByCustomer = async (customerId) => {
      const { data, error } = await supabase.from('organizations').select('id').eq('stripe_customer_id', customerId).limit(1);
      if (error) throw new Error(error.message);
      return data?.[0]?.id || null;
    };
    // Immer den aktuellen Stand holen: Stripe garantiert keine Reihenfolge.
    const syncById = async (subId, orgIdHint) => {
      const sub = await stripe.subscriptions.retrieve(subId);
      const orgId = sub.metadata?.org_id || orgIdHint || await findOrgByCustomer(sub.customer);
      if (orgId) await syncSubscription(orgId, sub);
      else fastify.log.error({ subId }, 'Stripe-Abo keiner Organisation zuzuordnen');
    };

    const obj = event.data.object;
    try {
      switch (event.type) {
        case 'checkout.session.completed':
          if (obj.mode === 'subscription' && obj.subscription) {
            await syncById(obj.subscription, obj.metadata?.org_id || obj.client_reference_id);
          }
          break;
        case 'customer.subscription.created':
        case 'customer.subscription.updated':
        case 'customer.subscription.deleted':
          await syncById(obj.id);
          break;
        case 'invoice.payment_failed': {
          const orgId = await findOrgByCustomer(obj.customer);
          if (orgId) await db.createAuditLog({ org_id: orgId, action: 'payment_failed', details: { stripe_invoice: obj.id } });
          fastify.log.warn({ customer: obj.customer }, 'Stripe payment failed');
          break;
        }
      }
    } catch (err) {
      // 5xx → Stripe stellt das Ereignis erneut zu
      fastify.log.error(err, 'Stripe-Webhook konnte nicht verarbeitet werden');
      return reply.code(500).send({ error: 'Verarbeitung fehlgeschlagen' });
    }

    return reply.send({ received: true });
  });
}
