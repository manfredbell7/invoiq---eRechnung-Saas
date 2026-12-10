// src/theme.js — invoiq Designsystem (zentrale Theme-Datei)
//
// Leitbild: „ruhig wie eine Privatbank". Ruhe statt Lärm, Beweise zeigen,
// Zahlen zuerst. Referenz-Entwürfe: Design-Canvas „Invoiq Redesign".
//
// ── FARBEN ────────────────────────────────────────────────────
// Tinte (#0F1729) für Text und dunkle Flächen, Papier (#F7F6F2) als
// warmer Grund, genau EIN Akzent (Kobalt #2D4FD6) für Primäraktionen.
// Statusfarben je mit Flächen- und Border-Variante; keine Verläufe.
//
// ── TYPOGRAFIE ────────────────────────────────────────────────
// Newsreader (Serif) für Display-Überschriften, Geist für UI,
// Geist Mono für Belegnummern/Adressen. Beträge: tabular-nums.
// Skala: Display 36–40/400, Kennzahl 30/600, Titel 15/600,
// Body 13.5–14, Caption 12–12.5.
//
// ── SPACING ───────────────────────────────────────────────────
// 4er-Raster: 4 / 8 / 12 / 16 / 24 / 40.
//
// ── RADIUS & SCHATTEN ─────────────────────────────────────────
// Radius 6 (Tags), 10 (Controls), 14 (Karten), 28 (Bühnen).
// Schatten: 1px-Kante + weicher Tiefenschatten.
//
// ── STATES ────────────────────────────────────────────────────
// hover (Fläche), focus-visible (Kobalt-Ring), active (scale .985),
// disabled (.55), loading (Spinner + Skeleton).
//
// ── PREMIUM-STUFE (v2) ────────────────────────────────────────
// • Kontrast: Sekundär-/Hilfstexte auf WCAG AA (≥ 4.5:1 auf Papier).
// • Tiefe: Kanten-Schatten (1px Ring) + weiche, mehrlagige Tiefe.
// • Fokus: doppelter Ring (Papier-Abstand + Kobalt) statt Outline.
// • Bewegung: 120–220 ms, ease-out-expo; prefers-reduced-motion
//   schaltet alle Animationen ab.
// • Responsive: Landing, Formulare und Tabellen bis 375 px.

export const T = {
  brand:     "#0F1729",   // Tinte
  brandMid:  "#1C2438",
  brandLite: "#3B4256",
  accent:    "#2D4FD6",   // Kobalt
  accentHover:"#2443C2",
  accentPress:"#1F3AAE",
  accentLight:"#EEF1FD",
  accentPale: "#D5DCF7",

  bg:        "#FFFFFF",
  bgSubtle:  "#F7F6F2",   // Papier
  bgGradient:"#F7F6F2",
  bgMuted:   "#EFEDE6",
  bgBorder:  "#E6E2D9",
  bgSide:    "#FBFAF7",   // Sidebar
  border:    "#E6E2D9",   // Alias für bgBorder
  borderStrong:"#D5D0C4",
  rowHover:  "#FAF9F5",

  textPrimary:  "#0F1729",
  textSecondary:"#363D51",
  textMuted:    "#5E6373",   // AA: 5.5:1 auf Papier, 6.0:1 auf Weiß
  textPlaceholder:"#858997",

  green:    "#1D7A4F",  greenBg:"#E8F3EC",  greenBdr:"#C9E3D3",  greenText:"#17603E",
  red:      "#C9372C",  redBg:  "#FBEAE8",  redBdr:  "#EBCFCB",  redText:"#A3241C",
  amber:    "#A15C07",  amberBg:"#FBF1E1",  amberBdr:"#EFD8B0",
  blue:     "#2D4FD6",  blueBg: "#EEF1FD",  blueBdr: "#D5DCF7",
  purple:   "#5B4BB8",  purpleBg:"#EFEDFA", purpleBdr:"#DAD5F2",
  gray:     "#5E6373",  grayBg: "#F1EFE9",  grayBdr: "#E6E2D9",

  // Tiefe: 1px-Kante + weiche, mehrlagige Schatten (Tinte, nie Schwarz)
  shadow1: "0 1px 2px rgba(15,23,41,.04), 0 0 0 1px rgba(15,23,41,.02)",
  shadow2: "0 1px 2px rgba(15,23,41,.04), 0 4px 10px -4px rgba(15,23,41,.07), 0 14px 32px -16px rgba(15,23,41,.16)",
  shadow3: "0 1px 2px rgba(15,23,41,.05), 0 8px 18px -8px rgba(15,23,41,.10), 0 28px 56px -24px rgba(15,23,41,.24)",
  shadowXl:"0 2px 4px rgba(15,23,41,.05), 0 12px 28px -10px rgba(15,23,41,.14), 0 44px 88px -32px rgba(15,23,41,.34)",
  ring:    "0 0 0 3px rgba(45,79,214,.16)",
};

