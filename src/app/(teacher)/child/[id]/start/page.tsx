import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getLang, requireTeacher } from "@/lib/auth";
import { t } from "@/lib/i18n";
import { ageInMonths, formatAge } from "@/lib/text";

async function start(formData: FormData) {
  "use server";
  const teacher = await requireTeacher();
  const childId = String(formData.get("childId"));
  const child = await prisma.child.findFirst({ where: { id: childId, group: { teacherId: teacher.id } } });
  if (!child || !child.consentGiven) redirect(`/child/${childId}/start`);
  const session = await prisma.session.create({ data: { childId, ageMonths: ageInMonths(child.birthYear, child.birthMonth), lang: await getLang() } });
  redirect(`/play/${session.id}`);
}

export default async function StartSession({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const teacher = await requireTeacher();
  const lang = await getLang();
  const d = t(lang);
  const child = await prisma.child.findFirst({ where: { id, group: { teacherId: teacher.id } } });
  if (!child) notFound();
  const age = ageInMonths(child.birthYear, child.birthMonth);
  return (
    <div className="mx-auto max-w-lg">
      <Link href={`/child/${child.id}`} className="text-sm text-slate-500 hover:text-slate-900">← {d.back}</Link>
      <div className="card mt-4 p-8 text-center">
        <p className="text-sm font-medium uppercase tracking-wide text-slate-400">{d.confirmChild}</p>
        <div className="mx-auto mt-4 grid h-24 w-24 place-items-center rounded-full bg-accent-soft text-4xl font-bold text-accent">{child.firstName[0]}</div>
        <h1 className="mt-4 text-3xl font-bold text-slate-900">{child.firstName} {child.lastInitial}.</h1>
        <p className="mt-1 text-lg text-slate-500">{d.age}: {formatAge(age)} {d.years}</p>
        {child.consentGiven ? (
          <form action={start} className="mt-8">
            <input type="hidden" name="childId" value={child.id} />
            <button className="btn-primary w-full py-4 text-lg">📱 {d.giveTablet}</button>
          </form>
        ) : (
          <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 font-semibold text-red-800" role="alert">
            ⛔ {d.consentMissing}
          </div>
        )}
      </div>
    </div>
  );
}
