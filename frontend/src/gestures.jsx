// gestures.jsx — Wischgesten für Startseite und App.
// Jede Geste hat eine sichtbare Alternative (Knopf, Tab oder Tastatur).
import { Children, useEffect, useRef, useState } from "react";
import { T, F } from "./theme.js";

const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Startet die Berührung auf einem Feld oder in einem seitlich scrollenden Bereich? */
function blocked(el, root) {
  for (let n = el; n && n !== root; n = n.parentElement) {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(n.tagName) || n.dataset?.noswipe !== undefined || n.matches(".modal-overlay,.detail-panel,.sidebar")) return true;
    if (n.scrollWidth > n.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(n).overflowX)) return true;
  }
  return false;
}

/** Kurzer seitlicher Wisch: onLeft / onRight. */
export function useSwipe({ onLeft, onRight, distance = 64 }) {
  const start = useRef(null);
  return {
    onTouchStart: (e) => {
      const t = e.touches[0];
      start.current = e.touches.length > 1 || blocked(e.target, e.currentTarget) ? null : { x: t.clientX, y: t.clientY, at: Date.now() };
    },
    onTouchEnd: (e) => {
      const s = start.current; start.current = null;
      if (!s) return;
      const t = e.changedTouches[0], dx = t.clientX - s.x, dy = t.clientY - s.y;
      if (Math.abs(dx) < distance || Math.abs(dx) < Math.abs(dy) * 1.8 || Date.now() - s.at > 700) return;
      (dx < 0 ? onLeft : onRight)?.();
    },
    onTouchCancel: () => { start.current = null; },
  };
}

/** Fläche folgt dem Finger und schließt ab 90 px. dir: 1 nach rechts, -1 nach links. */
export function useDragDismiss(dir, onClose) {
  const s = useRef(null);
  const end = (e) => {
    const c = s.current; s.current = null;
    if (!c?.on) return;
    const el = e.currentTarget;
    el.style.transition = "transform .22s cubic-bezier(.16,1,.3,1)";
    if (c.d > 90 && e.type !== "touchcancel") {
      el.style.transform = `translateX(${dir * 105}%)`;
      setTimeout(() => { onClose(); el.style.transform = el.style.transition = ""; }, calm() ? 0 : 180);
    } else el.style.transform = "";
  };
  return {
    onTouchStart: (e) => { const t = e.touches[0]; s.current = blocked(e.target, e.currentTarget) ? null : { x: t.clientX, y: t.clientY, d: 0 }; },
    onTouchMove: (e) => {
      const c = s.current; if (!c) return;
      const t = e.touches[0], dx = (t.clientX - c.x) * dir, dy = Math.abs(t.clientY - c.y);
      if (!c.on) { if (dy > 12 && dy > dx) { s.current = null; return; } if (dx < 12) return; c.on = true; }
      c.d = Math.max(0, dx);
      e.currentTarget.style.animation = "none";
      e.currentTarget.style.transition = "none";
      e.currentTarget.style.transform = `translateX(${dir * c.d}px)`;
    },
    onTouchEnd: end, onTouchCancel: end,
  };
}

/**
 * Waagerechte Reihe zum Wischen. Touch nutzt das native Scrollen, die Maus kann ziehen.
 * index/onIndex sind optional, damit Tabs außerhalb dieselbe Reihe steuern können.
 */
export function SwipeRow({ children, label, names, index, onIndex, className = "", dots = true, start = 0 }) {
  const ref = useRef(null);
  const drag = useRef(null);
  const [own, setOwn] = useState(start);
  const at = index ?? own;
  const items = Children.toArray(children);
  const set = (i) => { setOwn(i); onIndex?.(i); };
  const go = (i, smooth = true) => {
    const el = ref.current, c = el?.children[i];
    if (!c) return;
    el.scrollTo({ left: c.offsetLeft - (el.clientWidth - c.clientWidth) / 2, behavior: smooth && !calm() ? "smooth" : "auto" });
  };
  const nearest = () => {
    const el = ref.current, mid = el.scrollLeft + el.clientWidth / 2;
    const d = [...el.children].map((c) => Math.abs(c.offsetLeft + c.clientWidth / 2 - mid));
    return d.indexOf(Math.min(...d));
  };
  useEffect(() => { if (start) go(start, false); }, []);
  useEffect(() => { if (index !== undefined && ref.current && nearest() !== index) go(index); }, [index]);
  const timer = useRef(0);
  const onScroll = () => { clearTimeout(timer.current); timer.current = setTimeout(() => { if (ref.current && !drag.current) { const n = nearest(); if (n !== at) set(n); } }, 90); };
  const down = (e) => { if (e.pointerType === "mouse" && e.button === 0 && !e.target.closest("[data-noswipe]")) drag.current = { x: e.clientX, left: ref.current.scrollLeft, moved: false }; };
  const move = (e) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 6) return;
    if (!d.moved) { d.moved = true; ref.current.setPointerCapture(e.pointerId); ref.current.style.scrollSnapType = "none"; }
    ref.current.scrollLeft = d.left - dx;
  };
  const up = (e) => {
    const d = drag.current; drag.current = null;
    if (!d?.moved) return;
    const dx = e.clientX - d.x, from = at;
    const n = Math.abs(dx) > 50 && nearest() === from ? Math.min(items.length - 1, Math.max(0, from + (dx < 0 ? 1 : -1))) : nearest();
    go(n); set(n);
    setTimeout(() => { if (ref.current) ref.current.style.scrollSnapType = ""; }, 420);
  };
  const key = (e) => {
    if (e.target !== e.currentTarget) return;
    const n = e.key === "ArrowRight" ? at + 1 : e.key === "ArrowLeft" ? at - 1 : -1;
    if (n >= 0 && n < items.length) { e.preventDefault(); go(n); set(n); }
  };
  return (
    <div className={`sw ${className}`} role="group" aria-label={label}>
      <div className="sw-track" ref={ref} tabIndex={0} aria-label={`${label}, mit den Pfeiltasten blättern`} onScroll={onScroll} onKeyDown={key}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {items.map((c, i) => <div className="sw-item" key={i}>{c}</div>)}
      </div>
      {dots && <div className="sw-dots">
        {items.map((_, i) => <button key={i} aria-label={names?.[i] || `Seite ${i + 1}`} aria-current={at === i} onClick={() => { go(i); set(i); }}><i /></button>)}
      </div>}
    </div>
  );
}

