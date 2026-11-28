"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { relDay, t, type Lang } from "@/lib/i18n";
import { formatAge } from "@/lib/text";
import { LightBadge } from "@/components/LightBadge";
import { Avatar, SessionDots, SkillChips } from "@/components/overview/bits";
import type { Overall } from "@/lib/scoring/metrics";
import type { SkillLights } from "@/lib/scoring/types";

type Kid = {
  id: string; firstName: string; lastInitial: string; ageNow: number; consentGiven: boolean; homeLanguages: string;
  overall: Overall; lastSession: string | null; needsSession: boolean; bilingual: boolean; sessionsDone: number; isNew: boolean;
  latest: { sessionId: string; date: string; lights: SkillLights } | null;
  unfinished: { sessionId: string; answers: number } | null;
};

const RANK = { red: 0, yellow: 2, collecting: 3, green: 4 } as const;
const priority = (k: Kid) => (k.unfinished ? -1 : 0) + RANK[k.overall.light] - (k.needsSession ? 0.5 : 0);

export function ChildGrid({ kids, lang }: { kids: Kid[]; lang: Lang }) {
  const d = t(lang);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "needs" | "red" | "yellow">("all");
  const [sort, setSort] = useState<"priority" | "name">("priority");
  const shown = useMemo(() => {
    const list = kids.filter((k) => {
      if (q.trim() && !`${k.firstName} ${k.lastInitial}`.toLowerCase().includes(q.trim().toLowerCase())) return false;
      if (filter === "needs") return k.needsSession;
      if (filter === "red") return k.overall.light === "red";
      if (filter === "yellow") return k.overall.light === "yellow";
      return true;
    });
    return sort === "name" ? list : [...list].sort((a, b) => priority(a) - priority(b) || a.firstName.localeCompare(b.firstName));
  }, [kids, q, filter, sort]);

  const count = (f: typeof filter) => kids.filter((k) => (f === "needs" ? k.needsSession : f === "all" ? true : k.overall.light === f)).length;
  const filters = [["all", d.filterAll], ["needs", d.filterNeeds], ["red", d.filterRed], ["yellow", d.filterYellow]] as const;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden>⌕</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={d.search} className="input !rounded-2xl pl-8" aria-label={d.search} />
        </div>
        <div className="flex gap-1 rounded-2xl bg-white p-1 shadow-sm ring-1 ring-black/[0.05]" role="tablist">
          {filters.map(([k, label]) => (
            <button key={k} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition ${filter === k ? "bg-ink text-white" : "text-slate-500 hover:text-slate-800"}`}>
              {label}
              <span className={`rounded-full px-1.5 text-[11px] tabular-nums ${filter === k ? "bg-white/20" : "bg-slate-100"}`}>{count(k)}</span>
            </button>
          ))}
        </div>
        <label className="ml-auto flex items-center gap-2 text-sm text-slate-500">
          {d.sortBy}
          <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="rounded-xl border border-slate-200 bg-white px-2 py-1.5 font-medium text-slate-700">
            <option value="priority">{d.sortPriority}</option>
            <option value="name">{d.sortName}</option>
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((k) => {
          const nextN = k.sessionsDone + 1;
          return (
            <div key={k.id} className="card group relative flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
              {k.isNew && <span className="absolute right-4 top-4 rounded-full bg-berry px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">{d.newBadge}</span>}
              <Link href={`/child/${k.id}`} className="flex items-center gap-3 pr-12">
                <Avatar name={k.firstName} size={52} ring={k.overall.light === "collecting" ? undefined : k.overall.light} />
                <div className="min-w-0">
                  <div className="truncate font-display text-xl font-bold text-ink">{k.firstName} {k.lastInitial}.</div>
                  <div className="text-sm text-slate-500">
                    {formatAge(k.ageNow)} {d.years}
                    {k.bilingual && <span className="ml-1.5 rounded-md bg-sky-50 px-1.5 py-0.5 text-xs font-semibold uppercase text-sky-700" title={d.homeLanguages}>🌍 {k.homeLanguages.replace(/\s/g, "")}</span>}
                  </div>
                </div>
              </Link>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <LightBadge light={k.overall.light} lang={lang} count={k.overall.validCount} />
                {k.overall.light === "collecting" && <SessionDots count={k.overall.validCount} light="collecting" />}
              </div>

              <div className="mt-4 min-h-[4.5rem] rounded-2xl bg-slate-50/80 p-3">
                {k.latest ? (
                  <>
                    <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                      <span>{d.lastSession}</span>
                      <span className="font-medium text-slate-600">{relDay(k.latest.date, lang)}</span>
                    </div>
                    <SkillChips lights={k.latest.lights} lang={lang} />
                  </>
                ) : (
                  <p className="grid h-full place-items-center text-center text-sm text-slate-400">{d.noResultYet}</p>
                )}
              </div>

              {k.unfinished && (
                <Link href={`/session/${k.unfinished.sessionId}/finish`} className="mt-3 flex items-center justify-between gap-2 whitespace-nowrap rounded-xl bg-berry-soft px-3 py-2 text-sm font-semibold text-berry hover:brightness-95">
                  <span className="truncate">⏳ {d.notAnalysed}</span>
                  <span>{d.finishNow} →</span>
                </Link>
              )}
              {!k.consentGiven && <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-800">⛔ {d.consentMissing}</p>}

              <div className="mt-auto flex gap-2 pt-4">
                <Link href={`/child/${k.id}`} className="btn-ghost flex-1 text-sm">{d.openReport}</Link>
                {k.consentGiven && (
                  <Link href={`/child/${k.id}/start`} className="btn-primary flex-1 text-sm">
                    ▶ {k.overall.light === "collecting" ? d.startNth(nextN) : d.newSession}
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
