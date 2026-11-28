import { bandFor, ECHO_MAX } from "@/config/thresholds";
import { fmtNum } from "@/lib/text";
import type { Lang } from "@/lib/i18n";
import type { Metrics, Skill } from "@/lib/scoring/types";

/**
 * One scale per skill where HIGHER IS ALWAYS BETTER, so every chart reads the same way.
 * Grammar is shown as "share of answers without errors" instead of an error rate.
 */
export type SkillScale = {
  value: number | null; // in display units
  max: number;
  green: number;        // expected from here (display units)
  red: number;          // clearly below from here down
  unit: "points" | "words" | "percent" | "count" | "parts";
};

/** No data for this skill in the session (e.g. no story answers) – show a gap, never a zero. */
export function hasData(skill: Skill, m: Metrics): boolean {
  if (skill === "echo") return true;
  if (skill === "grammar") return m.grammarErrorRate !== null;
  if (skill === "storyParts") return m.storyParts !== null;
  return m.storyAnswered > 0;
}

export function skillScale(skill: Skill, m: Metrics): SkillScale {
  const s = rawScale(skill, m);
  return hasData(skill, m) ? s : { ...s, value: null };
}

function rawScale(skill: Skill, m: Metrics): SkillScale {
  const b = bandFor(m.ageMonths);
  switch (skill) {
    case "echo": return { value: m.echoScore, max: ECHO_MAX, green: b.echo.green, red: b.echo.red, unit: "points" };
    case "sentenceLength": return { value: m.sentenceLength, max: 10, green: b.sentenceLength.green, red: b.sentenceLength.red, unit: "words" };
    case "wordVariety": return { value: m.wordVariety, max: 60, green: b.wordVariety.green, red: b.wordVariety.red, unit: "count" };
    case "grammar": return {
      value: m.grammarErrorRate === null ? null : Math.round((1 - m.grammarErrorRate) * 100),
      max: 100, green: Math.round((1 - b.grammar.green) * 100), red: Math.round((1 - b.grammar.red) * 100), unit: "percent",
    };
    case "complexSentences": return { value: m.complexSentences, max: 4, green: b.complexSentences.green, red: 0, unit: "count" };
    case "storyParts": return { value: m.storyParts, max: 4, green: b.storyParts.green, red: b.storyParts.red, unit: "parts" };
  }
}

export function fmtSkill(s: SkillScale, v: number | null, lang: Lang, withMax = false): string {
  if (v === null) return "–";
  if (s.unit === "percent") return `${v}%`;
  const n = Number.isInteger(v) ? String(v) : fmtNum(v, lang);
  return withMax && (s.unit === "points" || s.unit === "parts") ? `${n}/${s.max}` : n;
}

export const STATUS = {
  green: { fill: "#16a34a", soft: "bg-green-50 text-green-800 ring-green-600/20", icon: "✓" },
  yellow: { fill: "#f59e0b", soft: "bg-amber-50 text-amber-800 ring-amber-500/30", icon: "!" },
  red: { fill: "#e11d48", soft: "bg-rose-50 text-rose-800 ring-rose-600/25", icon: "!" },
  none: { fill: "#94a3b8", soft: "bg-slate-50 text-slate-500 ring-slate-200", icon: "–" },
} as const;
