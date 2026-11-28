import Link from "next/link";
import { redirect } from "next/navigation";
import { clearLogin } from "@/lib/auth";
import { env } from "@/lib/env";
import { t, type Lang } from "@/lib/i18n";
import { Logo } from "./Logo";
import { LangToggle } from "./LangToggle";
import { NavLinks } from "./NavLinks";
import { ProfileMenu } from "./ProfileMenu";

async function logout() {
  "use server";
  await clearLogin();
  redirect("/login");
}

export function TeacherShell({ lang, teacherName, teacherEmail, groupName, children }: { lang: Lang; teacherName?: string; teacherEmail?: string; groupName?: string; children: React.ReactNode }) {
  const d = t(lang);
  return (
    <div className="flex min-h-screen flex-col">
      <header className="no-print sticky top-0 z-30 border-b border-black/[0.05] bg-paper/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
          <Link href="/dashboard" className="flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-accent">
            <Logo size={34} />
            <span className="font-display text-xl font-extrabold tracking-tight text-ink">Plappi</span>
            {env.mock && <span className="rounded-full bg-sun/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-900">{d.demoMode}</span>}
          </Link>
          {teacherName && <NavLinks lang={lang} />}
          <div className="ml-auto flex items-center gap-3">
            {teacherName ? (
              <ProfileMenu name={teacherName} email={teacherEmail ?? ""} groupName={groupName} lang={lang} logout={logout} />
            ) : (
              <LangToggle lang={lang} />
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8">{children}</main>
      <footer className="no-print py-6 text-center text-xs text-slate-400">
        {d.disclaimer} · <Link href="/datenschutz" className="underline hover:text-slate-600">{d.privacy}</Link>
      </footer>
    </div>
  );
}
