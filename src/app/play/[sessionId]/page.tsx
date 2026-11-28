import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireTeacher } from "@/lib/auth";
import { ChildGame } from "@/components/child/ChildGame";

export const metadata = { title: "Plappi" };

export default async function PlayPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  const teacher = await requireTeacher();
  const s = await prisma.session.findFirst({ where: { id: sessionId, child: { group: { teacherId: teacher.id } } }, include: { child: true } });
  if (!s) notFound();
  if (!s.child.consentGiven) redirect(`/child/${s.childId}/start`);
  if (s.status === "done") redirect(`/child/${s.childId}`);
  const stickersBefore = await prisma.session.count({ where: { childId: s.childId, status: "done" } });
  return <ChildGame sessionId={s.id} firstName={s.child.firstName} stickersBefore={stickersBefore} lang={s.lang === "de" ? "de" : "en"} />;
}
