import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { teacherOr401 } from "@/lib/apiAuth";
import { ChildInput } from "@/lib/childInput";


export async function POST(req: Request) {
  const auth = await teacherOr401();
  if (auth.error) return auth.error;
  const body = await req.json();
  const group = await prisma.group.findFirst({ where: { id: body.groupId, teacherId: auth.id! } });
  if (!group) return NextResponse.json({ error: "group not found" }, { status: 404 });
  const parsed = ChildInput.safeParse(body.child);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const c = parsed.data;
  const child = await prisma.child.create({ data: { ...c, groupId: group.id, consentDate: c.consentGiven ? new Date() : null } });
  return NextResponse.json({ id: child.id });
}
