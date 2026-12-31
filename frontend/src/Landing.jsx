// Landing.jsx — Startseite. Hier steht nur, was die App heute kann.
// Alle Rechnungen in den Vorschauen sind erfundene Beispieldaten.
import { useEffect, useRef, useState } from "react";
import { T, F } from "./theme.js";
import { PLANS, eur } from "./plans.js";
import Wordmark from "./Wordmark.jsx";
import { SwipeRow, SlideToConfirm } from "./gestures.jsx";

const P = {
  check: "M3.5 8.5l3 3 6-7", in: "M8 2.5v7M5 7l3 3 3-3M2.5 11v2.5h11V11", send: "M13.5 2.5L7 9M13.5 2.5L9.5 13.5 7 9 2.5 6.5z",
  box: "M2.5 5.5h11v8h-11zM2 2.5h12v3H2zM6.5 8.5h3", scan: "M2.5 5.5v-3h3M10.5 2.5h3v3M13.5 10.5v3h-3M5.5 13.5h-3v-3M5 8h6",
  table: "M2.5 3h11v10h-11zM2.5 6.5h11M6.5 6.5V13", code: "M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5", chat: "M2.5 3h11v8H8l-3 2.5V11H2.5z",
  lock: "M3.5 7h9v6.5h-9zM5.5 7V5a2.5 2.5 0 015 0v2", db: "M3 4c0-2 10-2 10 0s-10 2-10 0v8c0 2 10 2 10 0V4M3 8c0 2 10 2 10 0", warn: "M8 2.5l6 11H2zM8 6.5v3M8 11.6v.1", user: "M8 8a2.7 2.7 0 100-5.4A2.7 2.7 0 008 8zM3 13.5c.6-2.6 2.500-3.700 5-3.700s4.400 1.100 5 3.700",
};
const I = ({ d, size = 18 }) => <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d={d} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Head = ({ title, children }) => <div className="ln-head reveal"><h2 className="display">{title}</h2>{children && <p>{children}</p>}</div>;

/* ── Vorschau im Hero ─────────────────────────────────────── */
const SCREENS = ["Eingang", "Prüfung", "Versand", "Archiv"];

function Demo() {
  const [at, setAt] = useState(0);
  const [fixed, setFixed] = useState(false);
  const [sent, setSent] = useState(false);
  const tab = (i) => (e) => {
    const n = e.key === "ArrowRight" ? (i + 1) % 4 : e.key === "ArrowLeft" ? (i + 3) % 4 : -1;
    if (n >= 0) { e.preventDefault(); setAt(n); e.currentTarget.parentNode.children[n].focus(); }
  };
  return (
    <div className="ln-demo">
      <div className="ln-phone">
        <div className="ln-phone-top"><b>{SCREENS[at]}</b><span>Beispieldaten</span></div>
        <SwipeRow label="Vorschau der App" index={at} onIndex={setAt} dots={false}>
          <div className="ln-screen">
            <p className="ln-lead">3 neue E-Rechnungen</p>
            {[["Papierhaus Elbe", "ZUGFeRD", "284,41 €"], ["Netzwerk Lindner", "XRechnung", "1.190,00 €"], ["Bürobedarf Kranz", "Factur-X", "76,16 €"]].map(([n, f, a]) =>
              <div className="ln-line" key={n}><span className="ln-ic"><I d={P.in} /></span><span><b>{n}</b><small>{f}</small></span><strong>{a}</strong></div>)}
            <p className="ln-note">Ihr Unternehmen bekommt eine eigene Empfangsadresse, zum Beispiel <span className="mono">muster-gmbh@rechnungen.invoiq.de</span></p>
          </div>
          <div className="ln-screen">
            <p className="ln-lead">{fixed ? "Bereit zum Versand" : "1 Angabe fehlt"}</p>
            {["Rechnungsnummer", "Steuerbetrag", "Umsatzsteuer-ID"].map((n) => <div className="ln-line" key={n}><span className="ln-ic ok"><I d={P.check} /></span><span><b>{n}</b><small>vorhanden</small></span></div>)}
            <div className="ln-line"><span className={`ln-ic ${fixed ? "ok" : "warn"}`}><I d={fixed ? P.check : P.warn} /></span><span><b>Anschrift des Käufers</b><small>{fixed ? "ergänzt" : "fehlt noch"}</small></span>
              {!fixed && <button className="btn btn-ghost" onClick={() => setFixed(true)}>Ergänzen</button>}</div>
          </div>
          <div className="ln-screen">
            <p className="ln-lead">Rechnung 2026-041</p>
            <div className="ln-bill"><span>An</span><b>Tischlerei Vogt</b><span>Betrag</span><b className="big">1.428,00 €</b><span>Format</span><b>ZUGFeRD, PDF mit XML</b></div>
            <SlideToConfirm label="Zum Senden schieben" doneLabel="Versendet (Beispiel)" done={sent} onConfirm={() => setSent(true)} />
            <button className="ln-reset" style={{ visibility: sent ? "visible" : "hidden" }} onClick={() => setSent(false)}>Noch einmal ausprobieren</button>
          </div>
          <div className="ln-screen">
            <p className="ln-lead">Im Archiv bis 2036</p>
            {[["2026-040", "a91f…7c02"], ["2026-039", "5d3e…b81a"], ["2026-038", "0c77…e4f9"]].map(([n, h]) =>
              <div className="ln-line" key={n}><span className="ln-ic ok"><I d={P.lock} /></span><span><b>{n}</b><small className="mono">SHA-256 {h}</small></span></div>)}
            <p className="ln-note">Der Prüfwert zeigt, ob eine archivierte Datei nachträglich verändert wurde.</p>
          </div>
        </SwipeRow>
        <div className="ln-tabs" role="tablist" aria-label="Bereiche der Vorschau">
          {SCREENS.map((n, i) => <button key={n} role="tab" aria-selected={at === i} tabIndex={at === i ? 0 : -1} onKeyDown={tab(i)} onClick={() => setAt(i)}><I d={[P.in, P.check, P.send, P.box][i]} />{n}</button>)}
        </div>
      </div>
      <p className="ln-hint">Wischen oder tippen Sie durch die Vorschau</p>
    </div>
  );
}

