import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { teacherOr401 } from "@/lib/apiAuth";
import { ChildInput } from "@/lib/childInput";

export async function POST(req: Request) {
  const auth = await teacherOr401();
  if (auth.error) return auth.error;
  const { groupId, rows } = await req.json();
  const group = await prisma.group.findFirst({ where: { id: groupId, teacherId: auth.id! } });
  if (!group) return NextResponse.json({ error: "group not found" }, { status: 404 });
  const valid = (rows as unknown[]).map((r) => ChildInput.safeParse(r)).filter((p) => p.success).map((p) => p.data!);
  await prisma.child.createMany({ data: valid.map((c) => ({ ...c, groupId: group.id, consentDate: c.consentGiven ? new Date() : null })) });
  return NextResponse.json({ imported: valid.length });
}
