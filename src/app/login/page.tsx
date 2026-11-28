import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getLang, setLogin } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { t } from "@/lib/i18n";
import { Logo } from "@/components/Logo";
import { LangToggle } from "@/components/LangToggle";

async function login(formData: FormData) {
  "use server";
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const pw = String(formData.get("password") || "");
  const teacher = await prisma.teacher.findUnique({ where: { email } });
  if (!teacher || !verifyPassword(pw, teacher.passwordHash)) redirect("/login?error=1");
  await setLogin(teacher.id);
  redirect("/dashboard");
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const lang = await getLang();
  const d = t(lang);
  const { error } = await searchParams;
  return (
    <main className="min-h-screen grid place-items-center bg-gradient-to-br from-accent-soft via-white to-amber-50 p-6">
      <div className="absolute right-4 top-4"><LangToggle lang={lang} /></div>
      <form action={login} className="card w-full max-w-sm p-8">
        <div className="mb-6 flex items-center gap-3">
          <Logo size={48} />
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Plappi</h1>
            <p className="text-sm text-slate-500">{d.appTagline}</p>
          </div>
        </div>
        <label className="label" htmlFor="email">{d.email}</label>
        <input id="email" name="email" type="email" className="input mb-4" defaultValue="lehrerin@plappi.demo" required />
        <label className="label" htmlFor="password">{d.password}</label>
        <input id="password" name="password" type="password" className="input mb-4" defaultValue="plappi2026" required />
        {error && <p className="mb-3 text-sm text-red-700">{d.loginError}</p>}
        <button className="btn-primary w-full">{d.login}</button>
        <p className="mt-4 text-center text-xs text-slate-400">Demo: lehrerin@plappi.demo / plappi2026</p>
      </form>
    </main>
  );
}
