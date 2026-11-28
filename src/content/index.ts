// Child-facing content + language rules, picked per session language.
import * as de from "./de";
import * as en from "./en";

export type ContentLang = "de" | "en";
export const asContentLang = (v: string | null | undefined): ContentLang => (v === "de" ? "de" : "en");

export type Content = {
  lang: ContentLang;
  PRACTICE_SENTENCE: de.EchoItem;
  ECHO_ITEMS: de.EchoItem[];
  STORIES: de.Story[];
  LINES: typeof de.LINES;
  GENERIC_ANSWERS: Record<string, string>;
  /** words that mark a complex (subordinate) sentence */
  complexWords: Set<string>;
  /** echo error classification (normalised words, see normWord) */
  echoWords: { aux: Set<string>; articles: Set<string>; conj: Set<string>; verbs: Set<string> };
  /** BCP-47 tag for speech synthesis / transcription */
  speechLang: string;
};

const DE: Content = {
  lang: "de",
  PRACTICE_SENTENCE: de.PRACTICE_SENTENCE, ECHO_ITEMS: de.ECHO_ITEMS, STORIES: de.STORIES, LINES: de.LINES, GENERIC_ANSWERS: de.GENERIC_ANSWERS,
  complexWords: new Set(["weil", "dass", "wenn", "als", "damit", "obwohl", "ob"]),
  echoWords: {
    aux: new Set(["hat", "ist", "bin", "sind", "haben", "habe", "hast", "war"]),
    articles: new Set(["der", "die", "das", "den", "dem", "des", "ein", "eine", "einen", "einem", "einer", "eines"]),
    conj: new Set(["weil", "dass", "wenn"]),
    verbs: new Set(["schlaeft", "laeuft", "kauft", "gefunden", "geklettert", "lacht", "glaube", "regnet", "nehmen", "ist", "hat"]),
  },
  speechLang: "de-DE",
};

const EN: Content = {
  lang: "en",
  PRACTICE_SENTENCE: en.PRACTICE_SENTENCE, ECHO_ITEMS: en.ECHO_ITEMS, STORIES: en.STORIES, LINES: en.LINES, GENERIC_ANSWERS: en.GENERIC_ANSWERS,
  complexWords: new Set(["because", "that", "when", "if", "while", "although", "so", "until", "who", "which"]),
  echoWords: {
    aux: new Set(["is", "are", "was", "were", "has", "have", "had", "am", "do", "does", "did"]),
    articles: new Set(["the", "a", "an"]),
    conj: new Set(["because", "that", "when"]),
    verbs: new Set(["sleeping", "runs", "buying", "found", "climbing", "laughing", "think", "rains", "take", "is", "has", "was"]),
  },
  speechLang: "en-GB",
};

export const content = (lang: ContentLang | string | null | undefined): Content => (asContentLang(lang) === "de" ? DE : EN);
