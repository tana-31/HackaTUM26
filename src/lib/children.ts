import { prisma } from "@/lib/db";
import { ageInMonths } from "@/lib/text";
import { isBilingual, overallLight, type Overall } from "@/lib/scoring/metrics";
import type { ErrorTag, Metrics, SkillLights } from "@/lib/scoring/types";

export type SessionView = {
  id: string;
  startedAt: Date;
  finishedAt: Date | null;
  ageMonths: number;
  status: string;
  excluded: boolean;
  lang: string;
  comment: string;
  teacherNotes: string[];
  metrics: Metrics | null;
  lights: SkillLights | null;
  errorTags: ErrorTag[];
};

export async function loadChild(childId: string, teacherId: string) {
  const child = await prisma.child.findFirst({
    where: { id: childId, group: { teacherId } },
    include: {
      group: true,
      sessions: { orderBy: { startedAt: "asc" }, include: { result: true, responses: { orderBy: { createdAt: "asc" } } } },
    },
  });
  if (!child) return null;
  const sessions: (SessionView & { responses: (typeof child.sessions)[number]["responses"] })[] = child.sessions.map((s) => ({
    id: s.id, startedAt: s.startedAt, finishedAt: s.finishedAt, ageMonths: s.ageMonths, status: s.status, excluded: s.excluded, lang: s.lang, comment: s.comment,
    teacherNotes: JSON.parse(s.teacherNotes),
    metrics: s.result ? JSON.parse(s.result.metrics) : null,
    lights: s.result ? JSON.parse(s.result.skillLights) : null,
    errorTags: s.result ? JSON.parse(s.result.errorTags) : [],
    responses: s.responses,
  }));
  const valid = sessions.filter((s) => s.status === "done" && !s.excluded && s.lights) as ((typeof sessions)[number] & { lights: SkillLights; metrics: Metrics })[];
  const ageNow = ageInMonths(child.birthYear, child.birthMonth);
  const bilingual = isBilingual(child.homeLanguages);
  const overall: Overall = overallLight(valid, { bilingual, currentAgeMonths: ageNow });
  return { child, sessions, valid, overall, ageNow, bilingual };
}

export type LatestResult = {
  sessionId: string;
  date: Date;
  excluded: boolean;
  lights: SkillLights;
  echoScore: number;
  storyAnswered: number;
  wordVariety: number;
  sentenceLength: number | null;
  noAnswerCount: number;
};

export type KidOverview = Awaited<ReturnType<typeof loadGroupOverview>>[number];

const DAY = 86400000;

export async function loadGroupOverview(teacherId: string) {
  const children = await prisma.child.findMany({
    where: { group: { teacherId } },
    orderBy: { firstName: "asc" },
    include: {
      group: true,
      sessions: {
        orderBy: { startedAt: "asc" },
        include: { result: { select: { skillLights: true, metrics: true } }, _count: { select: { responses: true } } },
      },
    },
  });
  return children.map((c) => {
    const valid = c.sessions.filter((s) => s.status === "done" && !s.excluded && s.result).map((s) => ({ lights: JSON.parse(s.result!.skillLights) as SkillLights }));
    const ageNow = ageInMonths(c.birthYear, c.birthMonth);
    const overall = overallLight(valid, { bilingual: isBilingual(c.homeLanguages), currentAgeMonths: ageNow });
    const done = c.sessions.filter((s) => s.status === "done");
    const last = done.length ? done[done.length - 1].startedAt : null;
    const daysSince = last ? (Date.now() - last.getTime()) / DAY : Infinity;

    const withResult = done.filter((s) => s.result);
    const ls = withResult[withResult.length - 1];
    let latest: LatestResult | null = null;
    if (ls?.result) {
      const m = JSON.parse(ls.result.metrics) as Metrics;
      latest = {
        sessionId: ls.id, date: ls.startedAt, excluded: ls.excluded, lights: JSON.parse(ls.result.skillLights),
        echoScore: m.echoScore, storyAnswered: m.storyAnswered, wordVariety: m.wordVariety, sentenceLength: m.sentenceLength, noAnswerCount: m.noAnswerCount,
      };
    }
    // a game that recorded answers but was never finished by the teacher (tablet closed, tab reloaded …)
    const open = [...c.sessions].reverse().find((s) => s.status === "in_progress" && s._count.responses > 0 && Date.now() - s.startedAt.getTime() < 14 * DAY);
    const unfinished = open && (!last || open.startedAt > last) ? { sessionId: open.id, startedAt: open.startedAt, answers: open._count.responses } : null;

    return {
      id: c.id, firstName: c.firstName, lastInitial: c.lastInitial, ageNow, groupName: c.group.name,
      homeLanguages: c.homeLanguages,
      consentGiven: c.consentGiven, overall, lastSession: last,
      sessionsDone: done.length,
      latest,
      unfinished,
      isNew: !!latest && Date.now() - latest.date.getTime() < 2 * DAY,
      needsSession: overall.light === "collecting" || daysSince > 14,
      bilingual: isBilingual(c.homeLanguages),
    };
  });
}
