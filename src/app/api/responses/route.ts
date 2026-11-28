import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AUDIO_DIR } from "@/lib/audio";
import { teacherOr401 } from "@/lib/apiAuth";
import { transcribeResponse } from "@/lib/transcribeResponse";

/** Upload one answer right away (multipart: sessionId, task, itemId, durationMs, noAnswer, audio?). */
export async function POST(req: Request) {
  const auth = await teacherOr401();
  if (auth.error) return auth.error;
  const form = await req.formData();
  const sessionId = String(form.get("sessionId"));
  const task = String(form.get("task")) === "STORY" ? "STORY" : "ECHO";
  const itemId = String(form.get("itemId"));
  const durationMs = Number(form.get("durationMs") || 0);
  const noAnswer = String(form.get("noAnswer")) === "true";
  const audio = form.get("audio");

  const session = await prisma.session.findFirst({ where: { id: sessionId, child: { group: { teacherId: auth.id! } } } });
  if (!session) return NextResponse.json({ error: "session not found" }, { status: 404 });

  // replace an earlier answer for the same item (e.g. after encouragement retry)
  await prisma.response.deleteMany({ where: { sessionId, itemId } });
  const resp = await prisma.response.create({ data: { sessionId, task, itemId, durationMs, noAnswer } });

  if (audio instanceof Blob && audio.size > 0 && !noAnswer) {
    const ext = String(form.get("ext") || "webm").replace(/[^a-z0-9]/g, "");
    await fs.mkdir(AUDIO_DIR, { recursive: true });
    const file = `${resp.id}.${ext}`;
    await fs.writeFile(path.join(AUDIO_DIR, file), Buffer.from(await audio.arrayBuffer()));
    await prisma.response.update({ where: { id: resp.id }, data: { audioPath: file } });
  }
  await transcribeResponse(resp.id);
  return NextResponse.json({ id: resp.id });
}