// Schriften — Newsreader (Display) + Geist (UI) + Geist Mono (Belege)
export const F={
  display:"'Newsreader',Georgia,'Times New Roman',serif",
  ui:     "'Geist',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
  mono:   "'Geist Mono',ui-monospace,SFMono-Regular,monospace",
};

export const CSS=`
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
html{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;-webkit-text-size-adjust:100%;}
body{font-family:${F.ui};background:${T.bgSubtle};color:${T.textPrimary};font-size:14px;line-height:1.5;letter-spacing:-.006em;font-variant-numeric:tabular-nums;font-feature-settings:'ss01','cv11';}
h1,h2,h3{text-wrap:balance;}
p{text-wrap:pretty;}
::selection{background:${T.accentPale};color:${T.textPrimary};}
::-webkit-scrollbar{width:10px;height:10px;}
::-webkit-scrollbar-track{background:transparent;}
::-webkit-scrollbar-thumb{background:${T.bgBorder};border-radius:999px;border:3px solid transparent;background-clip:content-box;}
::-webkit-scrollbar-thumb:hover{background:${T.borderStrong};background-clip:content-box;}
a{color:inherit;}

/* Animations — kurz, ease-out-expo */
@keyframes fadeIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{from{opacity:0;transform:scale(.97) translateY(2px)}to{opacity:1;transform:scale(1) translateY(0)}}
@keyframes toastIn{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes shimmer{0%{background-position:-400px 0}100%{background-position:400px 0}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}

.fi{animation:fadeIn .22s cubic-bezier(.16,1,.3,1) both}
.fu{animation:fadeUp .5s cubic-bezier(.16,1,.3,1) both}
.fu2{animation:fadeUp .5s .06s cubic-bezier(.16,1,.3,1) both}
.fu3{animation:fadeUp .5s .12s cubic-bezier(.16,1,.3,1) both}
.fu4{animation:fadeUp .5s .18s cubic-bezier(.16,1,.3,1) both}
.fu5{animation:fadeUp .5s .24s cubic-bezier(.16,1,.3,1) both}
.sci{animation:scaleIn .2s cubic-bezier(.16,1,.3,1) both}

/* Skeleton */
.skeleton{
  background:linear-gradient(90deg,${T.bgMuted} 25%,#F6F4EF 50%,${T.bgMuted} 75%);
  background-size:400px 100%;
  animation:shimmer 1.3s ease-in-out infinite;
  border-radius:6px;
}

/* ── Buttons ── */
.btn{
  font-family:${F.ui};font-size:13.5px;font-weight:600;
  cursor:pointer;border-radius:10px;border:none;
  display:inline-flex;align-items:center;justify-content:center;gap:7px;
  transition:background-color .14s,border-color .14s,color .14s,box-shadow .18s,transform .08s;
  white-space:nowrap;letter-spacing:-.011em;text-decoration:none;line-height:1.2;
  -webkit-tap-highlight-color:transparent;
}
.btn:active{transform:scale(.985);}
.btn:disabled{opacity:.55;cursor:not-allowed;transform:none!important;box-shadow:none;}

/* Zugänglichkeit: sichtbarer Fokus-Ring auf allen Bedienelementen */
.btn:focus-visible,.nav-item:focus-visible,.tab:focus-visible,.tr-hover:focus-visible,.menu-item:focus-visible,
button:focus-visible,a:focus-visible,[role="button"]:focus-visible,summary:focus-visible{
  outline:none;box-shadow:0 0 0 2px ${T.bgSubtle},0 0 0 4px ${T.accent};
}
.input:focus-visible,.select:focus-visible{outline:none;}

.menu-item{
  display:flex;align-items:center;gap:9px;width:100%;
  padding:9px 10px;background:transparent;border:none;border-radius:8px;
  color:${T.textSecondary};font-size:13.5px;font-weight:500;font-family:${F.ui};
  cursor:pointer;text-align:left;transition:background-color .12s,color .12s;
}
.menu-item:hover{background:${T.bgSubtle};color:${T.textPrimary};}

/* ── Typografie-Utilities ── */
.display{font-family:${F.display};font-weight:400;letter-spacing:-.022em;line-height:1.04;color:${T.textPrimary};}
.h1{font-family:${F.display};font-size:34px;font-weight:400;color:${T.textPrimary};letter-spacing:-.022em;line-height:1.1;}
.h2{font-family:${F.ui};font-size:15px;font-weight:600;color:${T.textPrimary};letter-spacing:-.012em;}
.section-label{font-size:11px;font-weight:600;color:${T.textMuted};letter-spacing:.07em;text-transform:uppercase;}
.caption{font-size:12.5px;color:${T.textMuted};}
.num{font-variant-numeric:tabular-nums;}
.mono{font-family:${F.mono};}

.btn-primary{
  background:${T.accent};color:#fff;padding:9px 16px;
  background-image:linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,0));
  box-shadow:0 0 0 1px ${T.accentPress},0 1px 2px rgba(15,23,41,.22),0 4px 12px -4px rgba(45,79,214,.45),inset 0 1px 0 rgba(255,255,255,.18);
}
.btn-primary:hover{background-color:${T.accentHover};box-shadow:0 0 0 1px ${T.accentPress},0 1px 2px rgba(15,23,41,.22),0 8px 20px -6px rgba(45,79,214,.55),inset 0 1px 0 rgba(255,255,255,.18);}
.btn-primary:focus-visible{box-shadow:0 0 0 2px ${T.bgSubtle},0 0 0 4px ${T.accent};}

.btn-dark{
  background:${T.brand};color:#fff;padding:9px 16px;
  background-image:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,0));
  box-shadow:0 0 0 1px #050A16,0 1px 2px rgba(15,23,41,.25),0 4px 12px -4px rgba(15,23,41,.35),inset 0 1px 0 rgba(255,255,255,.10);
}
.btn-dark:hover{background-color:${T.brandMid};}

.btn-ghost{
  background:${T.bg};color:${T.textPrimary};
  border:1px solid ${T.bgBorder};padding:8px 14px;
  box-shadow:0 1px 2px rgba(15,23,41,.05);
}
.btn-ghost:hover{background:#FCFBF9;border-color:${T.borderStrong};box-shadow:0 1px 2px rgba(15,23,41,.06),0 4px 10px -6px rgba(15,23,41,.14);}

.btn-outline{background:${T.bg};color:${T.accent};border:1px solid ${T.accentPale};padding:7px 13px;font-size:13px;}
.btn-outline:hover{background:${T.accentLight};border-color:#BFC9F2;}
.btn-danger{background:${T.bg};color:${T.redText};border:1px solid ${T.redBdr};padding:7px 13px;font-size:13px;}
.btn-danger:hover{background:${T.redBg};border-color:#E2B9B3;}
.btn-success{background:${T.bg};color:${T.greenText};border:1px solid ${T.greenBdr};padding:7px 13px;font-size:13px;}
.btn-success:hover{background:${T.greenBg};}
.btn-lg{padding:12px 22px;font-size:15px;border-radius:12px;}
.btn-sm{padding:6px 11px;font-size:12.5px;border-radius:8px;}
.btn-xl{padding:15px 28px;font-size:15.5px;border-radius:12px;}

/* ── Inputs ── */
.input{
  width:100%;background:${T.bg};min-height:38px;
  border:1px solid ${T.bgBorder};border-radius:10px;
  padding:9px 12px;font-family:${F.ui};font-size:14px;
  color:${T.textPrimary};outline:none;
  box-shadow:0 1px 2px rgba(15,23,41,.04),inset 0 1px 0 rgba(15,23,41,.01);
  transition:border-color .14s,box-shadow .14s,background-color .14s;
}
.input:hover{border-color:${T.borderStrong};}
.input:focus{border-color:${T.accent};box-shadow:${T.ring};}
.input::placeholder{color:${T.textPlaceholder};}
.input:disabled,.input[readonly]{background:#FAF9F6;color:${T.textSecondary};}
.input[aria-invalid="true"]{border-color:${T.red};}
.select{
  width:100%;background-color:${T.bg};border:1px solid ${T.bgBorder};border-radius:10px;min-height:38px;
  padding:9px 34px 9px 12px;font-family:${F.ui};font-size:14px;color:${T.textPrimary};
  outline:none;cursor:pointer;box-shadow:0 1px 2px rgba(15,23,41,.04);
  -webkit-appearance:none;appearance:none;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 16 16' fill='none'%3E%3Cpath d='M4 6l4 4 4-4' stroke='%235E6373' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:right 12px center;
  transition:border-color .14s,box-shadow .14s;
  text-overflow:ellipsis;
}
.select,select.input{padding-right:34px!important;}
.select:hover{border-color:${T.borderStrong};}
.select:focus{border-color:${T.accent};box-shadow:${T.ring};}
.label{display:block;font-size:13px;font-weight:500;color:${T.textSecondary};margin-bottom:6px;letter-spacing:-.005em;}
input[type="checkbox"],input[type="radio"]{accent-color:${T.accent};}
input[type="color"]{cursor:pointer;}

/* ── Cards ── */
.card{
  background:${T.bg};border:1px solid ${T.bgBorder};
  border-radius:14px;box-shadow:${T.shadow1};
  transition:box-shadow .2s,border-color .2s,transform .2s;
}
.card-hover:hover,.card.tr-target:hover{border-color:${T.borderStrong};box-shadow:${T.shadow2};}
.card-link{cursor:pointer;}
.card-link:hover{border-color:${T.borderStrong};box-shadow:${T.shadow2};}

/* ── Table ── */
.table{width:100%;border-collapse:separate;border-spacing:0;}
.table th{
  text-align:left;padding:10px 16px;white-space:nowrap;
  font-size:11.5px;color:${T.textMuted};font-weight:600;letter-spacing:.02em;
  border-bottom:1px solid ${T.bgBorder};background:#FAF9F6;
}
.table th:first-child,.table td:first-child{padding-left:20px;}
.table th:last-child,.table td:last-child{padding-right:20px;}
.table td{
  padding:13px 16px;font-size:13.5px;color:${T.textPrimary};
  border-bottom:1px solid ${T.bgMuted};
  vertical-align:middle;font-variant-numeric:tabular-nums;
}
.table tbody tr:last-child td{border-bottom:none;}
.tr-hover{transition:background-color .12s;}
.tr-hover:hover{background:${T.rowHover};cursor:pointer;}
.tr-hover:hover td:first-child{box-shadow:inset 2px 0 0 ${T.accent};}

/* ── Badges (Pill mit Punkt) ── */
.badge{
  display:inline-flex;align-items:center;gap:6px;
  border-radius:999px;padding:3px 10px 3px 8px;
  font-size:12px;font-weight:500;white-space:nowrap;line-height:1.35;
  box-shadow:inset 0 0 0 1px rgba(15,23,41,.05);
}
.badge::before{content:'';width:6px;height:6px;border-radius:999px;background:currentColor;opacity:.85;flex-shrink:0;}
.badge-green {background:${T.greenBg};color:${T.greenText};box-shadow:inset 0 0 0 1px ${T.greenBdr};}
.badge-red   {background:${T.redBg};  color:${T.redText};box-shadow:inset 0 0 0 1px ${T.redBdr};}
.badge-amber {background:${T.amberBg};color:#7A4405;box-shadow:inset 0 0 0 1px ${T.amberBdr};}
.badge-blue  {background:${T.blueBg}; color:${T.accentPress};box-shadow:inset 0 0 0 1px ${T.blueBdr};}
.badge-purple{background:${T.purpleBg};color:${T.purple};box-shadow:inset 0 0 0 1px ${T.purpleBdr};}
.badge-gray  {background:${T.grayBg};color:${T.textSecondary};box-shadow:inset 0 0 0 1px ${T.grayBdr};}
.tag{display:inline-flex;align-items:center;font-size:11.5px;font-weight:600;letter-spacing:.02em;color:${T.textSecondary};border:1px solid ${T.bgBorder};border-radius:6px;padding:2px 7px;background:${T.bg};font-family:${F.mono};}

/* ── Navigation (helle Sidebar) ── */
.nav-item{
  display:flex;align-items:center;gap:10px;
  height:34px;padding:0 10px;background:transparent;
  color:${T.textSecondary};border:1px solid transparent;border-radius:8px;
  cursor:pointer;font-size:13.5px;font-weight:500;
  text-align:left;width:100%;font-family:${F.ui};
  transition:background-color .12s,color .12s,border-color .12s,box-shadow .12s;
  position:relative;
}
.nav-item svg{flex-shrink:0;opacity:.75;transition:opacity .12s,color .12s;}
.nav-item:hover{color:${T.textPrimary};background:${T.bgMuted};}
.nav-item:hover svg{opacity:1;}
.nav-item.active{color:${T.textPrimary};background:${T.bg};border-color:${T.bgBorder};font-weight:600;box-shadow:0 1px 2px rgba(15,23,41,.06),0 2px 6px -3px rgba(15,23,41,.10);}
.nav-item.active::before{content:'';position:absolute;left:-15px;top:8px;bottom:8px;width:3px;border-radius:0 3px 3px 0;background:${T.accent};}
.sidebar.collapsed .nav-item.active::before{left:-9px;}
/* Dunkle Admin-Sidebar */
.sidebar[style] .nav-item.active::before{display:none;}
.sidebar[style] .nav-item:hover{background:rgba(255,255,255,.08)!important;color:#fff!important;}
.nav-item.active svg{opacity:1;color:${T.accent};}
.nav-item:active{transform:scale(.985);}
.nav-section{
  font-size:11px;font-weight:600;color:${T.textMuted};
  letter-spacing:.07em;text-transform:uppercase;
  padding:18px 10px 6px;white-space:nowrap;overflow:hidden;
}

/* ── Layout ── */
.sidebar{
  width:248px;background:${T.bgSide};
  border-right:1px solid ${T.bgBorder};
  display:flex;flex-direction:column;flex-shrink:0;
  position:sticky;top:0;height:100vh;height:100dvh;overflow-y:auto;overflow-x:hidden;
  transition:width .22s cubic-bezier(.16,1,.3,1);
  scrollbar-width:thin;
}
.sidebar.collapsed{width:68px;}
.sidebar.collapsed .nav-label,.sidebar.collapsed .nav-section,
.sidebar.collapsed .sb-hide{display:none!important;}
.sidebar.collapsed .nav-item{justify-content:center;padding:0;}
.topbar{
  height:64px;border-bottom:1px solid ${T.bgBorder};
  display:flex;align-items:center;justify-content:space-between;
  padding:0 32px;background:rgba(247,246,242,.82);backdrop-filter:saturate(1.6) blur(14px);-webkit-backdrop-filter:saturate(1.6) blur(14px);
  flex-shrink:0;position:sticky;top:0;z-index:50;gap:14px;
}
.topbar-search{transition:border-color .14s,box-shadow .14s;}
.topbar-search:hover{border-color:${T.borderStrong}!important;}
.topbar-search:focus-within{border-color:${T.accent}!important;box-shadow:${T.ring};}

/* ── Misc ── */
.divider{height:1px;background:${T.bgBorder};}
.progress{height:6px;background:${T.bgMuted};border-radius:999px;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(15,23,41,.03);}
.progress-fill{height:100%;background:${T.accent};border-radius:999px;transition:width .5s cubic-bezier(.16,1,.3,1);}
.stat-num{
  font-family:${F.ui};font-size:30px;font-weight:600;
  color:${T.textPrimary};line-height:1;letter-spacing:-.035em;
  font-variant-numeric:tabular-nums;
}
.tab{
  padding:9px 14px;font-size:13.5px;font-weight:500;
  color:${T.textMuted};border:none;background:transparent;
  cursor:pointer;border-bottom:2px solid transparent;
  font-family:${F.ui};transition:color .12s,border-color .12s;
}
.tab.active{color:${T.textPrimary};border-bottom-color:${T.accent};font-weight:600;}
.tab:hover{color:${T.textPrimary};}
.avatar{
  width:30px;height:30px;border-radius:50%;
  background:${T.brand};display:flex;
  background-image:linear-gradient(160deg,#2A3350,${T.brand});
  align-items:center;justify-content:center;
  font-size:12px;font-weight:600;color:#fff;flex-shrink:0;
  box-shadow:0 0 0 1px rgba(15,23,41,.08),inset 0 1px 0 rgba(255,255,255,.12);
}
.modal-overlay{
  position:fixed;inset:0;background:rgba(15,23,41,.42);
  z-index:1250;display:flex;align-items:center;justify-content:center;
  padding:24px;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);
  animation:fadeIn .18s ease both;
}
.modal{
  background:${T.bg};border-radius:16px;padding:28px;
  max-width:480px;width:100%;border:1px solid ${T.bgBorder};
  box-shadow:${T.shadowXl};animation:scaleIn .22s cubic-bezier(.16,1,.3,1) both;
  max-height:calc(100vh - 48px);overflow-y:auto;
}

/* ── Toasts ── */
.toast{
  position:fixed;bottom:24px;right:24px;z-index:9999;max-width:400px;
  display:flex;align-items:flex-start;gap:11px;
  background:${T.brand};color:#F4F5F8;border-radius:12px;padding:12px 16px 12px 12px;
  font-family:${F.ui};font-size:13.5px;font-weight:500;line-height:1.45;
  box-shadow:0 0 0 1px rgba(255,255,255,.06) inset,0 12px 32px -8px rgba(15,23,41,.45),0 2px 6px rgba(15,23,41,.2);
  cursor:pointer;animation:toastIn .26s cubic-bezier(.16,1,.3,1) both;
}
.toast-icon{width:22px;height:22px;border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:700;flex-shrink:0;margin-top:-1px;}
@media(max-width:640px){.toast{left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));max-width:none;}}

/* ── Leere Zustände ── */
.empty-state{text-align:center;padding:56px 24px;color:${T.textMuted};}
.empty-icon{
  width:60px;height:60px;border-radius:16px;margin:0 auto 18px;
  display:flex;align-items:center;justify-content:center;font-size:26px;
  background:linear-gradient(180deg,#fff,${T.accentLight});
  border:1px solid ${T.accentPale};
  box-shadow:0 1px 2px rgba(15,23,41,.05),0 8px 20px -10px rgba(45,79,214,.35);
}

/* ── Landing-specific ── */
.hero-pill{
  display:inline-flex;align-items:center;gap:8px;
  background:${T.bg};border:1px solid ${T.bgBorder};
  border-radius:999px;padding:5px 14px 5px 6px;
  font-size:13px;color:${T.textSecondary};font-weight:500;
  box-shadow:0 1px 2px rgba(15,23,41,.05);
}
.feature-card{
  background:${T.bg};border:1px solid ${T.bgBorder};
  border-radius:16px;padding:26px;transition:border-color .2s,box-shadow .2s;
}
.feature-card:hover{border-color:${T.borderStrong};box-shadow:${T.shadow2};}
.pricing-card{
  background:${T.bg};border:1px solid ${T.bgBorder};
  border-radius:18px;padding:30px;transition:box-shadow .2s,border-color .2s,transform .2s;
  box-shadow:${T.shadow1};
}
.pricing-card:hover{box-shadow:${T.shadow3};border-color:${T.borderStrong};}
.pricing-card.featured{background:${T.brand};border-color:${T.brand};box-shadow:${T.shadow3};}
.integration-logo{
  display:inline-flex;align-items:center;gap:9px;
  padding:10px 18px;background:${T.bg};
  border:1px solid ${T.bgBorder};border-radius:10px;
  font-size:13.5px;font-weight:600;letter-spacing:-.01em;
  color:${T.textSecondary};white-space:nowrap;cursor:default;
  transition:border-color .2s,color .2s;user-select:none;flex-shrink:0;
}
.integration-logo:hover{border-color:${T.borderStrong};color:${T.textPrimary};}
@keyframes marquee{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
@keyframes floatY{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes shimmerX{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes pulseDot{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.82)}}
@keyframes drawIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
/* Bento: 2+1 / 2+1 / volle Breite — keine Lücken im Raster */
.bento-grid{display:grid;grid-template-columns:2fr 1fr 1fr;gap:16px;}
.bento-grid .bento-wide{grid-column:span 2;}
.bento-grid>:nth-child(3){grid-column:span 2;}
.bento-grid>.bento-wide:last-child{grid-column:1/-1;}
@media(max-width:768px){.bento-grid{grid-template-columns:1fr;}.bento-grid .bento-wide,.bento-grid>:nth-child(3),.bento-grid>.bento-wide:last-child{grid-column:span 1;}}
.zg-grid{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:16px;}
@media(max-width:768px){.zg-grid{grid-template-columns:1fr;}}
.bento-card{background:#fff;border:1px solid ${T.bgBorder};border-radius:18px;padding:26px;position:relative;overflow:hidden;transition:box-shadow .2s,border-color .2s;box-shadow:${T.shadow1};}
.bento-card:hover{border-color:${T.borderStrong};box-shadow:${T.shadow2};}
.live-dot{width:7px;height:7px;border-radius:50%;display:inline-block;animation:pulseDot 2.4s ease-in-out infinite;}
.shimmer-bar{background:linear-gradient(90deg,${T.bgMuted} 25%,${T.accentPale} 50%,${T.bgMuted} 75%);background-size:200% 100%;animation:shimmerX 2.6s linear infinite;}
.marquee-track{display:flex;gap:10px;animation:marquee 40s linear infinite;width:max-content;}
.marquee-track:hover{animation-play-state:paused;}
.marquee-wrap{
  overflow:hidden;
  mask-image:linear-gradient(to right,transparent 0%,black 10%,black 90%,transparent 100%);
  -webkit-mask-image:linear-gradient(to right,transparent 0%,black 10%,black 90%,transparent 100%);
}
.connector-card{
  background:${T.bg};border:1px solid ${T.bgBorder};
  border-radius:12px;padding:16px;transition:border-color .14s,box-shadow .14s;cursor:pointer;
}
.connector-card:hover{border-color:${T.accent};box-shadow:${T.shadow2};}
.connector-card.connected{border-color:${T.greenBdr};background:${T.greenBg};}

/* Landing: Navigation, Hero, Raster */
.lp-nav a{transition:color .14s,background-color .14s;}
.lp-nav a:hover{color:${T.textPrimary}!important;background:${T.bgMuted}!important;}
.lp-hero{position:relative;}
.lp-hero::before{
  content:'';position:absolute;inset:0;pointer-events:none;z-index:0;
  background:
    radial-gradient(60% 50% at 78% 38%,rgba(45,79,214,.10),transparent 70%),
    radial-gradient(40% 40% at 10% 10%,rgba(255,255,255,.9),transparent 70%);
}
.lp-hero::after{
  content:'';position:absolute;inset:0;pointer-events:none;z-index:0;opacity:.55;
  background-image:linear-gradient(${T.bgBorder} 1px,transparent 1px),linear-gradient(90deg,${T.bgBorder} 1px,transparent 1px);
  background-size:56px 56px;
  mask-image:radial-gradient(70% 60% at 70% 40%,#000 10%,transparent 75%);
  -webkit-mask-image:radial-gradient(70% 60% at 70% 40%,#000 10%,transparent 75%);
}
.lp-hero>*{position:relative;z-index:1;}
.lp-mock{box-shadow:0 0 0 1px rgba(15,23,41,.06),0 2px 4px rgba(15,23,41,.05),0 24px 48px -20px rgba(15,23,41,.28),0 60px 120px -40px rgba(45,79,214,.30)!important;}
@media(max-width:1080px){
  .lp-nav{display:none!important;}
}
@media(max-width:960px){
  .lp-hero-grid{grid-template-columns:1fr!important;gap:56px!important;}
  .lp-hero{min-height:auto!important;padding-top:112px!important;}
  .lp-2col{grid-template-columns:minmax(0,1fr)!important;}
}
@media(max-width:640px){
  .lp-header{height:64px!important;}
  .lp-header .lp-cta-secondary{display:none!important;}
  .lp-mock-side{display:none!important;}
  .lp-mock-body{height:auto!important;min-height:340px;}
  .lp-float{right:8px!important;bottom:-22px!important;}
  .lp-hero-actions .btn{flex:1 1 100%;}
  .lp-hero-checks{gap:10px 18px!important;}
  .hero-pill{font-size:12.5px;padding:4px 12px 4px 5px;}
  .lp-standards>span{width:auto!important;}
}

/* Login & Registrierung */
.auth-shell{min-height:100vh;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);background:${T.bgSubtle};}
.auth-main{display:flex;align-items:center;justify-content:center;padding:48px 24px;}
.auth-aside{
  position:relative;overflow:hidden;margin:12px;border-radius:24px;
  background:${T.brand};color:#fff;padding:56px clamp(32px,4vw,64px);
  display:flex;flex-direction:column;justify-content:space-between;gap:40px;
  background-image:radial-gradient(70% 60% at 85% 10%,rgba(45,79,214,.45),transparent 65%),radial-gradient(50% 50% at 0% 100%,rgba(45,79,214,.18),transparent 70%);
}
.auth-aside::after{
  content:'';position:absolute;inset:0;pointer-events:none;opacity:.35;
  background-image:linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px);
  background-size:48px 48px;
  mask-image:radial-gradient(80% 70% at 80% 20%,#000,transparent 80%);
  -webkit-mask-image:radial-gradient(80% 70% at 80% 20%,#000,transparent 80%);
}
.auth-aside>*{position:relative;z-index:1;}
@media(max-width:960px){.auth-shell{grid-template-columns:1fr;}.auth-aside{display:none;}}
@media(max-width:480px){.auth-main{padding:32px 16px;align-items:flex-start;padding-top:56px;}.auth-card{padding:24px!important;}}

/* Scroll reveal */
.reveal{opacity:0;transform:translateY(14px);transition:opacity .55s cubic-bezier(.16,1,.3,1),transform .55s cubic-bezier(.16,1,.3,1);}
.reveal.visible{opacity:1;transform:none;}

/* Responsive Hilfsklassen */
.kpi-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;}
.split{display:flex;gap:16px;}
@media(max-width:1100px){.kpi-grid{grid-template-columns:repeat(2,minmax(0,1fr));}.split{flex-direction:column;}.split>*{width:auto!important;}}
@media(max-width:520px){.kpi-grid{grid-template-columns:1fr 1fr;gap:10px;}}

/* Formular-Raster (Rechnung, Einstellungen) */
.li-row{display:grid;grid-template-columns:3fr 70px 130px 80px 32px;gap:7px;}
.settings-layout{display:grid;grid-template-columns:200px minmax(0,1fr);gap:20px;align-items:start;}
.settings-tabs{position:sticky;top:88px;}
@media(max-width:900px){
  .settings-layout{grid-template-columns:minmax(0,1fr);}
  .settings-tabs{position:static;display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;}
  .settings-tabs::-webkit-scrollbar{display:none;}
  .settings-tabs>button{width:auto!important;flex-shrink:0;white-space:nowrap;margin-bottom:0!important;}
}
@media(max-width:640px){
  .li-row{grid-template-columns:1fr 1fr 1fr 36px;}
  .li-row>:first-child{grid-column:1/-1;}
  .li-row.li-head>:last-child{display:none;}
  .form-actions>.btn{flex:1 1 auto;}
  /* Seitenköpfe (Titel + Aktionen) umbrechen statt quetschen */
  main .fi>[style*="justify-content: space-between"]:first-child{flex-wrap:wrap;gap:12px;}
  main .fi>[style*="justify-content: space-between"]:first-child>div:first-child{min-width:min(100%,220px);flex:1 1 220px;}
  /* Sicherheitsnetz: mehrspaltige Inline-Formularraster im App-Bereich stapeln */
  main [style*="grid-template-columns: 1fr 1fr"],
  main [style*="grid-template-columns: 2fr 1fr"],
  main [style*="grid-template-columns: 200px 1fr"],
  main [style*="grid-template-columns: 120px 1fr 120px"],
  main [style*="grid-template-columns: 100px 1fr 90px"]{grid-template-columns:minmax(0,1fr)!important;}
  main .card{border-radius:12px;}
  .h1{font-size:28px;}
}

/* Liste + Detailspalte (Ausgang) */
.list-detail{display:flex;gap:20px;align-items:flex-start;}
.detail-panel{width:400px;flex-shrink:0;position:sticky;top:88px;max-height:calc(100vh - 112px);overflow-y:auto;padding:24px;display:flex;flex-direction:column;gap:22px;}
.detail-backdrop{display:none;}
@media(max-width:1180px){
  .detail-panel{position:fixed;top:0;right:0;bottom:0;max-height:none;width:min(420px,100vw);z-index:1200;border-radius:16px 0 0 16px;box-shadow:${T.shadowXl};animation:drawerR .24s cubic-bezier(.16,1,.3,1);}
  .detail-backdrop{display:block;position:fixed;inset:0;z-index:1199;background:rgba(15,23,41,.35);animation:fadeIn .18s ease both;}
  @keyframes drawerR{from{transform:translateX(24px);opacity:0}to{transform:none;opacity:1}}
}

/* Mobile-Navigation: Sidebar als Overlay-Drawer */
.mobile-menu-btn{display:none;}
.mobile-nav-overlay{display:none;}
@media(max-width:768px){
  .sidebar{display:none;}
  .sidebar.mobile-open{
    display:flex;position:fixed;top:0;left:0;bottom:0;z-index:1300;
    width:min(288px,84vw);height:100vh;height:100dvh;
    box-shadow:0 0 0 100vmax rgba(15,23,41,.38),8px 0 32px rgba(15,23,41,.2);
    animation:drawerIn .22s cubic-bezier(.16,1,.3,1);
  }
  @keyframes drawerIn{from{transform:translateX(-100%)}to{transform:translateX(0)}}
  .mobile-menu-btn{
    display:flex;align-items:center;justify-content:center;
    width:40px;height:40px;border-radius:10px;flex-shrink:0;
    background:${T.bg};border:1px solid ${T.bgBorder};cursor:pointer;
    box-shadow:0 1px 2px rgba(15,23,41,.05);
  }
  .mobile-nav-overlay{display:block;position:fixed;inset:0;z-index:1299;}
  .topbar{padding:0 14px;gap:10px;height:60px;}
  .hide-mobile{display:none!important;}
  .topbar .sb-hide{display:none!important;}
  main{padding:20px 16px 40px!important;}
  .table th:first-child,.table td:first-child{padding-left:14px;}
  .table th:last-child,.table td:last-child{padding-right:14px;}
  .table th,.table td{padding-left:10px;padding-right:10px;}
  .table td[colspan]>*{position:sticky;left:0;max-width:calc(100vw - 34px);}
}

/* Bewegung reduzieren: alles sofort, nichts schwebt */
@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important;}
  .reveal{opacity:1;transform:none;}
  .marquee-track{animation:none!important;}
}
`;
