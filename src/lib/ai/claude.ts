import Anthropic from "@anthropic-ai/sdk";
import { content } from "@/content";
import { env } from "@/lib/env";
import { formatAge } from "@/lib/text";
import { AnalysisSchema, GRAMMAR_TYPES, type Analysis } from "@/lib/scoring/types";

function systemPrompt(ageMonths: number, lang: string) {
  const language = lang === "de" ? "German" : "English";
  const overgen = lang === "de" ? '"gegeht" or "gesingt"' : '"goed", "runned" or "falled"';
  return `You are a speech and language therapist assistant analysing ${language} utterances from a child aged ${formatAge(ageMonths)} (years;months). Return JSON only. Tag grammar errors using exactly these types: ${GRAMMAR_TYPES.join(", ")}. Do not count past tense overgeneralization as an error: tag forms like ${overgen} as past_tense_overgeneralization. Elliptical one-word answers to a question (e.g. "${lang === "de" ? "Froh." : "Happy."}") are not errors. For each story, mark which of the four story parts (problem, attempt, outcome, feeling) the child mentioned, using the expected story parts given. Quote the exact words that show each error. Do not diagnose.${lang === "de" ? "" : " For English: use verb_position for word-order errors, article_case for missing or wrong articles (a/an/the), agreement for subject-verb agreement (e.g. \"he run\"), and never use verb_final."}

Return exactly this JSON shape:
{"answers":[{"itemId":"S1-2","errors":[{"type":"agreement","quote":"Lena weinen"}]}],"stories":[{"storyId":"S1","problem":true,"attempt":false,"outcome":false,"feeling":true}]}
Include one entry in "answers" for every answer given, and one entry in "stories" for S1 and S2.`;
}

function userPrompt(answers: { itemId: string; text: string }[], lang: string) {
  const c = content(lang);
  const stories = c.STORIES.map((s) => ({
    storyId: s.id,
    title: s.title,
    toldByPlappi: s.opening,
    expectedParts: s.expectedParts,
    keyWords: s.keywords,
    childAnswers: answers.filter((a) => a.itemId.startsWith(s.id)).map((a) => ({
      itemId: a.itemId,
      prompt: a.itemId.endsWith("-F") ? s.feelingQuestion : a.itemId.endsWith("-2") ? `${c.LINES.next1} (picture 2)` : `${c.LINES.next2} (picture 3)`,
      transcript: a.text,
    })),
  }));
  return JSON.stringify({ stories }, null, 2);
}

function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  return JSON.parse(text.slice(start, end + 1));
}

/** Calls Claude, validates with zod, retries once. Returns null if both attempts fail. */
export async function analyzeWithClaude(answers: { itemId: string; text: string }[], ageMonths: number, lang: string = "de"): Promise<Analysis | null> {
  const client = new Anthropic({ apiKey: env.anthropicKey });
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      // Server-side fallback: if the model declines, the API reruns the request on a fallback model.
      const msg = await client.beta.messages.create({
        model: env.anthropicModel,
        max_tokens: 4000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        system: systemPrompt(ageMonths, lang),
        messages: [{ role: "user", content: userPrompt(answers, lang) }],
      } as Parameters<typeof client.beta.messages.create>[0]) as Anthropic.Beta.BetaMessage;
      if (msg.stop_reason === "refusal") throw new Error("refusal");
      const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
      const parsed = AnalysisSchema.safeParse(extractJson(text));
      if (parsed.success) return parsed.data;
      console.warn("[claude] invalid JSON shape", parsed.error.issues.slice(0, 3));
    } catch (e) {
      console.warn("[claude] attempt failed", e);
    }
  }
  return null;
}
