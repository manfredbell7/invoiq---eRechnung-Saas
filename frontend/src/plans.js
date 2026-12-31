// Tarife für Startseite und AGB. Preise und Limits müssen zu
// backend/lib/plans.js passen — backend/tests/billing.test.js prüft das.
// In der App selbst kommen die Tarife von der API.
export const PLANS = [
  { id: "free", name: "Free", docs_limit: 10, price_monthly: 0, price_yearly: 0, docs: "10 Rechnungen pro Monat",
    features: ["Unbegrenzt E-Rechnungen empfangen", "XRechnung, ZUGFeRD und Factur-X", "Scan-Import, DATEV-Export und Archiv", "1 Benutzer"] },
  { id: "starter", name: "Basis", docs_limit: 100, price_monthly: 9.99, price_yearly: 7.99, docs: "100 Rechnungen pro Monat",
    features: ["Alles aus Free", "Für Selbstständige und kleine Betriebe"] },
  { id: "business", name: "Plus", docs_limit: 500, price_monthly: 14.99, price_yearly: 11.99, docs: "500 Rechnungen pro Monat",
    features: ["Alles aus Basis", "Zugang zum Kanzlei-Portal"] },
  { id: "enterprise", name: "Premium", docs_limit: 99999, price_monthly: 24.99, price_yearly: 19.99, docs: "Unbegrenzt Rechnungen",
    features: ["Alles aus Plus", "Keine Monatsgrenze"] },
];

export const eur = (n) => new Intl.NumberFormat("de-DE", {
  style: "currency", currency: "EUR", minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
}).format(n);
