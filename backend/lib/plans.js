// lib/plans.js — einzige Quelle für Tarife, Limits und Preise.
//
// Die internen Keys (starter/business/enterprise) bleiben stabil, weil DB-Werte
// und Stripe daran hängen — angezeigt werden Basis/Plus/Premium.
// features nennt nur, was die App heute wirklich kann. Die Startseite und die
// AGB zeigen dieselben Werte (frontend/src/plans.js, Abgleich im Test).
// Preise in Euro netto pro Monat; price_yearly gilt bei jährlicher Zahlung.

export const PLANS = {
  free: {
    name: 'Free', docs_limit: 10, price_monthly: 0, price_yearly: 0,
    features: ['10 Rechnungen pro Monat', 'Unbegrenzt E-Rechnungen empfangen', 'XRechnung, ZUGFeRD und Factur-X', 'Scan-Import, DATEV-Export und Archiv', '1 Benutzer'],
  },
  starter: {
    name: 'Basis', docs_limit: 100, price_monthly: 9.99, price_yearly: 7.99,
    features: ['100 Rechnungen pro Monat', 'Alles aus Free'],
  },
  business: {
    name: 'Plus', docs_limit: 500, price_monthly: 14.99, price_yearly: 11.99,
    features: ['500 Rechnungen pro Monat', 'Alles aus Basis', 'Zugang zum Kanzlei-Portal'],
  },
  enterprise: {
    name: 'Premium', docs_limit: 99999, price_monthly: 24.99, price_yearly: 19.99,
    features: ['Unbegrenzt Rechnungen', 'Alles aus Plus'],
  },
};

export const PLAN_KEYS = Object.keys(PLANS);
export const PAID_PLANS = PLAN_KEYS.filter(k => k !== 'free');
export const BILLING_INTERVALS = { monthly: 'month', yearly: 'year' };
export const TRIAL_DAYS = 14;

/** Betrag je Abrechnung in Cent (monatlich bzw. einmal im Jahr). */
export function planAmountCents(plan, billing) {
  const p = PLANS[plan];
  // Runden, weil z. B. 7.99 * 12 * 100 als Gleitkommazahl nicht exakt ist
  return Math.round((billing === 'yearly' ? p.price_yearly * 12 : p.price_monthly) * 100);
}
