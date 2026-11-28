import { explainSkill, SKILL_ICONS, t, type Lang } from "@/lib/i18n";
import { fmtSkill, skillScale, STATUS } from "@/lib/skillScale";
import type { Metrics, SkillLights } from "@/lib/scoring/types";
import { SKILLS } from "@/lib/scoring/types";

/**
 * "Skills vs age band" – one bullet bar per skill.
 * Thin status-coloured bar (status always paired with icon + label), the expected range as a
 * soft wash with a solid hairline at its start, the value in ink at the right.
 */
export function SkillBars({ m, lights, lang, bilingual }: { m: Metrics; lights: SkillLights; lang: Lang; bilingual: boolean }) {
  const d = t(lang);
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
        <span className="flex items-center gap-2"><span className="h-3 w-6 rounded-sm bg-green-500/15 ring-1 ring-inset ring-green-600/30" />{d.expectedRange}</span>
        {(["green", "yellow", "red"] as const).map((l) => (
          <span key={l} className="flex items-center gap-1.5">
            <span className="grid h-3.5 w-3.5 place-items-center rounded-full text-[9px] font-black text-white" style={{ background: STATUS[l].fill }}>{STATUS[l].icon}</span>{d[l]}
          </span>
        ))}
      </div>
      <ul className="divide-y divide-slate-100">
        {SKILLS.map((skill) => {
          const s = skillScale(skill, m);
          const light = lights[skill];
          const pct = (v: number) => `${Math.min(100, Math.max(0, (v / s.max) * 100))}%`;
          const st = STATUS[light];
          return (
            <li key={skill} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-4 first:pt-0 last:pb-0 md:grid-cols-[13rem_minmax(0,1fr)_7rem]">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-50 text-lg ring-1 ring-black/[0.04]" aria-hidden>{SKILL_ICONS[skill]}</span>
                <span className="font-semibold leading-tight text-ink">{d.skills[skill]}</span>
              </div>

              {/* value + status (mobile: top right) */}
              <div className="flex items-center justify-end gap-2 md:order-3">
                <span className="font-display text-xl font-extrabold text-ink">{fmtSkill(s, s.value, lang, true)}</span>
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${st.soft}`} title={light === "none" ? "–" : d[light]}>
                  <span aria-hidden>{st.icon}</span><span className="sr-only">{light === "none" ? "–" : d[light]}</span>
                </span>
              </div>

              {/* bullet bar */}
              <div className="col-span-2 md:order-2 md:col-span-1">
                <div className="relative h-7">
                  {/* track */}
                  <div className="absolute inset-x-0 top-2.5 h-2.5 rounded-full bg-slate-100" />
                  {/* expected range wash + hairline start */}
                  <div className="absolute top-1 h-5 rounded-r-md bg-green-500/10" style={{ left: pct(s.green), right: 0 }} />
                  <div className="absolute top-0.5 h-6 w-px bg-green-700/50" style={{ left: pct(s.green) }} />
                  {/* value bar */}
                  {s.value !== null && (
                    <div className="absolute top-2.5 h-2.5 rounded-r-full rounded-l-full transition-[width] duration-700" style={{ width: pct(Math.max(s.value, s.max * 0.015)), background: st.fill }} />
                  )}
                </div>
                <div className="relative h-4 text-[11px] text-slate-400">
                  <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: pct(s.green) }}>{d.expected} {fmtSkill(s, s.green, lang)}+</span>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {explainSkill(skill, m, lang)}
                  {bilingual && skill === "wordVariety" && <span className="ml-1 text-sky-700">· {d.bilingualVocab}</span>}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
