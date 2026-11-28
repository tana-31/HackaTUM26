import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getLang, requireTeacher } from "@/lib/auth";
import { content } from "@/content";
import { FinishForm } from "@/components/FinishForm";

export default async function FinishPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const teacher = await requireTeacher();
  const s = await prisma.session.findFirst({
    where: { id, child: { group: { teacherId: teacher.id } } },
    include: { child: true, responses: { select: { itemId: true, noAnswer: true, createdAt: true }, orderBy: { createdAt: "asc" } } },
  });
  if (!s) notFound();
  const c = content(s.lang);
  const scored = s.responses.filter((r) => r.itemId !== c.PRACTICE_SENTENCE.id);
  const total = c.ECHO_ITEMS.length + c.STORIES.length * 3;
  const last = s.responses[s.responses.length - 1]?.createdAt ?? new Date();
  const durationMin = Math.max(1, Math.round((last.getTime() - s.startedAt.getTime()) / 60000));
  const doneBefore = await prisma.session.count({ where: { childId: s.childId, status: "done", excluded: false } });
  return (
    <FinishForm
      sessionId={s.id}
      childId={s.childId}
      firstName={s.child.firstName}
      lastInitial={s.child.lastInitial}
      answered={scored.filter((r) => !r.noAnswer).length}
      noAnswer={scored.filter((r) => r.noAnswer).length}
      total={total}
      durationMin={durationMin}
      sessionNumber={doneBefore + 1}
      alreadyDone={s.status === "done"}
      initial={{ notes: JSON.parse(s.teacherNotes), comment: s.comment, excluded: s.excluded }}
      lang={await getLang()}
    />
  );
}
