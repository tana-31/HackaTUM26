"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { content } from "@/content";
import { t, type Lang } from "@/lib/i18n";
import { fmtDate } from "@/lib/text";
import type { EchoItemResult } from "@/lib/scoring/echo";
import type { ErrorTag } from "@/lib/scoring/types";

export type AnswerSession = {
  id: string; startedAt: string; lang: string; comment: string; excluded: boolean; status: string; teacherNotes: string[];
  echoItems: EchoItemResult[]; errorTags: ErrorTag[]; grammarMissing: boolean;
  responses: { id: string; task: string; itemId: string; transcript: string | null; hasAudio: boolean; noAnswer: boolean; corrected: boolean }[];
};

function promptFor(itemId: string, lang: string): string {
  const c = content(lang);
  const e = c.ECHO_ITEMS.find((x) => x.id === itemId);
  if (e) return e.text;
  if (itemId === c.PRACTICE_SENTENCE.id) return c.PRACTICE_SENTENCE.text;
  const s = c.STORIES.find((x) => itemId.startsWith(x.id));
  if (!s) return itemId;
  if (itemId.endsWith("-F")) return `${s.title}: „${s.feelingQuestion}“`;
  return `${s.title}, ${c.lang === "de" ? "Bild" : "picture"} ${itemId.endsWith("-2") ? 2 : 3}`;
}

function EchoTranscript({ r, lang }: { r: EchoItemResult; lang: Lang }) {
  const d = t(lang);
  const kindOf = (w: string) => r.tags.find((x) => x.word === w)?.kind;
  return (
    <span className="leading-8">
      {r.ops.map((o, i) => {
        if (o.op === "match") return <span key={i}>{o.said} </span>;
        if (o.op === "ins") return <span key={i} className="text-slate-400 italic underline decoration-dotted" title="+">{o.said} </span>;
        const k = kindOf(o.target);
        const tip = `${d.target}: „${o.target}“${k ? ` · ${d.echoKinds[k]}` : ""}`;
        if (o.op === "sub") return <mark key={i} className="cursor-help rounded bg-amber-100 px-1 text-amber-900" title={tip}>{o.said} </mark>;
        return <span key={i} className="mx-0.5 cursor-help rounded bg-red-50 px-1 text-red-700 line-through decoration-red-400" title={tip}>{o.target}</span>;
      })}
    </span>
  );
}

function StoryTranscript({ text, tags, lang }: { text: string; tags: ErrorTag[]; lang: Lang }) {
  const d = t(lang);
  // highlight quoted spans
  const marks: { start: number; end: number; tag: ErrorTag }[] = [];
  const lower = text.toLowerCase();
  tags.forEach((tag) => {
    const idx = lower.indexOf(tag.quote.toLowerCase());
    if (idx >= 0 && !marks.some((m) => idx < m.end && idx + tag.quote.length > m.start)) marks.push({ start: idx, end: idx + tag.quote.length, tag });
  });
  marks.sort((a, b) => a.start - b.start);
  const parts: React.ReactNode[] = [];
  let pos = 0;
  marks.forEach((m, i) => {
    if (m.start > pos) parts.push(text.slice(pos, m.start));
    const typical = m.tag.type === "past_tense_overgeneralization";
    parts.push(
      <mark key={i} className={`group relative cursor-help rounded px-0.5 ${typical ? "bg-sky-100 text-sky-900" : "bg-amber-100 text-amber-900"}`} tabIndex={0}>
        {text.slice(m.start, m.end)}
        <span className="pointer-events-none absolute -top-7 left-0 z-10 hidden whitespace-nowrap rounded-md bg-slate-900 px-2 py-0.5 text-xs text-white group-hover:block group-focus:block">{d.errorTypes[m.tag.type]}</span>
      </mark>
    );
    pos = m.end;
  });
  if (pos < text.length) parts.push(text.slice(pos));
  return <span className="leading-8">{parts}</span>;
}

