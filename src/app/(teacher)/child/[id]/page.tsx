import Link from "next/link";
import { notFound } from "next/navigation";
import { getLang, requireTeacher } from "@/lib/auth";
import { loadChild } from "@/lib/children";
import { t } from "@/lib/i18n";
import { formatAge } from "@/lib/text";
import { LightBadge } from "@/components/LightBadge";
import { SkillBars } from "@/components/SkillBars";
import { TrendChart } from "@/components/TrendChart";
import { AnswerList, type AnswerSession } from "@/components/AnswerList";
import { ReviewButton } from "@/components/ReviewButton";
import { transcriptOf } from "@/lib/scoring/metrics";
import { SessionResultCard } from "@/components/SessionResultCard";
import { Avatar, SessionDots } from "@/components/overview/bits";

export default async function ChildReport({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> }) {
  const { id } = await params;
  const { new: freshId } = await searchParams;
  const teacher = await requireTeacher();
  const lang = await getLang();
  const d = t(lang);
  const data = await loadChild(id, teacher.id);
  if (!data) notFound();
  const { child, sessions, valid, overall, ageNow, bilingual } = data;

  const withResult = sessions.filter((s) => s.status === "done" && s.metrics && s.lights);
  const latest = valid[valid.length - 1] ?? withResult[withResult.length - 1];
  const triggers = overall.triggers.map((s) => d.skills[s]).join(", ");
  const reason =
    overall.light === "collecting" ? d.reasonCollecting
      : overall.light === "green" ? d.reasonGreen
        : overall.light === "yellow" ? d.reasonYellow(triggers || d.skills.storyParts)
          : d.reasonRed(triggers);
  const done = sessions.filter((s) => s.status === "done");
  const focus = withResult.find((s) => s.id === freshId) ?? withResult[withResult.length - 1];
  const focusNumber = focus ? done.findIndex((s) => s.id === focus.id) + 1 : 0;
  const hasAudio = sessions.some((s) => s.responses.some((r) => r.audioPath));

  const answerSessions: AnswerSession[] = sessions.filter((s) => s.status === "done").map((s) => ({
    id: s.id, startedAt: s.startedAt.toISOString(), lang: s.lang, comment: s.comment, excluded: s.excluded, status: s.status, teacherNotes: s.teacherNotes,
    echoItems: s.metrics?.echoItems ?? [], errorTags: s.errorTags, grammarMissing: !!s.metrics?.grammarMissing,
    responses: s.responses.filter((r) => r.itemId !== "P0").map((r) => ({
      id: r.id, task: r.task, itemId: r.itemId, transcript: transcriptOf(r) || null, hasAudio: !!r.audioPath, noAnswer: r.noAnswer, corrected: !!r.transcriptCorrected,
    })),
  }));

  return (
    <div className="space-y-6">
      <Link href="/dashboard" className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-slate-500 hover:bg-white hover:text-ink">← {d.dashboard}</Link>

      {/* Overall */}
      <section className="card flex flex-wrap items-center gap-6 p-6 sm:p-7">
        <Avatar name={child.firstName} size={72} ring={overall.light === "collecting" ? undefined : overall.light} />
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-extrabold text-ink">{child.firstName} {child.lastInitial}.</h1>
          <p className="text-sm text-slate-500">
            {formatAge(ageNow)} {d.years} · {d.homeLanguages}: {child.homeLanguages} · {child.group.name}
          </p>
          <p className="mt-3 text-slate-700">{reason}</p>
          {ageNow < 48 && <p className="mt-1 text-sm text-slate-500">{d.under4}</p>}
        </div>
        <div className="flex flex-col items-end gap-3">
          <LightBadge light={overall.light} lang={lang} count={overall.validCount} big />
          {overall.light === "collecting" && <SessionDots count={overall.validCount} light="collecting" />}
          <Link href={`/child/${child.id}/start`} className="btn-primary">▶ {d.startSession}</Link>
        </div>
      </section>

      {focus?.metrics && focus.lights && (
        <SessionResultCard lang={lang} fresh={!!freshId && focus.id === freshId} sessionNumber={focusNumber} date={focus.startedAt}
          excluded={focus.excluded} metrics={focus.metrics} lights={focus.lights} validCount={valid.length} bilingual={bilingual}
          sessionId={focus.id} notes={focus.teacherNotes} comment={focus.comment} />
      )}

      {bilingual && (
        <section className="flex gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sky-900">
          <span className="text-2xl" aria-hidden>🌍</span>
          <p>{d.bilingualNote(child.firstName, child.germanSinceYear ? String(child.germanSinceYear) : "?")}</p>
        </section>
      )}

      {overall.light === "red" && (
        <section className="card border-red-200 bg-red-50/40 p-5">
          <h2 className="mb-3 text-lg font-semibold text-slate-900">{d.nextSteps}</h2>
          <div className="flex flex-wrap gap-3">
            <Link href={`/print/parent/${child.id}`} target="_blank" className="btn-primary">📄 {d.parentSheet}</Link>
            <Link href={`/print/doctor/${child.id}`} target="_blank" className="btn-primary">🩺 {d.doctorSummary}</Link>
          </div>
        </section>
      )}

      {latest?.metrics && latest.lights && (
        <section className="card p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">{d.skillsVsAge}</h2>
          <SkillBars m={latest.metrics} lights={latest.lights} lang={lang} bilingual={bilingual} />
        </section>
      )}

      <section className="card p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">{d.trend}</h2>
        <TrendChart sessions={(valid.length ? valid : withResult).map((s) => ({ startedAt: s.startedAt, metrics: s.metrics!, lights: s.lights! }))} lang={lang} />
      </section>

      <section className="card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900">{d.answers}</h2>
          {hasAudio && <ReviewButton childId={child.id} label={d.markReviewed} doneLabel={d.reviewedDone} />}
        </div>
        <AnswerList sessions={answerSessions} lang={lang} />
      </section>
    </div>
  );
}
