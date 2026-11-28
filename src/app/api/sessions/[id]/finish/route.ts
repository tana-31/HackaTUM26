import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { teacherOr401 } from "@/lib/apiAuth";
import { analyzeSession } from "@/lib/analyze";

const NOTES = ["fine", "shy", "tired", "distracted", "noisy_room"];

/** Save teacher notes / comment / exclusion, mark the session done and analyse it – one round trip. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await teacherOr401();
  if (auth.error) return auth.error;
  const { id } = await params;
  const { notes, excluded, comment } = await req.json();
  const s = await prisma.session.findFirst({ where: { id, child: { group: { teacherId: auth.id! } } } });
  if (!s) return NextResponse.json({ error: "not found" }, { status: 404 });
  await prisma.session.update({
    where: { id },
    data: {
      status: "done", finishedAt: s.finishedAt ?? new Date(), excluded: !!excluded,
      teacherNotes: JSON.stringify((notes ?? []).filter((n: string) => NOTES.includes(n))),
      comment: String(comment ?? "").trim().slice(0, 1000),
    },
  });
  const result = await analyzeSession(id);
  return NextResponse.json({ ok: true, childId: s.childId, lights: result.lights });
}
