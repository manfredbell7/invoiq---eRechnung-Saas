// tests/billing.test.js — Tarife, Stripe-Preise und Abo-Abgleich (ohne Netz)
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { PLANS, planAmountCents } from '../lib/plans.js';
import { resolvePriceId, priceMatches, planFromSubscription, orgPatchForSubscription, createPortalSession, clearPriceCache } from '../lib/billing.js';

const price = (over = {}) => ({ id: 'price_x', active: true, currency: 'eur', unit_amount: 1500, recurring: { interval: 'month', interval_count: 1 }, ...over });

function fakeStripe({ env, byLookup, productExists } = {}) {
  const calls = { created: [], products: [] };
  return {
    calls,
    prices: {
      retrieve: async () => { if (!env) throw Object.assign(new Error('x'), { code: 'resource_missing' }); return env; },
      list: async () => ({ data: byLookup ? [byLookup] : [] }),
      create: async (p) => { calls.created.push(p); return { id: 'price_new', ...p }; },
    },
    products: { create: async (p) => { if (productExists) throw Object.assign(new Error('x'), { code: 'resource_already_exists' }); calls.products.push(p); return p; } },
  };
}

beforeEach(() => {
  clearPriceCache();
  for (const k of Object.keys(process.env)) if (k.startsWith('STRIPE_PRICE_')) delete process.env[k];
});

test('beworbene Beträge in Cent, jährlich als Jahresbetrag', () => {
  assert.deepEqual(['starter', 'business', 'enterprise'].map(p => [planAmountCents(p, 'monthly'), planAmountCents(p, 'yearly')]),
    [[1500, 14400], [2300, 22800], [3000, 30000]]);
});

test('priceMatches prüft Betrag, Währung, Intervall und Aktivität', () => {
  assert.equal(priceMatches(price(), 'starter', 'monthly'), true);
  assert.equal(priceMatches(price({ unit_amount: 2900 }), 'starter', 'monthly'), false);
  assert.equal(priceMatches(price({ currency: 'usd' }), 'starter', 'monthly'), false);
  assert.equal(priceMatches(price(), 'starter', 'yearly'), false);
  assert.equal(priceMatches(price({ active: false }), 'starter', 'monthly'), false);
  assert.equal(priceMatches(undefined, 'starter', 'monthly'), false);
});

test('passender Preis aus der Umgebung wird genutzt', async () => {
  process.env.STRIPE_PRICE_STARTER = 'price_env';
  const s = fakeStripe({ env: price({ id: 'price_env' }) });
  assert.equal(await resolvePriceId(s, 'starter', 'monthly'), 'price_env');
  assert.equal(s.calls.created.length, 0);
});

test('veralteter Preis (29 €) wird ignoriert und der beworbene angelegt', async () => {
  process.env.STRIPE_PRICE_STARTER = 'price_alt';
  const s = fakeStripe({ env: price({ id: 'price_alt', unit_amount: 2900 }) });
  assert.equal(await resolvePriceId(s, 'starter', 'monthly'), 'price_new');
  assert.equal(s.calls.created[0].unit_amount, 1500);
  assert.equal(s.calls.created[0].tax_behavior, 'exclusive');
  assert.equal(s.calls.products[0].name, 'invoiq Basis');
});

test('vorhandener lookup_key wird wiederverwendet, vorhandenes Produkt stört nicht', async () => {
  const hit = fakeStripe({ byLookup: price({ id: 'price_lookup', unit_amount: 22800, recurring: { interval: 'year' } }) });
  assert.equal(await resolvePriceId(hit, 'business', 'yearly'), 'price_lookup');
  clearPriceCache();
  const s = fakeStripe({ productExists: true });
  assert.equal(await resolvePriceId(s, 'business', 'yearly'), 'price_new');
});

const sub = (over = {}) => ({ id: 'sub_1', status: 'active', customer: 'cus_1', metadata: { plan: 'starter' }, items: { data: [{ price: { id: 'p', lookup_key: 'invoiq_business_yearly' } }] }, ...over });

test('Tarif folgt dem gebuchten Preis, nicht veralteter Metadata', () => {
  assert.equal(planFromSubscription(sub()), 'business');
  assert.equal(planFromSubscription(sub({ items: { data: [{ price: { id: 'p' } }] } })), 'starter');
  assert.equal(planFromSubscription(sub({ items: { data: [] }, metadata: { plan: 'free' } })), null);
});

test('aktives Abo schaltet Tarif und Limit frei', () => {
  for (const status of ['active', 'trialing', 'past_due']) {
    assert.deepEqual(orgPatchForSubscription({}, sub({ status })), {
      plan: 'business', plan_doc_limit: PLANS.business.docs_limit, stripe_customer_id: 'cus_1', stripe_subscription_id: 'sub_1',
    });
  }
  assert.equal(orgPatchForSubscription({}, sub({ status: 'incomplete' })), null);
});

test('Ende des aktuellen Abos → Free, Ende eines alten Abos ändert nichts', () => {
  const ended = sub({ status: 'canceled' });
  assert.equal(orgPatchForSubscription({ stripe_subscription_id: 'sub_1' }, ended).plan, 'free');
  assert.equal(orgPatchForSubscription({ stripe_subscription_id: 'sub_neu' }, ended), null);
});

test('Kundenportal: fehlende Konfiguration wird angelegt', async () => {
  const seen = [];
  const s = { billingPortal: {
    sessions: { create: async (p) => { seen.push(p); if (!p.configuration) throw new Error('No configuration provided and your default configuration has not been created.'); return { url: 'https://portal' }; } },
    configurations: { list: async () => ({ data: [] }), create: async (c) => { assert.equal(c.features.subscription_cancel.mode, 'at_period_end'); return { id: 'bpc_1' }; } },
  } };
  assert.equal((await createPortalSession(s, 'cus_1', 'https://invoiq.de/?open=billing')).url, 'https://portal');
  assert.equal(seen[1].configuration, 'bpc_1');
});