function Row({ sessionId, sessionLang, r, echo, tags, lang }: { sessionId: string; sessionLang: string; r: AnswerSession["responses"][number]; echo?: EchoItemResult; tags: ErrorTag[]; lang: Lang }) {
  const d = t(lang);
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(r.transcript ?? "");
  const [busy, setBusy] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const save = async () => {
    setBusy(true);
    await fetch(`/api/responses/${r.id}/correct`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, sessionId }) });
    setBusy(false);
    setEditing(false);
    router.refresh();
  };
  return (
    <div className="grid gap-2 border-b border-slate-100 py-3 md:grid-cols-[230px_1fr_auto] md:items-start">
      <div className="text-sm">
        <span className="mr-2 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-600">{r.itemId}</span>
        <span className="text-slate-600">{promptFor(r.itemId, sessionLang)}</span>
      </div>
      <div className="text-[15px]">
        {editing ? (
          <div className="flex flex-col gap-2">
            <textarea className="input min-h-20" value={text} onChange={(e) => setText(e.target.value)} autoFocus />
            <div className="flex gap-2">
              <button className="btn-primary text-sm" onClick={save} disabled={busy}>{busy ? "…" : d.save}</button>
              <button className="btn-ghost text-sm" onClick={() => setEditing(false)}>{d.cancel}</button>
            </div>
          </div>
        ) : r.noAnswer ? (
          <span className="italic text-slate-400">({d.noAnswer})</span>
        ) : !r.transcript ? (
          <span className="rounded bg-red-50 px-2 py-0.5 text-sm font-medium text-red-700">{d.transcriptMissing}</span>
        ) : echo ? (
          <EchoTranscript r={echo} lang={lang} />
        ) : (
          <StoryTranscript text={r.transcript} tags={tags} lang={lang} />
        )}
        {!editing && echo && !echo.noAnswer && (
          <span className={`ml-2 rounded-full px-2 py-0.5 text-xs font-semibold ${echo.points === 2 ? "bg-green-50 text-green-700" : echo.points === 1 ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"}`}>{echo.points}/2</span>
        )}
        {!editing && tags.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {tags.map((tg, i) => (
              <span key={i} className={`rounded-full px-2 py-0.5 text-xs ${tg.type === "past_tense_overgeneralization" ? "bg-sky-50 text-sky-700" : "bg-amber-50 text-amber-800"}`}>{d.errorTypes[tg.type]}: „{tg.quote}“</span>
            ))}
          </div>
        )}
        {r.corrected && !editing && <span className="ml-2 text-xs text-slate-400">✎</span>}
      </div>
      <div className="flex gap-2 md:justify-end">
        {r.hasAudio ? (
          <>
            <audio ref={audio} src={`/api/audio/${r.id}`} preload="none" />
            <button className="btn-ghost px-3 text-sm" onClick={() => audio.current?.play()} aria-label={d.playAudio}>▶ {d.playAudio}</button>
          </>
        ) : (
          <span className="self-center text-xs text-slate-400">{d.noAudio}</span>
        )}
        {!editing && <button className="btn-ghost px-3 text-sm" onClick={() => setEditing(true)}>✎ <span className="hidden lg:inline">{d.correct}</span></button>}
      </div>
    </div>
  );
}

export function AnswerList({ sessions, lang }: { sessions: AnswerSession[]; lang: Lang }) {
  const d = t(lang);
  const [open, setOpen] = useState<string | null>(sessions[sessions.length - 1]?.id ?? null);
  if (!sessions.length) return <p className="text-sm text-slate-500">{d.noSessions}</p>;
  return (
    <div className="space-y-3">
      {[...sessions].reverse().map((s, idx) => {
        const num = sessions.length - idx;
        return (
          <div key={s.id} className="rounded-xl border border-slate-200">
            <button className="flex w-full items-center justify-between px-4 py-3 text-left" onClick={() => setOpen(open === s.id ? null : s.id)}>
              <span className="font-semibold">
                {d.session} {num} · {fmtDate(s.startedAt, lang)}
                <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-500">{s.lang}</span>
                {s.excluded && <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">{d.excluded}</span>}
                {s.grammarMissing && <span className="ml-2 rounded bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">{d.grammarMissing}</span>}
                {s.teacherNotes.map((n) => <span key={n} className="ml-2 rounded bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">{d.notes[n] ?? n}</span>)}
              </span>
              <span className="text-slate-400">{open === s.id ? "▲" : "▼"}</span>
            </button>
            {open === s.id && (
              <div className="border-t border-slate-100 px-4">
                {s.comment && <p className="mt-3 rounded-xl bg-berry-soft/50 px-3 py-2 text-sm text-slate-700">📝 “{s.comment}”</p>}
                {s.responses.length === 0 && <p className="py-3 text-sm text-slate-500">–</p>}
                {s.responses.map((r) => (
                  <Row key={r.id} sessionId={s.id} sessionLang={s.lang} r={r} echo={s.echoItems.find((e) => e.itemId === r.itemId && r.task === "ECHO")} tags={s.errorTags.filter((tg) => tg.itemId === r.itemId)} lang={lang} />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