/* ── Fristen ──────────────────────────────────────────────── */
const DATES = [
  { d: "2025-01-01", l: "1. Januar 2025", t: "Empfang", x: "Alle Unternehmen im Inland müssen E-\u2060Rechnungen von Geschäftskunden empfangen können." },
  { d: "2027-01-01", l: "1. Januar 2027", t: "Versand über 800.000 €", x: "Wer 2026 mehr als 800.000 € umgesetzt hat, muss an andere Unternehmen E-\u2060Rechnungen senden." },
  { d: "2028-01-01", l: "1. Januar 2028", t: "Versand für alle", x: "Die Übergangsfrist endet. Ab jetzt gilt die Pflicht unabhängig vom Umsatz." },
];

function Duty() {
  const [k, setK] = useState(400);
  const [small, setSmall] = useState(false);
  const now = new Date();
  const next = DATES.findIndex((x) => new Date(x.d + "T00:00:00") > now);
  const big = k > 800;
  const sendFrom = new Date(big ? "2027-01-01T00:00:00" : "2028-01-01T00:00:00");
  const due = sendFrom <= now;
  return <>
    <ol className="ln-dates reveal">
      {DATES.map((x, i) => { const on = new Date(x.d + "T00:00:00") <= now;
        return <li key={x.d} className={on ? "on" : ""}><span className="ln-state">{on ? "Gilt bereits" : i === next ? "Als Nächstes" : "Danach"}</span><time dateTime={x.d}>{x.l}</time><h3>{x.t}</h3><p>{x.x}</p></li>; })}
    </ol>
    <div className="ln-duty reveal">
      <div>
        <h3>Was gilt für mich?</h3>
        <label className="ln-range"><span>Umsatz im Jahr 2026</span><output>{k >= 1500 ? "über 1,5 Mio. €" : `${new Intl.NumberFormat("de-DE").format(k * 1000)} €`}</output>
          <input type="range" min="0" max="1500" step="25" value={k} disabled={small} onChange={(e) => setK(+e.target.value)} /></label>
        <label className="ln-check"><input type="checkbox" checked={small} onChange={(e) => setSmall(e.target.checked)} />Ich bin Kleinunternehmer nach § 19 UStG</label>
      </div>
      <div className="ln-answer" aria-live="polite">
        <p><span>Empfangen</span><b>Pflicht seit 1. Januar 2025</b></p>
        <p><span>Senden</span><b>{small ? "Keine Pflicht, freiwillig möglich" : due ? `Pflicht seit 1. Januar ${big ? 2027 : 2028}` : `Pflicht ab 1. Januar ${big ? 2027 : 2028}`}</b></p>
        <small>Gilt für Umsätze zwischen inländischen Unternehmen. Ausgenommen sind unter anderem Rechnungen bis 250 € und an Privatkunden. Quelle: <a href="https://www.bundesfinanzministerium.de/Content/DE/FAQ/e-rechnung.html" target="_blank" rel="noopener noreferrer">Bundesfinanzministerium</a>. Keine Steuerberatung.</small>
      </div>
    </div>
  </>;
}

/* ── Rechnungsdesigns ─────────────────────────────────────── */
const DESIGNS = [["Klassisch", { band: 1, fill: 1 }], ["Modern", { big: 1 }], ["Kompakt", { tight: 1 }], ["Elegant", { serif: 1 }], ["Markant", { dark: 1, big: 1, fill: 1 }]];
const COLORS = [["Blau", "#1F5BF5"], ["Petrol", "#0A736E"], ["Weinrot", "#9B1C3B"], ["Violett", "#6A45CF"], ["Graphit", "#27324A"]];

