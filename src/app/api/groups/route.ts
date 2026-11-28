import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { teacherOr401 } from "@/lib/apiAuth";

export async function POST(req: Request) {
  const auth = await teacherOr401();
  if (auth.error) return auth.error;
  const { name } = await req.json();
  if (!String(name ?? "").trim()) return NextResponse.json({ error: "name required" }, { status: 400 });
  const g = await prisma.group.create({ data: { name: String(name).trim(), teacherId: auth.id! } });
  return NextResponse.json({ id: g.id });
}
