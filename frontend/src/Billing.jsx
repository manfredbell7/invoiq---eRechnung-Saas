// src/Billing.jsx — Tarif & Abrechnung (Einstellungen)
import { useEffect, useState } from "react";
import { T, F } from "./theme.js";

const eur = (n) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
const date = (iso) => new Date(iso).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });

// In der nativen App dürfen digitale Abos laut Store-Regeln nicht über Stripe
// verkauft werden — dort zeigen wir den Tarif nur an.
export const isNativeApp = () => typeof window !== "undefined" && !!window.Capacitor?.isNativePlatform?.();

const PAID = ["starter", "business", "enterprise"];

/** Auf der Startseite gewählter Tarif (überlebt Registrierung + Einrichtung). */
export const planChoice = {
  set(plan, billing) {
    if (!PAID.includes(plan)) return this.clear();
    localStorage.setItem("invoiq_selected_plan", plan);
    localStorage.setItem("invoiq_selected_billing", billing === "yearly" ? "yearly" : "monthly");
  },
  get() {
    const plan = localStorage.getItem("invoiq_selected_plan");
    return PAID.includes(plan) ? { plan, billing: localStorage.getItem("invoiq_selected_billing") === "yearly" ? "yearly" : "monthly" } : null;
  },
  clear() {
    localStorage.removeItem("invoiq_selected_plan");
    localStorage.removeItem("invoiq_selected_billing");
  },
};

