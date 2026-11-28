// Offline stand-ins for the AI calls (MOCK_AI=true). The UI looks identical.
import type { StoryPart } from "@/content/de";
import { content } from "@/content";
import { SEED_CHILDREN, STORY_ORDER, type A } from "@/content/seedData";
import { normTokens, normWord } from "@/lib/text";
import type { Analysis } from "@/lib/scoring/types";

const key = (s: string) => normTokens(s).join(" ");

// Prepared "Claude-style" tags for the German seed transcripts, looked up by transcript text.
const PREPARED = new Map<string, A>();
SEED_CHILDREN.forEach((c) => c.sessions.forEach((s) => s.story.forEach((a) => PREPARED.set(key(a.t), a))));

/**
 * English demo profiles: the seed children's language profile, simulated for English sessions.
 * strong = drops articles/auxiliaries and sub-clauses, mild = drops sub-clauses only.
 */
const EN_PROFILE: Record<string, "strong" | "mild"> = { Jonas: "strong", Amira: "strong", Emir: "mild", Sofia: "mild" };

function degradeEn(text: string, level: "strong" | "mild"): string {
  const c = content("en");
  let out = text;
  // cut the sub-clause ("because …", "that …") – the hardest part for children with weak grammar
  out = out.replace(/\s*,?\s*\b(because|that)\b[^.]*\./i, ".");
  if (level === "strong") {
    out = out.split(/(?<=\.)\s+/)[0]; // only the first sentence
    out = out.split(/\s+/).filter((w) => !c.echoWords.articles.has(normWord(w)) && !c.echoWords.aux.has(normWord(w))).join(" ");
  }
  return out.trim();
}

/** Prepared transcript: what the demo child "said" for an item. */
export function mockTranscript(firstName: string, itemId: string, lang: string = "de"): string {
  const c = content(lang);
  if (c.lang === "de") {
    const child = SEED_CHILDREN.find((x) => x.firstName === firstName);
    if (child) {
      const ei = c.ECHO_ITEMS.findIndex((e) => e.id === itemId);
      if (ei >= 0) return child.sessions[0].echo[ei];
      const si = STORY_ORDER.indexOf(itemId);
      if (si >= 0) return child.sessions[0].story[si].t;
    }
  }
  const correct = itemId === c.PRACTICE_SENTENCE.id ? c.PRACTICE_SENTENCE.text : c.ECHO_ITEMS.find((e) => e.id === itemId)?.text ?? c.GENERIC_ANSWERS[itemId] ?? "";
  const profile = c.lang === "en" ? EN_PROFILE[firstName] : undefined;
  return profile && itemId !== c.PRACTICE_SENTENCE.id ? degradeEn(correct, profile) : correct;
}

// nouns that need an article in the English stories – a bare noun is tagged as an article error
const EN_NOUNS = ["balloon", "tree", "man", "ladder", "dog", "bone", "chair", "table", "wind"];
const EN_DETERMINERS = new Set(["the", "a", "an", "her", "his", "my", "big", "little", "red"]);

/** Prepared tags when known; otherwise keyword heuristics for story parts (and English article errors). */
export function mockAnalysis(answers: { itemId: string; text: string }[], lang: string = "de"): Analysis {
  const c = content(lang);
  const out: Analysis = { answers: [], stories: [] };
  const parts: Record<string, Set<StoryPart>> = { S1: new Set(), S2: new Set() };
  for (const a of answers) {
    const prep = c.lang === "de" ? PREPARED.get(key(a.text)) : undefined;
    const sid = a.itemId.slice(0, 2);
    if (prep) {
      out.answers.push({ itemId: a.itemId, errors: (prep.e ?? []).map(([type, quote]) => ({ type, quote })) });
      (prep.p ?? []).forEach((p) => parts[sid]?.add(p));
      continue;
    }
    const errors: Analysis["answers"][number]["errors"] = [];
    if (c.lang === "en") {
      const words = a.text.split(/\s+/);
      words.forEach((w, i) => {
        const n = normWord(w);
        if (EN_NOUNS.includes(n) && !EN_DETERMINERS.has(normWord(words[i - 1] ?? ""))) {
          errors.push({ type: "article_case", quote: [words[i - 1], w].filter(Boolean).join(" ").replace(/[.,!?]/g, "") });
        }
      });
    }
    out.answers.push({ itemId: a.itemId, errors: errors.slice(0, 2) });
    const story = c.STORIES.find((s) => s.id === sid);
    const lower = a.text.toLowerCase();
    if (story) (Object.keys(story.partHints) as StoryPart[]).forEach((p) => {
      if (story.partHints[p].some((h) => lower.includes(h))) parts[sid].add(p);
    });
  }
  for (const sid of ["S1", "S2"] as const) {
    const p = parts[sid];
    out.stories.push({ storyId: sid, problem: p.has("problem"), attempt: p.has("attempt"), outcome: p.has("outcome"), feeling: p.has("feeling") });
  }
  return out;
}
