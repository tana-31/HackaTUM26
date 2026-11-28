import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { teacherOr401 } from "@/lib/apiAuth";
import { analyzeSession } from "@/lib/analyze";

/** Teacher corrects a transcript, then the session is re-analysed. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await teacherOr401();
  if (auth.error) return auth.error;
  const { id } = await params;
  const { text } = await req.json();
  const r = await prisma.response.findFirst({ where: { id, session: { child: { group: { teacherId: auth.id! } } } } });
  if (!r) return NextResponse.json({ error: "not found" }, { status: 404 });
  const clean = String(text ?? "").trim();
  await prisma.response.update({ where: { id }, data: { transcriptCorrected: clean, noAnswer: clean.length === 0 } });
  await analyzeSession(r.sessionId);
  return NextResponse.json({ ok: true });
}
