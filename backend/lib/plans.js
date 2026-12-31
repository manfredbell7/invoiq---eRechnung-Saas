// lib/plans.js — einzige Quelle für Tarife, Limits und Preise.
//
// Die internen Keys (starter/business/enterprise) bleiben stabil, weil DB-Werte
// und Stripe daran hängen — angezeigt werden Basis/Plus/Premium.
// Preise in Euro netto pro Monat; price_yearly gilt bei jährlicher Zahlung.

export const PLANS = {
  free: {
    name: 'Free', docs_limit: 10, price_monthly: 0, price_yearly: 0,
    features: ['10 Rechnungen/Monat', 'E-Rechnungen erstellen (XRechnung, ZUGFeRD)', 'Eigene Empfangsadresse inklusive', '5 Rechnungsdesigns + Logo & Markenfarbe', '1 Benutzer'],
  },
  starter: {
    name: 'Basis', docs_limit: 100, price_monthly: 15, price_yearly: 12,
    features: ['100 Rechnungen/Monat', 'E-Mail-Versand direkt aus invoiq', 'Scan & Import mit KI-Erkennung', 'GoBD-Archiv 10 Jahre', 'Pflichtfeld-Automatik (Leitweg-ID, Zahlungsziel)'],
  },
  business: {
    name: 'Plus', docs_limit: 500, price_monthly: 23, price_yearly: 19,
    features: ['500 Rechnungen/Monat', 'DATEV-Export (EXTF-Buchungsstapel)', 'Integrierte Buchhaltung (SKR03/04, Bilanz & GuV)', 'KI-Berater mit echten Zahlen', 'API-Zugang'],
  },
  enterprise: {
    name: 'Premium', docs_limit: 99999, price_monthly: 30, price_yearly: 25,
    features: ['Unbegrenzte Rechnungen', 'Alle Plus-Funktionen', 'Webhooks & Integrationen', 'Bevorzugter Support'],
  },
};

export const PLAN_KEYS = Object.keys(PLANS);
export const PAID_PLANS = PLAN_KEYS.filter(k => k !== 'free');
export const BILLING_INTERVALS = { monthly: 'month', yearly: 'year' };
export const TRIAL_DAYS = 14;

/** Betrag je Abrechnung in Cent (monatlich bzw. einmal im Jahr). */
export function planAmountCents(plan, billing) {
  const p = PLANS[plan];
  return billing === 'yearly' ? p.price_yearly * 12 * 100 : p.price_monthly * 100;
}