const Check = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }}>
    <path d="M3.5 8.5l3 3 6-7" stroke={T.accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function BillingTab({ api, org, notify, onOrgChange }) {
  const [plans, setPlans] = useState(null);
  const [account, setAccount] = useState(null);
  const [error, setError] = useState(null);
  const [choice] = useState(() => planChoice.get());
  const [billing, setBilling] = useState(choice?.billing || "yearly");
  const [busy, setBusy] = useState(null);
  const [confirmPlan, setConfirmPlan] = useState(null);
  const native = isNativeApp();

  const load = async () => {
    setError(null);
    try {
      const [p, a] = await Promise.all([api.getPlans(), api.getSubscription()]);
      setPlans(p); setAccount(a);
      if (a.subscription) setBilling(a.subscription.billing);
      if (a.plan !== org?.plan) onOrgChange?.();
    } catch (e) { setError(e.message || "Tarifdaten konnten nicht geladen werden."); }
  };
  useEffect(() => { load(); planChoice.clear(); }, []);

  const openPortal = async () => {
    setBusy("portal");
    try { window.location.href = (await api.openBillingPortal()).portal_url; }
    catch (e) { notify(e.message, "error"); setBusy(null); }
  };

  const book = async (plan, confirmed = false) => {
    setBusy(plan);
    try {
      const d = await api.createCheckout(plan, billing, confirmed);
      if (d.checkout_url) { window.location.href = d.checkout_url; return; }
      notify("Tarif gewechselt", "success");
      setConfirmPlan(null);
      await onOrgChange?.();
      await load();
    } catch (e) {
      if (e.code === "CHANGE_CONFIRMATION_REQUIRED") setConfirmPlan(plan);
      else notify(e.message, "error");
    }
    setBusy(null);
  };

  if (error) return (
    <div className="card" style={{ padding: 24 }}>
      <div style={{ fontSize: 13.5, color: T.textSecondary, marginBottom: 12 }}>{error}</div>
      <button className="btn btn-ghost" onClick={load}>Erneut laden</button>
    </div>
  );
  if (!plans || !account) return <div className="card" style={{ padding: 24 }}><div className="skeleton" style={{ height: 220 }} /></div>;

  const sub = account.subscription;
  const current = plans.plans.find((p) => p.id === account.plan) || plans.plans[0];
  const unlimited = current.id === "enterprise";
  const used = org?.plan_doc_used || 0;
  const limit = org?.plan_doc_limit || current.docs_limit;
  const pct = unlimited ? 0 : Math.min(100, (used / limit) * 100);
  const canBuy = account.can_manage && account.payments_available && !native;

  const status = !sub ? (current.id === "free" ? "Dauerhaft kostenlos" : "Freigeschaltet, ohne laufendes Abo")
    : sub.cancel_at_period_end ? `Gekündigt, läuft bis ${date(sub.current_period_end)}`
    : sub.status === "trialing" ? `Testphase bis ${date(sub.trial_end)}`
    : sub.status === "past_due" ? "Zahlung offen – bitte Zahlungsart prüfen"
    : `Nächste Abrechnung am ${date(sub.current_period_end)}`;

  const action = (p) => {
    if (p.id === "free") return null;
    const same = p.id === account.plan && sub;
    if (same && sub.billing === billing) return { label: "Ihr aktueller Tarif", disabled: true };
    if (sub) return { label: same ? `Auf ${billing === "yearly" ? "jährlich" : "monatlich"} umstellen` : `Zu ${p.name} wechseln` };
    return { label: account.trial_available ? `${plans.trial_days} Tage kostenlos testen` : `${p.name} buchen` };
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="card" style={{ padding: 24 }}>
        <div className="bill-head">
          <div>
            <div style={{ fontSize: 12.5, color: T.textMuted, marginBottom: 4 }}>Aktueller Tarif</div>
            <div style={{ fontFamily: F.display, fontSize: 28, fontWeight: 680, letterSpacing: "-.032em", lineHeight: 1.15, color: T.textPrimary }}>{current.name}</div>
            <div data-testid="plan-status" style={{ fontSize: 13.5, marginTop: 6, color: sub?.status === "past_due" ? T.red : T.textSecondary }}>{status}</div>
          </div>
          {account.has_customer && account.can_manage && !native && (
            <button className="btn btn-ghost" disabled={busy === "portal"} onClick={openPortal}>
              {busy === "portal" ? "Wird geöffnet …" : "Rechnungen, Zahlungsart & Kündigung"}
            </button>
          )}
        </div>
        <div style={{ marginTop: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 13, color: T.textSecondary, marginBottom: 6 }}>
            <span>Rechnungen diesen Monat</span>
            <span className="num" style={{ fontWeight: 600, color: T.textPrimary }}>{used} {unlimited ? "· unbegrenzt" : `von ${limit}`}</span>
          </div>
          {!unlimited && <div className="progress"><div className="progress-fill" style={{ width: `${pct}%`, ...(pct >= 90 ? { background: T.red } : {}) }} /></div>}
        </div>
      </div>

      {native ? (
        <div className="card" style={{ padding: 24, fontSize: 13.5, color: T.textSecondary }}>Ihr Tarif gilt auf allen Geräten. Änderungen am Tarif sind in der App nicht möglich.</div>
      ) : (
        <div className="card" style={{ padding: 24 }}>
          <div className="bill-head" style={{ marginBottom: 18 }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 600, color: T.textPrimary }}>Tarif wählen</div>
              <div style={{ fontSize: 13, color: T.textMuted, marginTop: 3 }}>Alle Preise zzgl. USt. Zahlungsart wählen Sie im nächsten Schritt.</div>
            </div>
            <div className="bill-toggle" role="group" aria-label="Abrechnungszeitraum">
              {[["monthly", "Monatlich"], ["yearly", "Jährlich"]].map(([k, l]) => (
                <button key={k} aria-pressed={billing === k} onClick={() => { setBilling(k); setConfirmPlan(null); }}>{l}</button>
              ))}
            </div>
          </div>

          <div className="bill-plans">
            {plans.plans.map((p) => {
              const isCurrent = p.id === account.plan;
              const highlight = choice ? choice.plan === p.id : false;
              const price = billing === "yearly" ? p.price_yearly : p.price_monthly;
              const saving = (p.price_monthly - p.price_yearly) * 12;
              const a = action(p);
              return (
                <div key={p.id} data-plan={p.id} className={`bill-plan${isCurrent ? " is-current" : ""}${highlight ? " is-chosen" : ""}`}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, minHeight: 24 }}>
                    <span style={{ fontWeight: 600, fontSize: 15, color: T.textPrimary }}>{p.name}</span>
                    {isCurrent ? <span className="badge badge-blue">Aktuell</span> : highlight ? <span className="badge badge-green">Ihre Auswahl</span> : null}
                  </div>
                  <div style={{ margin: "10px 0 2px", color: T.textPrimary }}>
                    <span className="num" style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-.03em" }}>{eur(price)}</span>
                    {price > 0 && <span style={{ fontSize: 13, color: T.textMuted }}> / Monat</span>}
                  </div>
                  <div style={{ fontSize: 12.5, color: T.textMuted, minHeight: 36, lineHeight: 1.45 }}>
                    {price === 0 ? "Ohne Kreditkarte" : billing === "yearly"
                      ? <>{eur(Math.round(p.price_yearly * 1200) / 100)} pro Jahr<br /><span style={{ color: T.greenText || T.green }}>{eur(Math.round(saving * 100) / 100)} gespart</span></>
                      : "Monatlich kündbar"}
                  </div>
                  <ul>{p.features.map((f) => <li key={f}><Check />{f}</li>)}</ul>
                  {a && (confirmPlan === p.id ? (
                    <div>
                      <div style={{ fontSize: 12.5, color: T.textSecondary, lineHeight: 1.5, marginBottom: 10 }}>
                        Der Wechsel gilt sofort. {sub?.status === "trialing" ? "Ihre Testphase läuft weiter." : "Bereits bezahlte Zeit wird anteilig verrechnet."}
                      </div>
                      <button className="btn btn-primary" disabled={!!busy} onClick={() => book(p.id, true)}>{busy === p.id ? "Wird gewechselt …" : "Wechsel bestätigen"}</button>
                      <button className="btn btn-ghost" style={{ marginTop: 8 }} disabled={!!busy} onClick={() => setConfirmPlan(null)}>Abbrechen</button>
                    </div>
                  ) : (
                    <button className={`btn ${(highlight || (!choice && p.id === "business")) && !a.disabled ? "btn-primary" : "btn-ghost"}`}
                      disabled={a.disabled || !canBuy || !!busy} onClick={() => sub ? setConfirmPlan(p.id) : book(p.id)}>
                      {busy === p.id ? "Weiter zu Stripe …" : a.label}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>

          <div style={{ fontSize: 12.5, color: T.textMuted, marginTop: 16, lineHeight: 1.6 }}>
            {!account.payments_available ? "Buchungen sind gerade nicht möglich. Bitte versuchen Sie es später erneut."
              : !account.can_manage ? "Nur Inhaber und Administratoren können den Tarif ändern."
              : account.trial_available ? `Die ersten ${plans.trial_days} Tage sind kostenlos. Abgebucht wird erst danach, eine Kündigung vorher kostet nichts.`
              : "Kündigen können Sie jederzeit im Kundenportal zum Ende des bezahlten Zeitraums."}
          </div>
        </div>
      )}
    </div>
  );
}
