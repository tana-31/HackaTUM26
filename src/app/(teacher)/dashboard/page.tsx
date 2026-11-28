import Link from "next/link";
import { getLang, requireTeacher } from "@/lib/auth";
import { loadGroupOverview, type KidOverview } from "@/lib/children";
import { cleanupOldAudio } from "@/lib/audio";
import { displayName, relDay, t, type Lang } from "@/lib/i18n";
import { ECHO_MAX } from "@/config/thresholds";
import { STORIES } from "@/content/de";
import { ChildGrid } from "@/components/ChildGrid";
import { DashboardToolbar } from "@/components/DashboardToolbar";
import { Plappi } from "@/components/Plappi";
import { Avatar, GroupBar, SessionDots, SkillChips } from "@/components/overview/bits";

const STORY_MAX = STORIES.length * 3;

export default async function Dashboard() {
  const teacher = await requireTeacher();
  const lang = await getLang();
  const d = t(lang);
  await cleanupOldAudio();
  const kids = await loadGroupOverview(teacher.id);

  const counts = { green: 0, yellow: 0, red: 0, collecting: 0 };
  kids.forEach((k) => counts[k.overall.light]++);
  const attention = kids
    .filter((k) => k.overall.light === "red" || k.overall.light === "yellow")
    .sort((a, b) => (a.overall.light === "red" ? 0 : 1) - (b.overall.light === "red" ? 0 : 1));
  const needs = kids.filter((k) => k.needsSession && k.consentGiven);
  const unfinished = kids.filter((k) => k.unfinished);
  const recent = kids
    .filter((k) => k.latest && Date.now() - k.latest.date.getTime() < 21 * 86400000)
    .sort((a, b) => b.latest!.date.getTime() - a.latest!.date.getTime())
    .slice(0, 4);
  // the one child to test next: fewest valid sessions first, then longest wait
  const upNext = [...needs].filter((k) => !k.unfinished).sort((a, b) =>
    a.overall.validCount - b.overall.validCount || (a.lastSession?.getTime() ?? 0) - (b.lastSession?.getTime() ?? 0) || a.firstName.localeCompare(b.firstName))[0];
  const weekAgo = Date.now() - 7 * 86400000;
  const sessionsWeek = kids.filter((k) => k.lastSession && k.lastSession.getTime() > weekAgo).length;

  const hour = Number(new Intl.DateTimeFormat("de-DE", { hour: "numeric", hourCycle: "h23", timeZone: "Europe/Berlin" }).format(new Date()));
  const today = new Intl.DateTimeFormat(lang === "de" ? "de-DE" : "en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Berlin" }).format(new Date());

  return (
    <div className="space-y-8">
      {/* ---------------- Page header ---------------- */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[2rem] font-extrabold leading-tight text-ink">{d.overview}</h1>
          <p className="text-sm text-slate-500">{teacher.groups[0]?.name ?? d.dashboard} · {today}</p>
        </div>
        <DashboardToolbar lang={lang} />
      </header>

      {/* ---------------- Hero ---------------- */}
      <section className="anim-rise relative overflow-hidden rounded-[2rem] border border-black/[0.05] bg-[radial-gradient(120%_140%_at_0%_0%,#dff7ea_0%,#f4fbf6_45%,#fff8e6_100%)] p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <Decor />
        <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold text-ink sm:text-4xl">{d.greeting(hour, displayName(teacher.name, lang))} 👋</h2>
            <p className="mt-2 text-lg text-slate-600">{d.heroLine(attention.length, needs.length)}</p>
            {upNext && (
              <Link href={`/child/${upNext.id}/start`} className="group mt-5 inline-flex items-center gap-3 rounded-2xl bg-white py-2 pl-2 pr-5 shadow-[var(--shadow-soft)] ring-1 ring-black/[0.05] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
                <Avatar name={upNext.firstName} size={40} />
                <span className="leading-tight">
                  <span className="eyebrow block !text-[10px]">{d.upNext} · {upNext.overall.light === "collecting" ? d.sessionOf(upNext.overall.validCount + 1) : d.newSession}</span>
                  <span className="block font-display text-base font-bold text-ink">{d.startWith(upNext.firstName)}</span>
                </span>
                <span className="ml-2 grid h-9 w-9 place-items-center rounded-full bg-accent text-white transition group-hover:scale-110" aria-hidden>▶</span>
              </Link>
            )}
            <div className="mt-6 rounded-2xl bg-white/70 p-4 ring-1 ring-black/[0.04] backdrop-blur">
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <span className="eyebrow">{d.groupStatus}</span>
                <span className="text-sm text-slate-500">
                  <b className="font-display text-base text-ink">{sessionsWeek}</b> {d.sessionsThisWeek}
                </span>
              </div>
              <GroupBar counts={counts} lang={lang} />
            </div>
          </div>
          <div className="pointer-events-none -mb-4 hidden w-56 lg:block">
            <div className="anim-peek origin-bottom"><Plappi mode="idle" /></div>
          </div>
        </div>
      </section>

      {/* ---------------- Unfinished sessions ---------------- */}
      {unfinished.length > 0 && (
        <section className="anim-rise card border-berry/20 bg-berry-soft/60 p-5" style={{ animationDelay: ".05s" }}>
          <div className="flex flex-wrap items-start gap-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-2xl shadow-sm" aria-hidden>⏳</span>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold text-ink">{d.unfinished(unfinished.length)}</h2>
              <p className="text-sm text-slate-600">{d.unfinishedBody}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {unfinished.map((k) => (
                  <Link key={k.id} href={`/session/${k.unfinished!.sessionId}/finish`}
                    className="group flex items-center gap-3 rounded-2xl bg-white py-2 pl-2 pr-4 shadow-sm ring-1 ring-black/[0.04] transition hover:-translate-y-0.5 hover:shadow-md">
                    <Avatar name={k.firstName} size={36} />
                    <span className="text-left leading-tight">
                      <span className="block font-semibold text-ink">{k.firstName} {k.lastInitial}.</span>
                      <span className="block text-xs text-slate-500">{d.answersRecorded(k.unfinished!.answers)} · {relDay(k.unfinished!.startedAt, lang)}</span>
                    </span>
                    <span className="ml-1 rounded-full bg-berry px-3 py-1 text-xs font-bold text-white group-hover:brightness-110">{d.finishNow} →</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ---------------- Latest results + attention ---------------- */}
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <section className="anim-rise" style={{ animationDelay: ".1s" }}>
          <SectionTitle icon="✨" title={d.latestResults} />
          {recent.length === 0 ? (
            <EmptyCard text={d.latestResultsEmpty} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {recent.map((k) => <ResultCard key={k.id} k={k} lang={lang} />)}
            </div>
          )}
        </section>

        <section className="anim-rise" style={{ animationDelay: ".15s" }}>
          <SectionTitle icon="🔎" title={d.attention} />
          {attention.length === 0 ? (
            <EmptyCard text={d.attentionEmpty} />
          ) : (
            <div className="card divide-y divide-slate-100 overflow-hidden">
              {attention.map((k) => {
                const red = k.overall.light === "red";
                return (
                  <Link key={k.id} href={`/child/${k.id}`} className="group flex items-center gap-3 p-4 transition hover:bg-slate-50">
                    <Avatar name={k.firstName} size={42} ring={k.overall.light} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-ink">{k.firstName} {k.lastInitial}.</span>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${red ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}`}>{red ? d.red : d.yellow}</span>
                      </div>
                      <p className="truncate text-sm text-slate-500">{k.overall.triggers.map((s) => d.skills[s]).join(" · ") || d.skills.storyParts}</p>
                    </div>
                    <span className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500" aria-hidden>→</span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* ---------------- Everyone ---------------- */}
      <section className="anim-rise" style={{ animationDelay: ".2s" }}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle icon="🧒" title={`${d.allChildren} · ${kids.length}`} noMargin />
        </div>
        <ChildGrid
          kids={kids.map((k) => ({
            ...k,
            lastSession: k.lastSession?.toISOString() ?? null,
            latest: k.latest ? { ...k.latest, date: k.latest.date.toISOString() } : null,
            unfinished: k.unfinished ? { ...k.unfinished, startedAt: k.unfinished.startedAt.toISOString() } : null,
          }))}
          lang={lang}
        />
      </section>
    </div>
  );
}

function ResultCard({ k, lang }: { k: KidOverview; lang: Lang }) {
  const d = t(lang);
  const r = k.latest!;
  const stats = [
    { label: d.echoShort, value: r.echoScore, max: ECHO_MAX },
    { label: d.storiesShort, value: r.storyAnswered, max: STORY_MAX },
    { label: d.wordsShort, value: r.storyAnswered ? r.wordVariety : "–" },
  ];
  return (
    <Link href={`/child/${k.id}?new=${r.sessionId}`}
      className={`card group relative flex flex-col gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] ${k.isNew ? "ring-2 ring-berry/30" : ""}`}>
      <div className="flex items-center gap-3">
        <Avatar name={k.firstName} size={44} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-display text-lg font-bold text-ink">{k.firstName} {k.lastInitial}.</div>
          <div className="text-xs text-slate-500">{relDay(r.date, lang)} · {k.overall.light === "collecting" ? d.sessionOf(k.overall.validCount) : `${d.session} ${k.sessionsDone}`}</div>
        </div>
        {k.isNew && <span className="anim-glow rounded-full bg-berry px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">{d.newBadge}</span>}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-slate-50 px-2.5 py-2.5">
            <div className="font-display text-xl font-extrabold tabular-nums text-ink">
              {s.value}{s.max !== undefined && <span className="text-sm font-semibold text-slate-400">/{s.max}</span>}
            </div>
            <div className="text-[11px] font-medium leading-tight text-slate-500 [hyphens:auto]" lang={lang}>{s.label}</div>
          </div>
        ))}
      </div>
      <SkillChips lights={r.lights} lang={lang} />
      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
        <SessionDots count={Math.min(3, k.overall.validCount)} light={k.overall.light} />
        <span className="text-sm font-semibold text-accent transition group-hover:translate-x-0.5">{d.viewResult} →</span>
      </div>
    </Link>
  );
}

function SectionTitle({ icon, title, noMargin }: { icon: string; title: string; noMargin?: boolean }) {
  return (
    <h2 className={`flex items-center gap-2 text-xl font-extrabold text-ink ${noMargin ? "" : "mb-4"}`}>
      <span className="grid h-8 w-8 place-items-center rounded-xl bg-white text-base shadow-sm ring-1 ring-black/[0.04]" aria-hidden>{icon}</span>
      {title}
    </h2>
  );
}

function EmptyCard({ text }: { text: string }) {
  return <div className="rounded-3xl border-2 border-dashed border-slate-200 p-8 text-center text-slate-500">{text}</div>;
}

/** Soft feather confetti in the hero corner. */
function Decor() {
  return (
    <svg className="pointer-events-none absolute -right-10 -top-10 h-72 w-72 opacity-70" viewBox="0 0 200 200" aria-hidden>
      <circle cx="150" cy="40" r="46" fill="#ffd23f" opacity=".22" />
      <circle cx="40" cy="160" r="28" fill="#6d4aff" opacity=".08" />
      <path d="M120 120 q 20 -40 50 -30 q -10 30 -50 30z" fill="#ff5a5f" opacity=".18" />
      <path d="M70 60 q 10 -30 40 -26 q -12 24 -40 26z" fill="#1fae6a" opacity=".2" />
      <circle cx="176" cy="132" r="5" fill="#4f8cff" opacity=".35" />
      <circle cx="96" cy="22" r="4" fill="#ff5a5f" opacity=".4" />
    </svg>
  );
}
