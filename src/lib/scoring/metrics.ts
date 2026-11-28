import { content } from "@/content";
import { bandFor } from "@/config/thresholds";
import { normTokens } from "@/lib/text";
import { scoreEcho } from "./echo";
import type { Analysis, ErrorTag, Light, Metrics, Skill, SkillLights } from "./types";

export type ResponseLike = {
  task: string;
  itemId: string;
  transcriptRaw: string | null;
  transcriptCorrected: string | null;
  noAnswer: boolean;
};

export const transcriptOf = (r: ResponseLike) => r.transcriptCorrected ?? r.transcriptRaw ?? "";


export function storyAnswers(responses: ResponseLike[]) {
  return responses.filter((r) => r.task === "STORY" && !r.noAnswer && transcriptOf(r).trim().length > 0);
}

/** Metrics computed in code (no AI). */
export function codeMetrics(responses: ResponseLike[], ageMonths: number, lang: string = "de") {
  const c = content(lang);
  const echoItems = c.ECHO_ITEMS.map((item) => {
    const r = responses.find((x) => x.task === "ECHO" && x.itemId === item.id);
    return scoreEcho(item.id, item.text, r ? transcriptOf(r) : null, !r || r.noAnswer, c.lang);
  });
  const echoScore = echoItems.reduce((a, b) => a + b.points, 0);

  const answered = storyAnswers(responses);
  const counts = answered.map((r) => normTokens(transcriptOf(r)).length);
  const sentenceLength = counts.length ? counts.reduce((a, b) => a + b, 0) / counts.length : null;
  const vocab = new Set<string>();
  answered.forEach((r) => normTokens(transcriptOf(r)).forEach((w) => vocab.add(w)));
  const complexSentences = answered.filter((r) => normTokens(transcriptOf(r)).some((w) => c.complexWords.has(w))).length;
  const noAnswerCount = responses.filter((r) => r.noAnswer).length;

  return { echoScore, echoItems, sentenceLength, wordVariety: vocab.size, complexSentences, noAnswerCount, storyAnswered: answered.length, ageMonths };
}

/** Merge code metrics with AI tags into final Metrics. */
export function buildMetrics(responses: ResponseLike[], ageMonths: number, analysis: Analysis | null, lang: string = "de"): { metrics: Metrics; errorTags: ErrorTag[] } {
  const base = codeMetrics(responses, ageMonths, lang);
  const answeredIds = new Set(storyAnswers(responses).map((r) => r.itemId));
  const errorTags: ErrorTag[] = [];
  let withErrors = 0;
  if (analysis) {
    for (const a of analysis.answers) {
      if (!answeredIds.has(a.itemId)) continue;
      a.errors.forEach((e) => errorTags.push({ itemId: a.itemId, type: e.type, quote: e.quote }));
      if (a.errors.some((e) => e.type !== "past_tense_overgeneralization")) withErrors++;
    }
  }
  const storyPartsDetail = analysis?.stories ?? [];
  const storyParts = analysis && storyPartsDetail.length
    ? storyPartsDetail.reduce((sum, s) => sum + [s.problem, s.attempt, s.outcome, s.feeling].filter(Boolean).length, 0) / 2
    : null;
  const metrics: Metrics = {
    ...base,
    grammarErrorRate: analysis && base.storyAnswered > 0 ? withErrors / base.storyAnswered : null,
    grammarAnswersWithErrors: withErrors,
    storyParts,
    storyPartsDetail,
    grammarMissing: !analysis,
  };
  return { metrics, errorTags };
}

function higherBetter(v: number | null, g: number, r: number): Light {
  if (v === null) return "none";
  return v >= g ? "green" : v < r ? "red" : "yellow";
}

export function skillLights(m: Metrics): SkillLights {
  const b = bandFor(m.ageMonths);
  const grammar: Light = m.grammarErrorRate === null ? "none" : m.grammarErrorRate <= b.grammar.green ? "green" : m.grammarErrorRate > b.grammar.red ? "red" : "yellow";
  return {
    echo: higherBetter(m.echoScore, b.echo.green, b.echo.red),
    sentenceLength: higherBetter(m.sentenceLength, b.sentenceLength.green, b.sentenceLength.red),
    wordVariety: m.storyAnswered ? higherBetter(m.wordVariety, b.wordVariety.green, b.wordVariety.red) : "none",
    grammar,
    complexSentences: m.storyAnswered ? (m.complexSentences >= b.complexSentences.green ? "green" : "yellow") : "none",
    storyParts: higherBetter(m.storyParts, b.storyParts.green, b.storyParts.red),
  };
}

/** Multilingual = the family speaks a language other than the majority language (German or English). */
const MAJORITY = new Set(["de", "en"]);
export const isBilingual = (homeLanguages: string) =>
  homeLanguages.split(",").map((s) => s.trim().toLowerCase()).some((l) => l && !MAJORITY.has(l));

export type Overall = {
  light: "green" | "yellow" | "red" | "collecting";
  validCount: number;
  triggers: Skill[]; // skills that caused the light
};

/**
 * Traffic light rules (section 8):
 * - fewer than 3 valid sessions: collecting
 * - RED if in >=2 of last 3: echo red, OR grammar red AND another skill yellow/red
 * - YELLOW if in >=2 of last 3 any (considered) skill is yellow/red
 * - under 4 years: never red
 * - bilingual: wordVariety alone never causes yellow/red (excluded)
 */
export function overallLight(
  sessions: { lights: SkillLights }[],
  opts: { bilingual: boolean; currentAgeMonths: number }
): Overall {
  const valid = sessions;
  if (valid.length < 3) return { light: "collecting", validCount: valid.length, triggers: [] };
  const last3 = valid.slice(-3);
  const considered = (s: Skill) => !(opts.bilingual && s === "wordVariety");
  const bad = (l: Light) => l === "yellow" || l === "red";

  const redHits = last3.filter(({ lights }) => {
    if (lights.echo === "red") return true;
    if (lights.grammar === "red") {
      return (Object.keys(lights) as Skill[]).some((k) => k !== "grammar" && considered(k) && bad(lights[k]));
    }
    return false;
  }).length;

  const triggerCount = (pred: (l: Light) => boolean) => {
    const counts: Partial<Record<Skill, number>> = {};
    last3.forEach(({ lights }) => (Object.keys(lights) as Skill[]).forEach((k) => {
      if (considered(k) && pred(lights[k])) counts[k] = (counts[k] ?? 0) + 1;
    }));
    return (Object.entries(counts) as [Skill, number][]).filter(([, c]) => c >= 2).map(([k]) => k);
  };

  if (redHits >= 2) {
    const reds = triggerCount((l) => l === "red");
    const light = opts.currentAgeMonths < 48 ? "yellow" : "red";
    return { light, validCount: valid.length, triggers: reds.length ? reds : ["echo"] };
  }
  const yellowSessions = last3.filter(({ lights }) => (Object.keys(lights) as Skill[]).some((k) => considered(k) && bad(lights[k]))).length;
  if (yellowSessions >= 2) {
    const t = triggerCount(bad);
    return { light: "yellow", validCount: valid.length, triggers: t };
  }
  return { light: "green", validCount: valid.length, triggers: [] };
}
