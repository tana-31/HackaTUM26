import { prisma } from "@/lib/db";
import { useMockAnalyze } from "@/lib/env";
import { analyzeWithClaude } from "@/lib/ai/claude";
import { mockAnalysis } from "@/lib/ai/mock";
import { buildMetrics, skillLights, storyAnswers, transcriptOf } from "@/lib/scoring/metrics";
import { explainSkill } from "@/lib/i18n";
import { SKILLS } from "@/lib/scoring/types";

/** Compute code metrics + AI tags for one session and save SessionResult. */
export async function analyzeSession(sessionId: string) {
  const session = await prisma.session.findUniqueOrThrow({ where: { id: sessionId }, include: { responses: true } });
  const answers = storyAnswers(session.responses).map((r) => ({ itemId: r.itemId, text: transcriptOf(r) }));

  let analysis = null;
  if (answers.length > 0) {
    analysis = useMockAnalyze() ? mockAnalysis(answers, session.lang) : await analyzeWithClaude(answers, session.ageMonths, session.lang);
  } else {
    analysis = { answers: [], stories: [] };
  }

  const { metrics, errorTags } = buildMetrics(session.responses, session.ageMonths, analysis, session.lang);
  const lights = skillLights(metrics);
  const explanations = Object.fromEntries(SKILLS.map((s) => [s, explainSkill(s, metrics, "de")]));

  const data = {
    metrics: JSON.stringify(metrics),
    skillLights: JSON.stringify(lights),
    errorTags: JSON.stringify(errorTags),
    explanations: JSON.stringify(explanations),
  };
  await prisma.sessionResult.upsert({ where: { sessionId }, create: { sessionId, ...data }, update: data });
  return { metrics, lights };
}
