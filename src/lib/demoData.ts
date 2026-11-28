// Demo data for a teacher: "start fresh" (no sessions) or "load demo" (6 children, 3 sessions each).
// Used by prisma/seed.ts and the profile menu in the app.
import fs from "fs/promises";
import path from "path";
import { prisma } from "@/lib/db";
import { AUDIO_DIR } from "@/lib/audio";
import { analyzeSession } from "@/lib/analyze";
import { mockTranscript } from "@/lib/ai/mock";
import { content, type ContentLang } from "@/content";
import { SEED_CHILDREN, STORY_ORDER } from "@/content/seedData";

async function deleteAudioFiles(paths: (string | null)[]) {
  for (const p of paths) if (p) await fs.rm(path.join(AUDIO_DIR, path.basename(p)), { force: true }).catch(() => {});
}

/** Remove every session (answers, audio, results) of this teacher's children. Children stay. */
export async function clearSessions(teacherId: string) {
  const audio = await prisma.response.findMany({ where: { audioPath: { not: null }, session: { child: { group: { teacherId } } } }, select: { audioPath: true } });
  await deleteAudioFiles(audio.map((a) => a.audioPath));
  const { count } = await prisma.session.deleteMany({ where: { child: { group: { teacherId } } } }); // responses + results cascade
  return count;
}

/** Replace this teacher's groups with the demo group (6 children, 3 sessions each) in the given language. */
export async function loadDemo(teacherId: string, lang: ContentLang) {
  await clearSessions(teacherId);
  await prisma.child.deleteMany({ where: { group: { teacherId } } });
  await prisma.group.deleteMany({ where: { teacherId } });

  const c = content(lang);
  const group = await prisma.group.create({ data: { name: lang === "de" ? "Sonnengruppe" : "Sunshine Group", teacherId } });
  const now = new Date();
  const daysAgo = [30, 18, 5];

  for (const sc of SEED_CHILDREN) {
    const birth = new Date(now.getFullYear(), now.getMonth() - sc.ageMonths, 1);
    const child = await prisma.child.create({
      data: {
        groupId: group.id, firstName: sc.firstName, lastInitial: sc.lastInitial,
        birthMonth: birth.getMonth() + 1, birthYear: birth.getFullYear(),
        // the majority language follows the demo language (tr,de → tr,en)
        homeLanguages: lang === "de" ? sc.homeLanguages : sc.homeLanguages.replace(/\bde\b/g, "en"),
        germanSinceYear: sc.germanSinceYear ?? null,
        consentGiven: true, consentDate: new Date(now.getTime() - 60 * 86400000),
      },
    });
    for (let i = 0; i < sc.sessions.length; i++) {
      const s = sc.sessions[i];
      const started = new Date(now.getTime() - daysAgo[i] * 86400000);
      const ageMonths = (started.getFullYear() - birth.getFullYear()) * 12 + (started.getMonth() - birth.getMonth());
      const session = await prisma.session.create({
        data: {
          childId: child.id, startedAt: started, finishedAt: new Date(started.getTime() + 7 * 60000),
          ageMonths, status: "done", lang, teacherNotes: JSON.stringify(s.notes ?? []),
        },
      });
      // German: hand-written seed transcripts. English: generated from the child's language profile.
      const echo = lang === "de" ? s.echo : c.ECHO_ITEMS.map((e, k) => vary(mockTranscript(sc.firstName, e.id, "en"), i, k));
      const story = lang === "de" ? s.story.map((a) => a.t) : STORY_ORDER.map((id) => mockTranscript(sc.firstName, id, "en"));
      let t = started.getTime();
      const resp = (task: string, itemId: string, text: string) =>
        prisma.response.create({
          data: { sessionId: session.id, task, itemId, transcriptRaw: text || null, noAnswer: !text, durationMs: 2500 + text.length * 60, createdAt: new Date((t += 20000)) },
        });
      for (let k = 0; k < c.ECHO_ITEMS.length; k++) await resp("ECHO", c.ECHO_ITEMS[k].id, echo[k]);
      for (let k = 0; k < STORY_ORDER.length; k++) await resp("STORY", STORY_ORDER[k], story[k]);
      await analyzeSession(session.id);
    }
  }
  return group.id;
}

/** Small, deterministic session-to-session variation so trends don't look flat: drop one word now and then. */
function vary(text: string, session: number, item: number) {
  if ((session * 3 + item) % 7 !== 0) return text;
  const words = text.split(" ");
  if (words.length < 4) return text;
  words.splice(words.length - 2, 1);
  return words.join(" ");
}
