import { prisma } from "@/lib/db";
import { getLang, requireTeacher } from "@/lib/auth";
import { GroupManager } from "@/components/GroupManager";

export default async function GroupPage() {
  const teacher = await requireTeacher();
  const groups = await prisma.group.findMany({ where: { teacherId: teacher.id }, include: { _count: { select: { children: true } } } });
  return <GroupManager groups={groups.map((g) => ({ id: g.id, name: g.name, count: g._count.children }))} lang={await getLang()} />;
}
