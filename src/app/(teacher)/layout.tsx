import { getLang, requireTeacher } from "@/lib/auth";
import { TeacherShell } from "@/components/TeacherShell";
import { displayName } from "@/lib/i18n";

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const teacher = await requireTeacher();
  const lang = await getLang();
  return <TeacherShell lang={lang} teacherName={displayName(teacher.name, lang)} teacherEmail={teacher.email} groupName={teacher.groups[0]?.name}>{children}</TeacherShell>;
}
