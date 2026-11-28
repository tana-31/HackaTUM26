import fs from "fs/promises";
import path from "path";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";

// Vercel: only /tmp is writable.
export const AUDIO_DIR = process.env.VERCEL ? "/tmp/plappi-audio" : path.join(process.cwd(), "storage", "audio");

async function remove(ids: { id: string; audioPath: string | null }[]) {
  for (const r of ids) {
    if (r.audioPath) await fs.rm(path.join(AUDIO_DIR, path.basename(r.audioPath)), { force: true }).catch(() => {});
  }
  if (ids.length) await prisma.response.updateMany({ where: { id: { in: ids.map((r) => r.id) } }, data: { audioPath: null } });
}

/** Delete audio older than AUDIO_RETENTION_DAYS. Transcripts and scores stay. */
export async function cleanupOldAudio() {
  const cutoff = new Date(Date.now() - env.retentionDays * 86400000);
  const old = await prisma.response.findMany({ where: { audioPath: { not: null }, createdAt: { lt: cutoff } }, select: { id: true, audioPath: true } });
  await remove(old);
}

/** Delete all audio for one child (teacher marked the report as reviewed). */
export async function deleteAudioForChild(childId: string) {
  const rows = await prisma.response.findMany({ where: { audioPath: { not: null }, session: { childId } }, select: { id: true, audioPath: true } });
  await remove(rows);
  return rows.length;
}
