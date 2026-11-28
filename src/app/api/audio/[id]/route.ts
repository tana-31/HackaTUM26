import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AUDIO_DIR } from "@/lib/audio";
import { teacherOr401 } from "@/lib/apiAuth";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await teacherOr401();
  if (auth.error) return auth.error;
  const { id } = await params;
  const r = await prisma.response.findFirst({ where: { id, session: { child: { group: { teacherId: auth.id! } } } } });
  if (!r?.audioPath) return NextResponse.json({ error: "not found" }, { status: 404 });
  const buf = await fs.readFile(path.join(AUDIO_DIR, path.basename(r.audioPath)));
  const type = r.audioPath.endsWith(".mp4") || r.audioPath.endsWith(".m4a") ? "audio/mp4" : r.audioPath.endsWith(".ogg") ? "audio/ogg" : "audio/webm";
  return new NextResponse(buf, { headers: { "Content-Type": type, "Cache-Control": "no-store" } });
}
