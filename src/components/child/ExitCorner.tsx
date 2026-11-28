"use client";
import { useEffect, useRef, useState } from "react";

const COPY = {
  en: { exit: "Exit child mode", hold: "Keep holding…", hint: "Press and hold for 2 seconds", pin: "Enter teacher PIN", help: "To leave child mode", wrong: "Wrong PIN – try again", close: "Close", del: "Delete" },
  de: { exit: "Kindermodus beenden", hold: "Weiter halten…", hint: "2 Sekunden gedrückt halten", pin: "Lehrkraft-PIN eingeben", help: "Um den Kindermodus zu verlassen", wrong: "Falsche PIN – noch einmal", close: "Schließen", del: "Löschen" },
};
const HOLD_MS = 2000;

/**
 * Teacher exit: a labelled pill (readable for adults, meaningless for 4-year-olds).
 * Tap = hint, hold 2 s = PIN pad. The hold keeps children from leaving by accident.
 */
export function ExitCorner({ onUnlock, highlight, lang = "en" }: { onUnlock: () => void; highlight?: boolean; lang?: "en" | "de" }) {
  const c = COPY[lang];
  const [progress, setProgress] = useState(0);
  const [showPin, setShowPin] = useState(false);
  const [hint, setHint] = useState(false);
  const [pin, setPin] = useState("");
  const [wrong, setWrong] = useState(false);
  const [checking, setChecking] = useState(false);
  const raf = useRef<number | null>(null);
  const start = useRef(0);

  const down = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    start.current = performance.now();
    setHint(false);
    const tick = () => {
      const p = Math.min(1, (performance.now() - start.current) / HOLD_MS);
      setProgress(p);
      if (p >= 1) { setShowPin(true); setProgress(0); navigator.vibrate?.(30); return; }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const up = () => {
    if (raf.current) cancelAnimationFrame(raf.current);
    const held = performance.now() - start.current;
    if (!showPin && held < HOLD_MS) {
      setProgress(0);
      if (held < 600) setHint(true); // a quick tap: explain what to do
    }
  };
  useEffect(() => {
    if (!hint) return;
    const id = setTimeout(() => setHint(false), 2600);
    return () => clearTimeout(id);
  }, [hint]);

  const close = () => { setShowPin(false); setPin(""); setWrong(false); };

  const press = async (k: string) => {
    if (checking) return;
    if (k === "del") { setPin((p) => p.slice(0, -1)); setWrong(false); return; }
    const next = (pin + k).slice(0, 4);
    setPin(next);
    setWrong(false);
    if (next.length === 4) {
      setChecking(true);
      const res = await fetch("/api/pin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin: next }) }).catch(() => null);
      setChecking(false);
      if (res?.ok) onUnlock();
      else { setWrong(true); navigator.vibrate?.([40, 60, 40]); setTimeout(() => setPin(""), 450); }
    }
  };

  // physical keyboard while the PIN pad is open
  useEffect(() => {
    if (!showPin) return;
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("del");
      else if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <>
      <div className="fixed left-4 top-4 z-50">
        <button
          aria-label={`${c.exit} – ${c.hint}`}
          className={`relative flex h-12 select-none items-center gap-2 overflow-hidden rounded-full pl-2 pr-4 font-sans text-sm font-semibold backdrop-blur-md transition-all duration-300
            ${highlight ? "bg-white text-violet-900 shadow-lg ring-2 ring-violet-300" : progress > 0 ? "bg-white/90 text-violet-900 shadow-md" : "bg-white/45 text-slate-700/80 ring-1 ring-white/70 hover:bg-white/70"}`}
          onPointerDown={down} onPointerUp={up} onPointerCancel={up} onContextMenu={(e) => e.preventDefault()}
          style={{ touchAction: "none", WebkitTouchCallout: "none" }}
        >
          {/* hold progress fills the pill */}
          <span className="absolute inset-y-0 left-0 bg-gradient-to-r from-violet-200 to-fuchsia-200" style={{ width: `${progress * 100}%` }} aria-hidden />
          <span className="relative grid h-8 w-8 place-items-center rounded-full bg-white/80 shadow-sm" aria-hidden>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <rect x="5" y="11" width="14" height="10" rx="2.5" />
              <path d={progress > 0.5 ? "M8 11V7a4 4 0 0 1 7.6-1.7" : "M8 11V7a4 4 0 0 1 8 0v4"} />
            </svg>
          </span>
          <span className="relative whitespace-nowrap">{progress > 0 ? c.hold : c.exit}</span>
        </button>
        {hint && (
          <div className="anim-pop absolute left-0 top-14 whitespace-nowrap rounded-2xl bg-slate-900/90 px-4 py-2.5 font-sans text-sm font-medium text-white shadow-xl" role="status">
            <span className="absolute -top-1.5 left-6 h-3 w-3 rotate-45 bg-slate-900/90" aria-hidden />
            ✋ {c.hint}
          </div>
        )}
      </div>

      {showPin && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-900/55 font-sans backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="pin-title"
          onPointerDown={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div className={`w-[22rem] rounded-[2rem] bg-white p-7 shadow-2xl ${wrong ? "animate-[shake_.4s_ease-in-out]" : "anim-bounce-in"}`}>
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 id="pin-title" className="text-xl font-extrabold text-slate-900">{c.pin}</h2>
                <p className={`mt-0.5 text-sm ${wrong ? "font-semibold text-rose-600" : "text-slate-500"}`} role={wrong ? "alert" : undefined}>{wrong ? c.wrong : c.help}</p>
              </div>
              <button onClick={close} aria-label={c.close} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">✕</button>
            </div>
            <div className="mb-6 flex justify-center gap-4" aria-label={`${pin.length} / 4`}>
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={`h-4 w-4 rounded-full transition-all duration-150 ${wrong ? "bg-rose-500" : i < pin.length ? "scale-110 bg-violet-600" : "bg-slate-200"}`} />
              ))}
            </div>
            <div className="grid grid-cols-3 gap-3">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map((k, i) =>
                k ? (
                  <button key={i} onClick={() => press(k)} aria-label={k === "del" ? c.del : k}
                    className={`h-16 rounded-2xl text-2xl font-bold transition active:scale-95 ${k === "del" ? "text-slate-500 hover:bg-slate-100" : "bg-slate-100 text-slate-800 hover:bg-slate-200 active:bg-violet-100"}`}>
                    {k === "del" ? "⌫" : k}
                  </button>
                ) : <span key={i} />
              )}
            </div>
          </div>
          <style>{`@keyframes shake { 0%,100% { transform: translateX(0) } 20%,60% { transform: translateX(-10px) } 40%,80% { transform: translateX(10px) } }`}</style>
        </div>
      )}
    </>
  );
}