/** Schieberegler zum Bestätigen. Enter oder Leertaste löst ihn ebenfalls aus. */
export function SlideToConfirm({ label, busyLabel, doneLabel, busy = false, done = false, disabled = false, onConfirm }) {
  const ref = useRef(null);
  const s = useRef(null);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const max = () => ref.current.clientWidth - 56;
  const locked = busy || done || disabled;
  const down = (e) => { if (locked) return; s.current = { x: e.clientX, d: 0 }; setDragging(true); e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e) => { if (!s.current) return; s.current.d = Math.min(max(), Math.max(0, e.clientX - s.current.x)); setX(s.current.d); };
  const up = (e) => {
    const c = s.current; s.current = null; setDragging(false); setX(0);
    if (c && e.type !== "pointercancel" && c.d > max() * 0.82) onConfirm();
  };
  const shift = done || busy ? "calc(100% - 56px)" : `${x}px`;
  return (
    <div ref={ref} data-noswipe="" className={`slide${done ? " is-done" : ""}${disabled ? " is-off" : ""}`}>
      <span className="slide-label" aria-hidden="true">{done ? doneLabel : busy ? busyLabel : label}</span>
      <button type="button" className="slide-knob" disabled={disabled} aria-busy={busy} aria-label={done ? doneLabel : busy ? busyLabel : `${label} (Enter)`}
        style={{ left: shift, transition: dragging ? "none" : undefined }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onKeyDown={(e) => { if (!locked && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onConfirm(); } }}
        onClick={(e) => { if (e.detail === 0 && !locked) onConfirm(); }}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d={done ? "M5 10.5l3.5 3.5L15 7" : "M7.5 5l5 5-5 5"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    </div>
  );
}

export const GESTURE_CSS = `
.sw-track{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;outline:none;cursor:grab;overscroll-behavior-x:contain;position:relative;}
.sw-track:active{cursor:grabbing;}
.sw-track::-webkit-scrollbar{display:none;}
.sw-track:focus-visible{box-shadow:0 0 0 2px ${T.bgSubtle},0 0 0 4px ${T.accent};border-radius:18px;}
.sw-item{flex:0 0 100%;scroll-snap-align:center;min-width:0;display:flex;}
.sw-item>*{flex:1;min-width:0;}
.sw-dots{display:flex;justify-content:center;margin-top:10px;}
.sw-dots button{width:32px;height:32px;border:none;background:none;display:flex;align-items:center;justify-content:center;cursor:pointer;border-radius:999px;}
.sw-dots i{width:8px;height:8px;border-radius:999px;background:${T.borderStrong};transition:width .22s cubic-bezier(.16,1,.3,1),background-color .22s;}
.sw-dots [aria-current=true] i{width:22px;background:${T.accent};}
.slide{position:relative;height:56px;border-radius:999px;background:${T.accentLight};box-shadow:inset 0 0 0 1px ${T.accentPale};display:flex;align-items:center;justify-content:center;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:pan-y;transition:background-color .2s;}
.slide-label{font:600 14px ${F.ui};color:${T.accentPress};padding:0 60px;text-align:center;}
.slide-knob{position:absolute;top:4px;margin-left:4px;width:48px;height:48px;border:none;border-radius:999px;background:${T.accent};color:#fff;display:flex;align-items:center;justify-content:center;cursor:grab;touch-action:none;transition:left .3s cubic-bezier(.16,1,.3,1),background-color .2s;box-shadow:0 4px 12px -3px rgba(31,91,245,.6);}
.slide-knob:active{cursor:grabbing;}
.slide.is-done{background:${T.greenBg};box-shadow:inset 0 0 0 1px ${T.greenBdr};}
.slide.is-done .slide-label{color:${T.greenText};}
.slide.is-done .slide-knob{background:${T.green};box-shadow:none;cursor:default;}
.slide.is-off{opacity:.55;}
`;
