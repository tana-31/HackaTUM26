import { SKILL_ICONS, t, type Lang } from "@/lib/i18n";
import { fmtDate } from "@/lib/text";
import { fmtSkill, skillScale } from "@/lib/skillScale";
import type { Metrics, SkillLights } from "@/lib/scoring/types";
import { SKILLS } from "@/lib/scoring/types";
import { TrendGrid, type TrendSeries } from "./TrendGrid";

/** Small multiples: one panel per skill across sessions (data prepared on the server). */
export function TrendChart({ sessions, lang }: { sessions: { startedAt: Date; metrics: Metrics; lights: SkillLights }[]; lang: Lang }) {
  const d = t(lang);
  if (sessions.length === 0) return <p className="text-sm text-slate-500">{d.noSessions}</p>;
  const series: TrendSeries[] = SKILLS.map((skill) => {
    const last = skillScale(skill, sessions[sessions.length - 1].metrics);
    return {
      skill, label: d.skills[skill], icon: SKILL_ICONS[skill],
      max: last.max, green: last.green, greenLabel: `${d.expected} ${fmtSkill(last, last.green, lang)}+`,
      points: sessions.map((s, i) => {
        const sc = skillScale(skill, s.metrics);
        return { n: i + 1, date: fmtDate(s.startedAt, lang), value: sc.value, label: fmtSkill(sc, sc.value, lang, true), light: s.lights[skill] };
      }),
    };
  });
  return (
    <TrendGrid series={series} labels={{
      table: d.showTable, chart: d.showChart, session: d.session, short: d.sessionShort, expected: d.expected,
      lights: { green: d.green, yellow: d.yellow, red: d.red, none: "–" }, single: d.nextAfterCollecting(2),
    }} />
  );
}
