import { bandFor, ECHO_MAX } from "@/config/thresholds";
import { STORIES } from "@/content/de";
import { explainSkill, relDay, SKILL_ICONS, t, type Lang } from "@/lib/i18n";
import { fmtDate, fmtNum } from "@/lib/text";
import type { Metrics, Skill, SkillLights } from "@/lib/scoring/types";
import { SKILLS } from "@/lib/scoring/types";
import Link from "next/link";
import { SkillChips } from "@/components/overview/bits";

type Props = {
  lang: Lang;
  fresh: boolean;
  sessionNumber: number;
  date: Date;
  excluded: boolean;
  metrics: Metrics;
  lights: SkillLights;
  validCount: number;
  bilingual: boolean;
  sessionId: string;
  notes: string[];
  comment: string;
};

/** "What happened in this session" – the first thing a teacher sees after a game. */
export function SessionResultCard({ lang, fresh, sessionNumber, date, excluded, metrics: m, lights, validCount, bilingual, sessionId, notes, comment }: Props) {
  const d = t(lang);
  const b = bandFor(m.ageMonths);
  const storyMax = STORIES.length * 3;
  const tone = (l: string) => (l === "green" ? "text-green-700" : l === "yellow" ? "text-amber-700" : l === "red" ? "text-rose-700" : "text-slate-400");

  const stats = [
    { label: d.echoShort, value: String(m.echoScore), suffix: `/${ECHO_MAX}`, hint: d.expectedFrom(String(b.echo.green)), light: lights.echo },
    { label: d.storiesShort, value: String(m.storyAnswered), suffix: `/${storyMax}`, hint: m.noAnswerCount ? d.noAnswers(m.noAnswerCount) : "", light: m.storyAnswered >= storyMax - 1 ? "green" : "none" },
    { label: d.wordsShort, value: m.storyAnswered ? String(m.wordVariety) : "–", suffix: "", hint: bilingual ? "🌍" : d.expectedFrom(String(b.wordVariety.green)), light: lights.wordVariety },
    { label: d.sentenceLenShort, value: m.sentenceLength === null ? "–" : fmtNum(m.sentenceLength, lang), suffix: "", hint: d.expectedFrom(fmtNum(b.sentenceLength.green, lang)), light: lights.sentenceLength },
  ];

  const good = SKILLS.filter((s) => lights[s] === "green");
  const watch = SKILLS.filter((s) => lights[s] === "yellow" || lights[s] === "red").sort((a, c) => (lights[a] === "red" ? -1 : 0) - (lights[c] === "red" ? -1 : 0));
  const left = Math.max(0, 3 - validCount);

  return (
    <section className={`card anim-rise relative overflow-hidden ${fresh ? "ring-2 ring-berry/40" : ""}`}>
      {fresh && <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-leaf via-sun to-berry" />}
      <div className="p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            {fresh && <p className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-berry-soft px-3 py-1 text-xs font-bold text-berry">✨ {d.resultReady}</p>}
            <h2 className="text-2xl font-extrabold text-ink">{d.resultOfSession(sessionNumber)}</h2>
            <p className="text-sm text-slate-500">{relDay(date, lang)} · {fmtDate(date, lang)}</p>
          </div>
          {excluded && <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{d.excludedNote}</span>}
        </div>

        {/* teacher's check-in */}
        {(notes.length > 0 || comment) && (
          <div className="mt-4 flex items-start gap-3 rounded-2xl bg-berry-soft/50 p-4 ring-1 ring-berry/10">
            <span className="text-xl" aria-hidden>📝</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-berry/80">{d.teacherComment}</span>
                {notes.map((n) => <span key={n} className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-black/[0.05]">{d.notes[n] ?? n}</span>)}
              </div>
              {comment && <p className="mt-1.5 text-[15px] text-slate-700">“{comment}”</p>}
            </div>
            <Link href={`/session/${sessionId}/finish`} className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-berry hover:bg-white">✎</Link>
          </div>
        )}

        {/* headline numbers */}
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-slate-50 p-4 ring-1 ring-black/[0.03]">
              <div className="text-xs font-semibold text-slate-500">{s.label}</div>
              <div className={`mt-1 font-display text-3xl font-extrabold tabular-nums ${s.light === "none" ? "text-ink" : tone(s.light)}`}>
                {s.value}<span className="text-base font-bold text-slate-400">{s.suffix}</span>
              </div>
              <div className="mt-0.5 min-h-4 text-xs text-slate-400">{s.hint}</div>
            </div>
          ))}
        </div>

        {/* six areas */}
        <div className="mt-6">
          <p className="eyebrow mb-3">{d.skillsInSession}</p>
          <SkillChips lights={lights} lang={lang} size="md" withLabels />
        </div>

        {/* plain language */}
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-green-50/70 p-4 ring-1 ring-green-600/10">
            <p className="mb-2 font-display font-bold text-green-800">👍 {d.strengths}</p>
            {good.length ? (
              <ul className="space-y-1.5 text-sm text-slate-700">{good.map((s) => <Line key={s} s={s} m={m} lang={lang} />)}</ul>
            ) : <p className="text-sm text-slate-500">–</p>}
          </div>
          <div className="rounded-2xl bg-amber-50/70 p-4 ring-1 ring-amber-500/15">
            <p className="mb-2 font-display font-bold text-amber-800">👀 {d.watch}</p>
            {watch.length ? (
              <ul className="space-y-1.5 text-sm text-slate-700">{watch.map((s) => <Line key={s} s={s} m={m} lang={lang} red={lights[s] === "red"} />)}</ul>
            ) : <p className="text-sm text-slate-500">{d.nothingToWatch}</p>}
          </div>
        </div>
      </div>

      {/* what next */}
      <div className="flex items-start gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4 text-sm text-slate-600 sm:px-7">
        <span aria-hidden>🧭</span>
        <p><b className="text-ink">{d.whatNext}</b> {left > 0 ? d.nextAfterCollecting(left) : d.singleSessionHint}</p>
      </div>
    </section>
  );
}

function Line({ s, m, lang, red }: { s: Skill; m: Metrics; lang: Lang; red?: boolean }) {
  return (
    <li className="flex gap-2">
      <span aria-hidden>{SKILL_ICONS[s]}</span>
      <span className={red ? "font-medium text-rose-800" : ""}>{explainSkill(s, m, lang)}</span>
    </li>
  );
}
