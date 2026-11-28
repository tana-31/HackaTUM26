import fs from "fs/promises";
import path from "path";
import { prisma } from "@/lib/db";
import { useMockTranscribe } from "@/lib/env";
import { AUDIO_DIR } from "@/lib/audio";
import { mockTranscript } from "@/lib/ai/mock";
import { transcribeAudio } from "@/lib/ai/transcribe";

/** Transcribe one response (mock or OpenAI). On failure transcriptRaw stays null => "Transkript fehlt". */
export async function transcribeResponse(responseId: string) {
  const r = await prisma.response.findUniqueOrThrow({ where: { id: responseId }, include: { session: { include: { child: true } } } });
  if (r.noAnswer) return null;
  let text: string | null = null;
  try {
    if (useMockTranscribe()) {
      text = mockTranscript(r.session.child.firstName, r.itemId, r.session.lang);
    } else if (r.audioPath) {
      const buf = await fs.readFile(path.join(AUDIO_DIR, path.basename(r.audioPath)));
      text = await transcribeAudio(new Blob([buf]), path.basename(r.audioPath), r.session.lang);
    }
  } catch (e) {
    console.warn("[transcribe] failed", e);
    text = null;
  }
  await prisma.response.update({ where: { id: responseId }, data: { transcriptRaw: text } });
  return text;
}