function Designs() {
  const [at, setAt] = useState(0);
  const [c, setC] = useState(COLORS[0][1]);
  return (
    <div className="ln-designs reveal">
      <div className="ln-designs-text">
        <h3>Ihre Rechnung, Ihr Auftritt</h3>
        <p>Wählen Sie eines von fünf Designs, laden Sie Ihr Logo hoch und legen Sie Ihre Firmenfarbe fest.</p>
        <div className="ln-chips" role="group" aria-label="Design">{DESIGNS.map(([n], i) => <button key={n} aria-pressed={at === i} onClick={() => setAt(i)}>{n}</button>)}</div>
        <div className="ln-colors" role="group" aria-label="Farbe">{COLORS.map(([n, v]) => <button key={v} aria-label={n} aria-pressed={c === v} style={{ "--c": v }} onClick={() => setC(v)}><i /></button>)}</div>
      </div>
      <SwipeRow className="ln-papers" label="Rechnungsdesigns" index={at} onIndex={setAt} dots={false}>
        {DESIGNS.map(([n, o]) => (
          <div key={n} className={`ln-paper${o.serif ? " serif" : ""}${o.tight ? " tight" : ""}`} style={{ "--c": c }}>
            {(o.band || o.dark) && <div className={o.dark ? "dark" : "band"}>{o.dark && <b>Rechnung</b>}</div>}
            <div className="body">
              <div className="top"><b className="logo">Muster GmbH</b><span>Beispiel</span></div>
              {!o.dark && <div className={`ttl${o.big ? " big" : ""}`}>Rechnung</div>}
              <div className="meta"><span>Nr. 2026-041</span><span>15.12.2026</span></div>
              <div className={`tb${o.fill ? " fill" : ""}`}><span>Leistung</span><span>Betrag</span></div>
              {[["Beratung", "900,00 €"], ["Umsetzung", "300,00 €"]].map(([a, b]) => <div className="tr" key={a}><span>{a}</span><span>{b}</span></div>)}
              <div className="tr"><span>19 % USt</span><span>228,00 €</span></div>
              <div className="sum"><span>Gesamt</span><span>1.428,00 €</span></div>
            </div>
          </div>))}
      </SwipeRow>
    </div>
  );
}

const STEPS = [
  [P.table, "Erfassen", "Rechnung im Formular schreiben oder ein vorhandenes Dokument einscannen. Kunden und Artikel speichern Sie für das nächste Mal."],
  [P.check, "Prüfen", "invoiq kontrolliert die Pflichtangaben der Norm EN 16931 und sagt Ihnen, welches Feld noch fehlt."],
  [P.send, "Senden", "Die Rechnung geht per E-\u2060Mail an Ihren Kunden. Alternativ laden Sie PDF oder XML herunter."],
  [P.box, "Ablegen", "Mit einem Klick kommt die Rechnung ins Archiv. DATEV-Export für die Buchhaltung inklusive."],
];
const FEATURES = [
  [P.in, "Eigene Empfangsadresse", "Lieferanten schicken E-\u2060Rechnungen an eine Adresse mit Ihrem Firmennamen. Sie erscheinen im Eingang."],
  [P.scan, "Scan-Import", "PDF oder Foto hochladen. Eine KI liest die Felder aus, Sie prüfen und übernehmen."],
  [P.table, "DATEV-Export", "Aus- und Eingangsrechnungen als Buchungsstapel im EXTF-Format herunterladen."],
  [P.chat, "KI-Berater", "Fragen zur E-\u2060Rechnung in normaler Sprache stellen. Ersetzt keine Steuerberatung."],
  [P.user, "Kanzlei-Portal", "Steuerberatung und Mandant arbeiten mit denselben Belegen. In Plus und Premium enthalten."],
  [P.code, "REST-API", "Rechnungen aus dem eigenen Shop oder ERP anlegen, mit eigenem Zugangsschlüssel."],
];
const SAFE = [
  [P.lock, "Verschlüsselt übertragen", "Die Verbindung zu invoiq läuft über TLS."],
  [P.db, "Datenbank in Frankfurt", "Ihre Rechnungsdaten liegen in einer Datenbank in Deutschland."],
  [P.box, "10 Jahre im Archiv", "Archivierte Dateien sind verschlüsselt gespeichert und tragen einen SHA-256-Prüfwert."],
];
const FAQ = [
  ["Reicht eine PDF-Rechnung noch aus?", "Eine einfache PDF ist keine E-\u2060Rechnung. Gefordert ist ein strukturiertes Format wie XRechnung oder ZUGFeRD ab Version 2.0.1. Bei ZUGFeRD steckt die XML-Datei in einer normal lesbaren PDF."],
  ["Was passiert, wenn mein Monatslimit erreicht ist?", "Sie können bis zum nächsten Monat keine weiteren Rechnungen erstellen oder wechseln in einen größeren Tarif. Es entstehen keine Zusatzkosten. Der Empfang bleibt unbegrenzt."],
  ["Kann ich über das Peppol-Netz senden?", "Noch nicht. Sie können das Format Peppol BIS erzeugen und herunterladen. Der direkte Versand über das Netz ist noch nicht freigeschaltet."],
  ["Was passiert mit meinen Daten beim Scan-Import?", "Das Dokument geht zur Erkennung an den KI-Anbieter Anthropic. Beim Hochladen fragen wir Sie vorher. Bei PDF-Anhängen, die per E-\u2060Mail eingehen, passiert die Erkennung automatisch."],
  ["Wie kündige ich?", "Unter „Einstellungen“, „Tarif & Abrechnung“ zum Ende des bezahlten Zeitraums. Danach nutzen Sie den kostenlosen Tarif weiter."],
];

