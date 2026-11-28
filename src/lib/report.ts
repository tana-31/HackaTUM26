// Helpers for the printable documents (templates filled with real values – no AI free text).
import { content } from "@/content";
import type { SessionView } from "@/lib/children";
import { transcriptOf } from "@/lib/scoring/metrics";

type Resp = { itemId: string; task: string; transcriptRaw: string | null; transcriptCorrected: string | null; noAnswer: boolean };

/** Pick up to n example utterances showing errors (story errors first, then echo). */
export function exampleUtterances(sessions: (SessionView & { responses: Resp[] })[], n = 3) {
  const out: { said: string; target?: string; tags: string[] }[] = [];
  for (const s of [...sessions].reverse()) {
    for (const r of s.responses) {
      if (out.length >= n) break;
      const tags = s.errorTags.filter((t) => t.itemId === r.itemId && t.type !== "past_tense_overgeneralization");
      if (r.task === "STORY" && tags.length && !out.some((o) => o.said === transcriptOf(r))) out.push({ said: transcriptOf(r), tags: tags.map((t) => t.type) });
    }
  }
  for (const s of [...sessions].reverse()) {
    for (const e of s.metrics?.echoItems ?? []) {
      if (out.length >= n) break;
      const r = s.responses.find((x) => x.itemId === e.itemId);
      if (r && e.points === 0 && !e.noAnswer && !out.some((o) => o.said === transcriptOf(r))) {
        out.push({ said: transcriptOf(r), target: content(s.lang).ECHO_ITEMS.find((x) => x.id === e.itemId)?.text, tags: [...new Set(e.tags.map((t) => t.kind))] });
      }
    }
  }
  return out.slice(0, n);
}
