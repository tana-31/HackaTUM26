import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { teacherOr401 } from "@/lib/apiAuth";
import { analyzeSession } from "@/lib/analyze";
import { cleanupOldAudio } from "@/lib/audio";

export async function POST(req: Request) {
  const auth = await teacherOr401();
  if (auth.error) return auth.error;
  const { sessionId } = await req.json();
  const s = await prisma.session.findFirst({ where: { id: sessionId, child: { group: { teacherId: auth.id! } } } });
  if (!s) return NextResponse.json({ error: "not found" }, { status: 404 });
  const result = await analyzeSession(sessionId);
  await cleanupOldAudio();
  return NextResponse.json({ ok: true, lights: result.lights });
}
