"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { t, type Lang } from "@/lib/i18n";
import { Plappi, type PlappiMode } from "@/components/Plappi";
import { Avatar } from "@/components/overview/bits";

const NOTE_KEYS = ["fine", "shy", "tired", "distracted", "noisy_room"] as const;
const NOTE_ICONS: Record<string, string> = { fine: "😊", shy: "🙈", tired: "😴", distracted: "🦋", noisy_room: "🔊" };

type Props = {
  sessionId: string; childId: string; firstName: string; lastInitial: string;
  answered: number; noAnswer: number; total: number; durationMin: number; sessionNumber: number;
  alreadyDone: boolean; initial: { notes: string[]; comment: string; excluded: boolean }; lang: Lang;
};

/** After the game: a short, friendly check-in for the teacher, then straight to the result. */
export function FinishForm(p: Props) {
  const d = t(p.lang);
  const router = useRouter();
  const [notes, setNotes] = useState<string[]>(p.initial.notes);
  const [comment, setComment] = useState(p.initial.comment);
  const [excluded, setExcluded] = useState(p.initial.excluded);
  const [phase, setPhase] = useState<"form" | "saving" | "error">("form");
  const [step, setStep] = useState(0);
  const [plappi, setPlappi] = useState<PlappiMode>("cheering");
  const textRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const id = setTimeout(() => setPlappi("idle"), 2200);
    // warm up the result page while the teacher writes notes, so the switch is instant
    router.prefetch(`/child/${p.childId}?new=${p.sessionId}`);
    return () => clearTimeout(id);
  }, [router, p.childId, p.sessionId]);

  const toggle = (k: string) => setNotes((n) => (n.includes(k) ? n.filter((x) => x !== k) : [...n.filter((x) => k === "fine" ? false : x !== "fine"), k]));
  const addQuick = (q: string) => {
    setComment((c) => (c.trim() ? `${c.trim().replace(/[.,;]$/, "")}, ${q.toLowerCase()}` : q));
    textRef.current?.focus();
  };

  const submit = async () => {
    if (phase === "saving") return;
    setPhase("saving");
    setStep(0);
    setPlappi("thinking");
    const ticker = setInterval(() => setStep((s) => Math.min(2, s + 1)), 260);
    try {
      const started = performance.now();
      const res = await fetch(`/api/sessions/${p.sessionId}/finish`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ notes, excluded, comment }),
      });
      if (!res.ok) throw new Error(`finish ${res.status}`);
      // let the three steps read as a flow, but never hold the teacher back for long
      const wait = Math.max(0, 700 - (performance.now() - started));
      await new Promise((r) => setTimeout(r, wait));
      clearInterval(ticker);
      setStep(3);
      router.replace(`/child/${p.childId}?new=${p.sessionId}`);
    } catch (e) {
      console.error(e);
      clearInterval(ticker);
      setPhase("error");
      setPlappi("idle");
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submit(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const pct = Math.round((p.answered / Math.max(1, p.total)) * 100);

  return (
    <div className="mx-auto max-w-5xl">
      <div className="anim-rise grid overflow-hidden rounded-[2rem] border border-black/[0.05] bg-white shadow-[var(--shadow-lift)] md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {/* ---------------- Celebration panel ---------------- */}
        <aside className="relative flex flex-col overflow-hidden bg-[radial-gradient(120%_120%_at_0%_0%,#dff7ea_0%,#f4fbf6_50%,#fff3cf_100%)] p-7 sm:p-8">
          <Sparkles />
          <div className="relative flex items-center gap-3">
            <Avatar name={p.firstName} size={48} />
            <div>
              <p className="eyebrow !text-accent/70">{p.sessionNumber <= 3 ? d.sessionOf(p.sessionNumber) : `${d.session} ${p.sessionNumber}`}</p>
              <p className="font-display text-xl font-extrabold text-ink">{p.firstName} {p.lastInitial}.</p>
            </div>
          </div>
          <div className="relative mx-auto my-4 w-48 sm:w-56">
            <Plappi mode={plappi} />
          </div>
          <h1 className="relative text-center text-3xl font-extrabold text-ink">{d.sessionComplete} 🎉</h1>
          <p className="relative mt-1 text-center text-slate-600">{d.playedWith(p.firstName)}</p>

          <div className="relative mt-6 grid grid-cols-3 gap-2">
            <Fact value={`${p.answered}`} suffix={`/${p.total}`} label={d.answersLabel} />
            <Fact value={`${p.noAnswer}`} label={d.noAnswerLabel} />
            <Fact value={`~${p.durationMin}`} label={d.minutesLabel} />
          </div>
          <div className="relative mt-3 h-2 overflow-hidden rounded-full bg-white/80" aria-hidden>
            <div className="h-full rounded-full bg-gradient-to-r from-leaf to-accent" style={{ width: `${pct}%` }} />
          </div>
        </aside>

        {/* ---------------- Form / progress panel ---------------- */}
        <section className="flex flex-col p-7 sm:p-9">
          {phase === "saving" ? (
            <div className="flex flex-1 flex-col justify-center" role="status" aria-live="polite">
              <p className="eyebrow mb-4">{d.analyzing}</p>
              <ol className="space-y-4">
                {d.finishSteps.map((label, i) => {
                  const state = step > i ? "done" : step === i ? "now" : "todo";
                  return (
                    <li key={label} className="flex items-center gap-4">
                      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold transition-all duration-300 ${state === "done" ? "bg-accent text-white" : state === "now" ? "bg-accent-soft text-accent ring-4 ring-accent/10" : "bg-slate-100 text-slate-400"}`}>
                        {state === "done" ? "✓" : state === "now" ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" /> : i + 1}
                      </span>
                      <span className={`font-display text-lg font-bold ${state === "todo" ? "text-slate-400" : "text-ink"}`}>{label}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-extrabold text-ink">{d.howDidItGo}</h2>
              <p className="text-sm text-slate-500">{d.tapAll}</p>
              <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-5" role="group" aria-label={d.howDidItGo}>
                {NOTE_KEYS.map((k) => {
                  const on = notes.includes(k);
                  return (
                    <button key={k} type="button" onClick={() => toggle(k)} aria-pressed={on}
                      className={`group flex flex-col items-center gap-1.5 rounded-2xl border-2 px-2 py-3 text-center transition active:scale-95 ${on ? "border-accent bg-accent-soft shadow-[0_2px_0_#0b7a55]" : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"}`}>
                      <span className={`text-3xl transition-transform ${on ? "scale-110" : "group-hover:scale-105"}`} aria-hidden>{NOTE_ICONS[k]}</span>
                      <span className={`text-xs font-semibold leading-tight ${on ? "text-accent" : "text-slate-600"}`}>{d.notes[k]}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-7 flex items-baseline justify-between">
                <label htmlFor="comment" className="font-display text-lg font-bold text-ink">{d.anythingToAdd}</label>
                <span className="text-xs text-slate-400">{d.optional}</span>
              </div>
              <div className="mt-2 rounded-2xl border border-slate-200 bg-slate-50/60 transition focus-within:border-accent focus-within:bg-white focus-within:ring-4 focus-within:ring-accent/10">
                <textarea id="comment" ref={textRef} value={comment} onChange={(e) => setComment(e.target.value.slice(0, 1000))} rows={3}
                  placeholder={d.commentPlaceholder} className="block w-full resize-none rounded-2xl bg-transparent px-4 pt-3 text-[15px] text-ink outline-none placeholder:text-slate-400" />
                <div className="flex flex-wrap items-center gap-1.5 px-3 pb-3 pt-1">
                  {d.quickNotes.filter((q) => !comment.toLowerCase().includes(q.toLowerCase())).slice(0, 4).map((q) => (
                    <button key={q} type="button" onClick={() => addQuick(q)} className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-accent/40 hover:text-accent">＋ {q}</button>
                  ))}
                  <span className="ml-auto text-[11px] tabular-nums text-slate-400">{comment.length}/1000</span>
                </div>
              </div>

              <button type="button" role="switch" aria-checked={excluded} onClick={() => setExcluded((x) => !x)}
                className={`mt-5 flex items-start gap-3 rounded-2xl border p-4 text-left transition ${excluded ? "border-amber-300 bg-amber-50" : "border-slate-200 hover:bg-slate-50"}`}>
                <span className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${excluded ? "bg-amber-500" : "bg-slate-300"}`} aria-hidden>
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${excluded ? "left-[22px]" : "left-0.5"}`} />
                </span>
                <span>
                  <span className="block font-semibold text-ink">{d.dontCount}</span>
                  <span className="block text-sm text-slate-500">{d.dontCountHelp}</span>
                </span>
              </button>

              {phase === "error" && <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-800" role="alert">{d.analyzeFailed}</p>}

              <div className="mt-auto pt-7">
                <button onClick={submit} className="btn-primary w-full !rounded-2xl py-4 text-lg">
                  {p.alreadyDone ? d.updateNotes : d.saveAndSee} <span aria-hidden>→</span>
                </button>
                <p className="mt-2 text-center text-xs text-slate-400">{d.shortcutHint}</p>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function Fact({ value, suffix, label }: { value: string; suffix?: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white/80 px-3 py-2.5 text-center ring-1 ring-black/[0.04] backdrop-blur">
      <div className="font-display text-2xl font-extrabold text-ink">{value}{suffix && <span className="text-sm font-bold text-slate-400">{suffix}</span>}</div>
      <div className="text-[11px] font-medium text-slate-500">{label}</div>
    </div>
  );
}

function Sparkles() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      {[[12, 18, "#ffd23f", 6], [84, 12, "#ff5a5f", 5], [90, 46, "#6d4aff", 4], [8, 60, "#1fae6a", 5], [74, 70, "#ffd23f", 4], [22, 86, "#4f8cff", 4]].map(([x, y, c, r], i) => (
        <circle key={i} cx={`${x}%`} cy={`${y}%`} r={r as number} fill={c as string} opacity=".55" className="anim-floaty" style={{ animationDelay: `${i * 0.4}s` }} />
      ))}
    </svg>
  );
}