export default function Landing({ onEnter, onLegal = () => {} }) {
  const [yearly, setYearly] = useState(false);
  const [menu, setMenu] = useState(false);
  const root = useRef(null);
  useEffect(() => {
    const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); o.unobserve(e.target); } }), { threshold: 0.08 });
    root.current.querySelectorAll(".reveal").forEach((el) => o.observe(el));
    return () => o.disconnect();
  }, []);
  const links = [["#ablauf", "So geht’s"], ["#pflicht", "Fristen"], ["#funktionen", "Funktionen"], ["#preise", "Preise"], ["#fragen", "Fragen"]];
  return (
    <div className="ln" ref={root}>
      <style>{LANDING_CSS}</style>
      <header className="ln-header">
        <div className="ln-wrap">
          <Wordmark size={21} />
          <nav className={menu ? "open" : ""} aria-label="Hauptmenü">{links.map(([h, l]) => <a key={h} href={h} onClick={() => setMenu(false)}>{l}</a>)}<button className="ln-login-m" onClick={() => onEnter("login")}>Anmelden</button></nav>
          <button className="btn btn-ghost ln-login" onClick={() => onEnter("login")}>Anmelden</button>
          <button className="btn btn-primary" onClick={() => onEnter()}>Kostenlos starten</button>
          <button className="ln-burger" aria-label={menu ? "Menü schließen" : "Menü öffnen"} aria-expanded={menu} onClick={() => setMenu(!menu)}><I d={menu ? "M4 4l8 8M12 4l-8 8" : "M2.5 5h11M2.5 11h11"} size={20} /></button>
        </div>
      </header>
      <main>
        <section className="ln-hero"><div className="ln-wrap">
          <div>
            <h1 className="display">E-Rechnungen schreiben, prüfen und senden.</h1>
            <p>invoiq erstellt XRechnung, ZUGFeRD und Factur-X, kontrolliert die Pflichtangaben und verschickt per <span style={{whiteSpace:"nowrap"}}>E-Mail</span>. Was Sie erhalten, landet gesammelt in Ihrem Eingang.</p>
            <div className="ln-act"><button className="btn btn-primary" onClick={() => onEnter()}>Kostenlos starten</button><a className="btn btn-ghost" href="#pflicht">Was gilt für mich?</a></div>
            <p className="ln-small">10 Rechnungen pro Monat kostenlos. Keine Zahlungsdaten nötig.</p>
          </div>
          <Demo />
        </div></section>

        <section className="ln-formats"><div className="ln-wrap"><span>Formate</span>{["XRechnung 3.0", "ZUGFeRD 2.3", "Factur-X 1.0", "Peppol BIS (Datei)", "PDF/A-3"].map((x) => <b key={x}>{x}</b>)}</div></section>

        <section id="ablauf"><div className="ln-wrap">
          <Head title="Von der Leistung zur fertigen E-Rechnung" />
          <SwipeRow className="ln-steps" label="Ablauf in vier Schritten" names={STEPS.map((s) => s[1])}>
            {STEPS.map(([d, t, x], i) => <article key={t}><span className="ln-num">{i + 1}</span><h3>{t}</h3><p>{x}</p><span className="ln-step-ic"><I d={d} size={26} /></span></article>)}
          </SwipeRow>
        </div></section>

        <section id="pflicht" className="tint"><div className="ln-wrap"><Head title="Diese Fristen gelten für Sie">Die Pflicht kommt in drei Stufen. Stellen Sie Ihren Umsatz ein und sehen Sie Ihren Stichtag.</Head><Duty /></div></section>

        <section id="funktionen"><div className="ln-wrap">
          <Head title="Was invoiq Ihnen abnimmt" />
          <Designs />
          <div className="ln-feats reveal">{FEATURES.map(([d, t, x]) => <article key={t}><I d={d} size={22} /><h3>{t}</h3><p>{x}</p></article>)}</div>
        </div></section>

        <section className="ln-safe"><div className="ln-wrap">
          <Head title="Ihre Daten bleiben nachvollziehbar" />
          <div>{SAFE.map(([d, t, x]) => <article key={t}><I d={d} size={22} /><h3>{t}</h3><p>{x}</p></article>)}</div>
        </div></section>

        <section id="preise" className="tint"><div className="ln-wrap">
          <Head title="Vier Tarife, klare Grenzen">Alle Preise netto zuzüglich USt. Bezahlte Tarife starten mit 14 Tagen kostenlos.</Head>
          <div className="ln-bill-switch" role="group" aria-label="Abrechnung"><button aria-pressed={!yearly} onClick={() => setYearly(false)}>Monatlich</button><button aria-pressed={yearly} onClick={() => setYearly(true)}>Jährlich</button></div>
          <SwipeRow className="ln-prices" label="Tarife" names={PLANS.map((p) => p.name)}>
            {PLANS.map((p) => <article key={p.id} className={`pricing-card${p.id === "business" ? " featured" : ""}`}>
              <h3>{p.name}</h3>
              <p className="ln-price"><b>{eur(yearly ? p.price_yearly : p.price_monthly)}</b><span>{p.price_monthly ? "pro Monat" : "dauerhaft"}</span></p>
              <p className="ln-year">{!p.price_monthly ? "Ohne Zahlungsdaten" : yearly ? `${eur(Math.round(p.price_yearly * 1200) / 100)} im Jahr` : "Monatlich kündbar"}</p>
              <p className="ln-docs">{p.docs}</p>
              <ul>{p.features.map((f) => <li key={f}><I d={P.check} size={16} />{f}</li>)}</ul>
              <button className={`btn ${p.id === "business" ? "btn-primary" : "btn-ghost"}`} onClick={() => onEnter(p.id, yearly ? "yearly" : "monthly")}>{p.price_monthly ? "14 Tage kostenlos testen" : "Kostenlos starten"}</button>
            </article>)}
          </SwipeRow>
        </div></section>

        <section id="fragen"><div className="ln-wrap ln-faq"><Head title="Häufige Fragen" />
          <div className="reveal">{FAQ.map(([q, a]) => <details key={q}><summary>{q}<I d="M4 6l4 4 4-4" /></summary><p>{a}</p></details>)}</div></div></section>

        <section className="ln-end"><div className="ln-wrap"><h2 className="display">Schreiben Sie Ihre erste E-Rechnung heute.</h2><button className="btn" onClick={() => onEnter()}>Kostenlos starten</button></div></section>
      </main>
      <footer className="ln-foot"><div className="ln-wrap"><Wordmark size={18} /><nav aria-label="Rechtliches">{[["impressum", "Impressum"], ["datenschutz", "Datenschutz"], ["agb", "AGB"]].map(([k, l]) => <button key={k} onClick={() => onLegal(k)}>{l}</button>)}</nav><span>© {new Date().getFullYear()} invoiq</span></div></footer>
    </div>
  );
}

