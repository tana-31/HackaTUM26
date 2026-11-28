import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { teacherOr401 } from "@/lib/apiAuth";
import { deleteAudioForChild } from "@/lib/audio";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await teacherOr401();
  if (auth.error) return auth.error;
  const { id } = await params;
  const child = await prisma.child.findFirst({ where: { id, group: { teacherId: auth.id! } } });
  if (!child) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ deleted: await deleteAudioForChild(id) });
}
