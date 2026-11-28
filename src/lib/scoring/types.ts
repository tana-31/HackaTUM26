import { z } from "zod";
import type { EchoItemResult } from "./echo";

export const GRAMMAR_TYPES = [
  "verb_position",
  "verb_final",
  "agreement",
  "past_tense",
  "article_case",
  "plural",
  "missing_verb",
  "missing_subject",
  "past_tense_overgeneralization",
] as const;
export type GrammarType = (typeof GRAMMAR_TYPES)[number];

/** Shape the AI (or the offline mock) must return for story answers. */
export const AnalysisSchema = z.object({
  answers: z.array(
    z.object({
      itemId: z.string(),
      errors: z.array(z.object({ type: z.enum(GRAMMAR_TYPES), quote: z.string() })),
    })
  ),
  stories: z.array(
    z.object({
      storyId: z.enum(["S1", "S2"]),
      problem: z.boolean(),
      attempt: z.boolean(),
      outcome: z.boolean(),
      feeling: z.boolean(),
    })
  ),
});
export type Analysis = z.infer<typeof AnalysisSchema>;

export type Skill = "echo" | "sentenceLength" | "wordVariety" | "grammar" | "complexSentences" | "storyParts";
export const SKILLS: Skill[] = ["echo", "sentenceLength", "wordVariety", "grammar", "complexSentences", "storyParts"];

export type Light = "green" | "yellow" | "red" | "none";

export type ErrorTag = { itemId: string; type: GrammarType; quote: string };

export type Metrics = {
  echoScore: number;
  echoItems: EchoItemResult[];
  sentenceLength: number | null;
  wordVariety: number;
  complexSentences: number;
  noAnswerCount: number;
  storyAnswered: number;
  grammarErrorRate: number | null;
  grammarAnswersWithErrors: number;
  storyParts: number | null;
  storyPartsDetail: { storyId: string; problem: boolean; attempt: boolean; outcome: boolean; feeling: boolean }[];
  grammarMissing: boolean;
  ageMonths: number;
};

export type SkillLights = Record<Skill, Light>;
