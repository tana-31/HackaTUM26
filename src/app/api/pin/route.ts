import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { teacherOr401 } from "@/lib/apiAuth";

export async function POST(req: Request) {
  const auth = await teacherOr401();
  if (auth.error) return auth.error;
  const { pin } = await req.json();
  const teacher = await prisma.teacher.findUnique({ where: { id: auth.id! } });
  const ok = String(pin) === (teacher?.pin || env.teacherPin);
  return NextResponse.json({ ok }, { status: ok ? 200 : 403 });
}
