import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { teacherOr401 } from "@/lib/apiAuth";
import { transcribeResponse } from "@/lib/transcribeResponse";

/** Re-run transcription for an existing response: { responseId }. */
export async function POST(req: Request) {
  const auth = await teacherOr401();
  if (auth.error) return auth.error;
  const { responseId } = await req.json();
  const r = await prisma.response.findFirst({ where: { id: responseId, session: { child: { group: { teacherId: auth.id! } } } } });
  if (!r) return NextResponse.json({ error: "not found" }, { status: 404 });
  const text = await transcribeResponse(r.id);
  return NextResponse.json({ text, missing: text === null });
}