const LANDING_CSS = `
.ln{background:#fff;color:${T.textPrimary};font-family:${F.ui};overflow-x:clip;}
.ln *{box-sizing:border-box;} .ln h1,.ln h2,.ln h3,.ln p,.ln ul,.ln ol{margin:0;padding:0;}
.ln main{padding:0!important;} .ln section{scroll-margin-top:67px;} .ln .mono{font-family:${F.mono};overflow-wrap:anywhere;}
.ln-wrap{max-width:1160px;margin:0 auto;padding:0 24px;width:100%;}
.ln main>section{padding:104px 0;} .ln .tint{background:${T.bgSubtle};}
.ln h3{font-size:18px;font-weight:650;letter-spacing:-.018em;line-height:1.3;}
.ln article p,.ln-dates p{font-size:15px;line-height:1.55;color:${T.textSecondary};}
.ln-head{max-width:660px;margin-bottom:44px!important;} .ln-head h2{font-size:clamp(30px,4vw,46px);text-wrap:balance;} .ln-head p{font-size:17px;line-height:1.55;color:${T.textSecondary};margin-top:14px;}
.ln .btn{min-height:44px;border-radius:12px;font-size:15px;text-decoration:none;}
.ln-header{position:sticky;top:0;z-index:50;background:#fff;border-bottom:1px solid ${T.border};padding-top:env(safe-area-inset-top);}
.ln-header .ln-wrap{display:flex;align-items:center;gap:10px;height:68px;}
.ln-header nav{display:flex;gap:2px;margin:0 auto;} .ln-header nav a{padding:10px 13px;border-radius:9px;font-size:14.5px;font-weight:500;color:${T.textSecondary};text-decoration:none;} .ln-header nav a:hover{background:${T.bgSubtle};color:${T.textPrimary};}
.ln-burger,.ln-login-m{display:none;}
.ln main>.ln-hero{background:linear-gradient(180deg,#E8F0FF 0%,#F4F7FC 100%);padding:72px 0 64px;}
.ln-hero .ln-wrap{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:56px;align-items:center;}
.ln-hero h1{font-size:clamp(38px,5.6vw,68px);text-wrap:balance;} .ln-hero p{font-size:18px;line-height:1.55;color:${T.textSecondary};margin-top:22px;max-width:52ch;}
.ln-act{display:flex;flex-wrap:wrap;gap:10px;margin-top:30px;} .ln-act .btn{min-height:50px;padding:0 22px;} .ln .ln-hero .ln-small{font-size:14px;margin-top:16px;color:${T.textMuted};}
.ln-demo{max-width:372px;width:100%;margin:0 auto;} .ln .ln-hero .ln-hint{font-size:13.5px;text-align:center;margin:14px auto 0;color:${T.textMuted};}
.ln-phone{background:#fff;border-radius:34px;border:8px solid ${T.brand};box-shadow:${T.shadowXl};overflow:hidden;}
.ln-phone-top{display:flex;justify-content:space-between;align-items:center;padding:18px 18px 10px;} .ln-phone-top b{font-size:20px;letter-spacing:-.025em;} .ln-phone-top span{font-size:12px;color:${T.textMuted};}
.ln-phone .sw-track{gap:0;} .ln-screen{padding:4px 18px 18px;height:366px;display:flex;flex-direction:column;}
.ln .ln-phone p{margin-top:0;} .ln .ln-screen .ln-lead{font-size:14px;font-weight:500;margin-bottom:8px;}
.ln-line{display:flex;align-items:center;gap:11px;min-height:62px;border-bottom:1px solid ${T.border};} .ln-line>span:nth-child(2){flex:1;min-width:0;} .ln-line b{display:block;font-size:14px;font-weight:600;} .ln-line small{font-size:12.5px;color:${T.textMuted};} .ln-line strong{font-size:14px;font-weight:650;font-variant-numeric:tabular-nums;} .ln-line .btn{font-size:13px;padding:0 12px;}
.ln-ic{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;flex-shrink:0;background:${T.accentLight};color:${T.accent};} .ln-ic.ok{background:${T.greenBg};color:${T.green};} .ln-ic.warn{background:${T.amberBg};color:${T.amber};}
.ln .ln-screen .ln-note{font-size:13px;line-height:1.5;margin-top:auto;color:${T.textMuted};} .ln-note .mono{color:${T.accentPress};font-size:12px;}
.ln-bill{background:${T.bgSubtle};border-radius:16px;padding:16px;display:grid;gap:2px;margin:4px 0 auto;} .ln-bill span{font-size:12.5px;color:${T.textMuted};} .ln-bill b{font-size:14.5px;font-weight:600;margin-bottom:9px;} .ln-bill .big{font-size:27px;font-weight:680;letter-spacing:-.035em;}
.ln-reset{border:none;background:none;font:500 13px ${F.ui};color:${T.accentPress};min-height:36px;cursor:pointer;}
.ln-tabs{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid ${T.border};padding:6px;} .ln-tabs button{border:none;background:none;min-height:52px;border-radius:14px;font:550 11.5px ${F.ui};color:${T.textMuted};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer;} .ln-tabs [aria-selected=true]{background:${T.accentLight};color:${T.accentPress};}
.ln main>.ln-formats{padding:24px 0;border-bottom:1px solid ${T.border};} .ln-formats .ln-wrap{display:flex;flex-wrap:wrap;gap:8px 30px;align-items:center;font-size:14.5px;} .ln-formats span{color:${T.textMuted};} .ln-formats b{font-weight:600;}
.ln-steps article{border:1px solid ${T.border};border-radius:20px;padding:24px;min-height:250px;display:flex;flex-direction:column;background:#fff;} .ln-steps h3{margin:14px 0 6px;font-size:20px;} .ln-num{font-size:14px;font-weight:650;color:${T.accent};} .ln-step-ic{margin-top:auto;padding-top:18px;color:${T.teal};}
.ln-dates{list-style:none;display:grid;grid-template-columns:repeat(3,1fr);gap:0;} .ln-dates li{border-top:3px solid ${T.borderStrong};padding:20px 28px 0 0;} .ln-dates li.on{border-color:${T.accent};} .ln-state{font-size:13px;font-weight:600;color:${T.textMuted};} .ln-dates .on .ln-state{color:${T.accentPress};} .ln-dates time{display:block;font-size:24px;font-weight:680;letter-spacing:-.03em;margin:4px 0 12px;} .ln-dates h3{font-size:16px;margin-bottom:4px;}
.ln-duty{display:grid;grid-template-columns:1fr 1fr;background:#fff;border:1px solid ${T.border};border-radius:22px;margin-top:44px;overflow:hidden;} .ln-duty>div{padding:32px;} .ln-duty h3{font-size:22px;margin-bottom:22px;}
.ln-range{display:grid;grid-template-columns:1fr auto;gap:12px;font-size:15px;} .ln-range output{font-weight:650;font-variant-numeric:tabular-nums;} .ln-range input{grid-column:1/-1;width:100%;height:32px;accent-color:${T.accent};cursor:pointer;margin:0;}
.ln-check{display:flex;gap:10px;align-items:center;font-size:15px;min-height:44px;margin-top:12px;cursor:pointer;} .ln-check input{width:20px;height:20px;accent-color:${T.accent};}
.ln-answer{background:${T.brand};color:#fff;} .ln-answer p{margin-bottom:20px!important;} .ln-answer span{display:block;font-size:14px;color:${T.sideMuted};margin-bottom:3px;} .ln-answer b{font-size:21px;font-weight:650;letter-spacing:-.025em;} .ln-answer small{font-size:13px;line-height:1.55;color:${T.sideMuted};} .ln-answer a{color:#fff;}
.ln-designs{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:40px;align-items:center;background:${T.accentLight};border-radius:24px;padding:40px;} .ln-designs h3{font-size:26px;letter-spacing:-.03em;} .ln-designs-text>p{font-size:16px;line-height:1.55;color:${T.textSecondary};margin:12px 0 24px;}
.ln-chips{display:flex;flex-wrap:wrap;gap:8px;} .ln-chips button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid ${T.accentPale};background:#fff;font:550 14px ${F.ui};color:${T.textSecondary};cursor:pointer;} .ln-chips [aria-pressed=true]{background:${T.brand};border-color:${T.brand};color:#fff;}
.ln-colors{display:flex;gap:4px;margin-top:14px;} .ln-colors button{width:44px;height:44px;border:none;background:none;padding:0;display:grid;place-items:center;cursor:pointer;} .ln-colors i{width:28px;height:28px;border-radius:50%;background:var(--c);} .ln-colors [aria-pressed=true] i{box-shadow:0 0 0 3px ${T.accentLight},0 0 0 5px var(--c);}
.ln-papers{min-width:0;} .ln-papers .sw-item{justify-content:center;padding:6px 0 24px;} .ln-paper{max-width:310px;background:#fff;border-radius:6px;box-shadow:${T.shadow2};font-size:13px;overflow:hidden;min-height:372px;} .ln-paper .band{height:9px;background:var(--c);} .ln-paper .dark{background:var(--c);color:#fff;padding:22px;font-size:25px;letter-spacing:-.03em;}
.ln-paper .body{padding:22px;} .ln-paper .top,.ln-paper .meta,.ln-paper .tb,.ln-paper .tr,.ln-paper .sum{display:flex;justify-content:space-between;gap:8px;} .ln-paper .top span,.ln-paper .meta{color:${T.textMuted};font-size:12px;} .ln-paper .logo{color:var(--c);} .ln-paper .ttl{font-size:18px;font-weight:650;margin:24px 0 6px;} .ln-paper .ttl.big{font-size:30px;letter-spacing:-.04em;color:var(--c);} .ln-paper .dark+.body .meta{margin-top:20px;} .ln-paper .tb{margin-top:20px;padding:8px;font-weight:600;border-bottom:1.5px solid var(--c);} .ln-paper .tb.fill{background:var(--c);color:#fff;} .ln-paper .tr{padding:9px 8px;border-bottom:1px solid ${T.border};font-variant-numeric:tabular-nums;} .ln-paper .sum{padding:12px 8px;font-weight:700;font-size:15px;color:var(--c);} .ln-paper.serif{font-family:Georgia,'Times New Roman',serif;} .ln-paper.serif .top,.ln-paper.serif .ttl{justify-content:center;text-align:center;} .ln-paper.serif .top span{display:none;} .ln-paper.tight .tr,.ln-paper.tight .tb{padding:5px 0;} .ln-paper.tight .ttl{margin-top:12px;}
.ln-feats{display:grid;grid-template-columns:repeat(3,1fr);gap:40px 36px;margin-top:56px;} .ln-feats svg{color:${T.accent};} .ln-feats h3{margin:12px 0 6px;}
.ln .ln-safe{background:${T.brand};color:#fff;} .ln-safe .ln-wrap>div:last-child{display:grid;grid-template-columns:repeat(3,1fr);gap:32px;} .ln-safe svg{color:${T.tealBright};} .ln-safe h3{margin:12px 0 6px;} .ln .ln-safe article p{color:${T.sideMuted};} .ln-safe h2{color:#fff!important;}
.ln-bill-switch{display:inline-flex;background:${T.bgMuted};border-radius:13px;padding:4px;margin-bottom:24px;} .ln-bill-switch button{border:none;background:none;min-height:44px;padding:0 20px;border-radius:10px;font:600 14.5px ${F.ui};color:${T.textMuted};cursor:pointer;} .ln-bill-switch [aria-pressed=true]{background:#fff;color:${T.textPrimary};box-shadow:${T.shadow1};}
.ln .pricing-card{display:flex;flex-direction:column;padding:26px 22px;border-radius:20px;} .ln-price{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 7px;margin-top:14px!important;} .ln-price b{font-size:36px;font-weight:700;letter-spacing:-.05em;color:${T.textPrimary};font-variant-numeric:tabular-nums;} .ln-price span,.ln .ln-year{font-size:13.5px!important;color:${T.textMuted}!important;} .ln-docs{font-weight:650;margin:18px 0 12px!important;color:${T.textPrimary}!important;}
.ln .pricing-card ul{list-style:none;display:grid;gap:9px;margin-bottom:26px;} .pricing-card li{display:flex;gap:8px;font-size:14px;line-height:1.45;color:${T.textSecondary};} .pricing-card li svg{flex-shrink:0;margin-top:2px;color:${T.green};} .ln .pricing-card .btn{margin-top:auto;width:100%;padding:0 10px;font-size:14px;}
.ln .featured h3,.ln .featured .ln-price b,.ln .featured .ln-docs{color:#fff!important;} .ln .featured .ln-price span,.ln .featured .ln-year,.ln .featured li{color:${T.sideMuted}!important;} .ln .featured li svg{color:${T.tealBright};}
.ln-faq{display:grid;grid-template-columns:.7fr 1.3fr;gap:48px;} .ln-faq details{border-bottom:1px solid ${T.border};} .ln-faq summary{list-style:none;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:20px 0;font-size:17px;font-weight:600;cursor:pointer;} .ln-faq summary::-webkit-details-marker{display:none;} .ln-faq summary svg{flex-shrink:0;transition:transform .2s;} .ln-faq [open] summary svg{transform:rotate(180deg);} .ln-faq details p{font-size:16px;line-height:1.6;color:${T.textSecondary};padding-bottom:22px;max-width:65ch;}
.ln main>.ln-end{background:${T.accent};padding:76px 0;} .ln-end .ln-wrap{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:28px;} .ln-end h2{color:#fff!important;font-size:clamp(29px,3.6vw,42px);max-width:620px;text-wrap:balance;} .ln-end .btn{background:#fff;color:${T.accentPress};min-height:52px;padding:0 26px;font-weight:650;}
.ln-foot{padding:32px 0;} .ln-foot .ln-wrap{display:flex;align-items:center;gap:20px;font-size:14px;color:${T.textMuted};} .ln-foot nav{display:flex;margin-left:auto;} .ln-foot button{border:none;background:none;font:500 14px ${F.ui};color:${T.textSecondary};min-height:44px;padding:0 10px;cursor:pointer;}
.ln :is(button,a,summary,input):focus-visible{outline:2px solid ${T.accent};outline-offset:2px;} .ln :is(.ln-end,.ln-answer) :is(button,a):focus-visible{outline-color:#fff;}
@media(min-width:900px){.ln :is(.ln-steps,.ln-prices) .sw-track{cursor:auto;overflow:visible;} .ln :is(.ln-steps,.ln-prices) .sw-item{flex:1 1 0;} .ln :is(.ln-steps,.ln-prices) .sw-dots{display:none;}}
@media(max-width:899px){
 .ln main>section{padding:68px 0;} .ln-wrap{padding:0 20px;} .ln-head{margin-bottom:28px!important;}
 .ln-login{display:none!important;} .ln-burger{display:grid;place-items:center;width:44px;height:44px;border:none;background:none;color:${T.textPrimary};} .ln-header .ln-wrap{height:62px;} .ln-header .btn-primary{margin-left:auto;padding:0 14px;font-size:14px;}
 .ln-header nav{display:none;position:absolute;top:100%;left:0;right:0;background:#fff;flex-direction:column;padding:8px 12px 16px;border-bottom:1px solid ${T.border};} .ln-header nav.open{display:flex;} .ln-header nav a,.ln-login-m{padding:13px 10px;font:500 16px ${F.ui};} .ln-login-m{display:block;border:none;background:none;text-align:left;color:${T.accentPress};font-weight:600;}
 .ln main>.ln-hero{padding:40px 0 48px;} .ln-hero .ln-wrap{grid-template-columns:minmax(0,1fr);gap:40px;} .ln-hero p{font-size:17px;margin-top:16px;} .ln-act .btn{flex:1 1 auto;}
 .ln :is(.ln-steps,.ln-prices) .sw-track{margin:0 -20px;padding:4px 20px;gap:12px;} .ln :is(.ln-steps,.ln-prices) .sw-item{flex-basis:84%;}
 .ln-dates{grid-template-columns:1fr;} .ln-dates li{border-top:none;border-left:3px solid ${T.borderStrong};padding:0 0 28px 20px;} .ln-duty,.ln-designs,.ln-faq{grid-template-columns:minmax(0,1fr);} .ln-duty{margin-top:20px;} .ln-duty>div{padding:24px 20px;} .ln-designs{padding:26px 18px 12px;gap:22px;margin:0 -4px;} .ln-faq{gap:0;}
 .ln-feats{grid-template-columns:1fr;gap:28px;margin-top:40px;} .ln-feats article{display:grid;grid-template-columns:34px 1fr;} .ln-feats h3{margin:0 0 4px;} .ln-feats p{grid-column:2;} .ln-safe .ln-wrap>div:last-child{grid-template-columns:1fr;gap:26px;}
 .ln-foot .ln-wrap{flex-direction:column;gap:8px;} .ln-foot nav{margin:0;}
}
`;
