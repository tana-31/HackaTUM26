/*
 * ================================================================
 *  DEMO VALUES. Must be validated with speech therapists before
 *  real use. These thresholds are illustrative for the hackathon.
 * ================================================================
 */

export type Band = {
  label: string;
  minMonths: number;
  maxMonths: number;
  echo: { green: number; red: number }; // >= green, < red
  sentenceLength: { green: number; red: number };
  wordVariety: { green: number; red: number };
  grammar: { green: number; red: number }; // rate: <= green, > red
  complexSentences: { green: number }; // below green = yellow, never red
  storyParts: { green: number; red: number };
};

export const BANDS: Band[] = [
  {
    label: "4;0–4;5", minMonths: 48, maxMonths: 53,
    echo: { green: 10, red: 7 }, sentenceLength: { green: 4.0, red: 3.0 },
    wordVariety: { green: 25, red: 15 }, grammar: { green: 0.35, red: 0.6 },
    complexSentences: { green: 1 }, storyParts: { green: 2.0, red: 1.0 },
  },
  {
    label: "4;6–4;11", minMonths: 54, maxMonths: 59,
    echo: { green: 11, red: 8 }, sentenceLength: { green: 4.5, red: 3.5 },
    wordVariety: { green: 28, red: 17 }, grammar: { green: 0.3, red: 0.55 },
    complexSentences: { green: 1 }, storyParts: { green: 2.0, red: 1.0 },
  },
  {
    label: "5;0–5;5", minMonths: 60, maxMonths: 65,
    echo: { green: 12, red: 9 }, sentenceLength: { green: 5.0, red: 4.0 },
    wordVariety: { green: 32, red: 20 }, grammar: { green: 0.25, red: 0.5 },
    complexSentences: { green: 2 }, storyParts: { green: 2.5, red: 1.5 },
  },
  {
    label: "5;6–6;11", minMonths: 66, maxMonths: 83,
    echo: { green: 13, red: 10 }, sentenceLength: { green: 5.5, red: 4.0 },
    wordVariety: { green: 35, red: 22 }, grammar: { green: 0.2, red: 0.45 },
    complexSentences: { green: 2 }, storyParts: { green: 3.0, red: 1.5 },
  },
];

/** Children under 4 use the youngest band (but can never be red). Older than 6;11 use the oldest. */
export function bandFor(ageMonths: number): Band {
  if (ageMonths < BANDS[0].minMonths) return BANDS[0];
  return BANDS.find((b) => ageMonths >= b.minMonths && ageMonths <= b.maxMonths) ?? BANDS[BANDS.length - 1];
}

export const ECHO_MAX = 16;
