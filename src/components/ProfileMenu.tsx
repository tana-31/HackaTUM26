"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDemoActions } from "./DemoActions";
import { t, type Lang } from "@/lib/i18n";

type Props = { name: string; email: string; groupName?: string; lang: Lang; logout: () => Promise<void> };

const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export function ProfileAvatar({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <span className="relative grid shrink-0 place-items-center rounded-full font-display font-extrabold text-white"
      style={{ width: size, height: size, fontSize: size * 0.38, background: "conic-gradient(from 210deg, #1fae6a, #0b7a55, #6d4aff, #ff5a5f, #ffd23f, #1fae6a)" }} aria-hidden>
      <span className="absolute inset-[2px] grid place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-700">{initials(name)}</span>
    </span>
  );
}

export function ProfileMenu({ name, email, groupName, lang, logout }: Props) {
  const d = t(lang);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const demo = useDemoActions(lang);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  const setLang = (l: Lang) => {
    document.cookie = `lang=${l};path=/;max-age=31536000`;
    router.refresh();
  };

  return (
    <div ref={box} className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open} aria-label={d.profile}
        className={`flex items-center gap-2 rounded-full p-0.5 pr-0.5 transition hover:ring-4 hover:ring-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${open ? "ring-4 ring-accent/15" : ""}`}>
        <ProfileAvatar name={name} size={38} />
      </button>

      {open && (
        <div role="menu" className="anim-rise absolute right-0 top-12 z-40 w-80 overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-[0_24px_60px_-20px_rgba(29,42,36,0.35)]" style={{ animationDuration: ".18s" }}>
          <div className="flex items-center gap-3 bg-gradient-to-br from-accent-soft to-white p-4">
            <ProfileAvatar name={name} size={48} />
            <div className="min-w-0">
              <div className="truncate font-display text-lg font-bold text-ink">{name}</div>
              <div className="truncate text-sm text-slate-500">{email}</div>
              {groupName && <div className="mt-0.5 truncate text-xs font-semibold text-accent">{groupName}</div>}
            </div>
          </div>

          <div className="p-2">
            <div className="flex items-center justify-between rounded-2xl px-3 py-2.5">
              <span className="flex items-center gap-3 text-sm font-medium text-slate-700"><Icon>🌐</Icon>{d.language}</span>
              <div className="flex rounded-xl bg-slate-100 p-0.5 text-xs font-bold">
                {(["en", "de"] as const).map((l) => (
                  <button key={l} onClick={() => setLang(l)} className={`rounded-lg px-2.5 py-1.5 uppercase transition ${lang === l ? "bg-white text-ink shadow-sm" : "text-slate-500"}`}>{l === "en" ? "English" : "Deutsch"}</button>
                ))}
              </div>
            </div>

            <Divider label={d.demoTools} />
            <MenuItem icon="🌱" title={d.startFresh} sub={d.startFreshSub} onClick={() => { setOpen(false); demo.ask("fresh"); }} />
            <MenuItem icon="🎲" title={d.loadDemo} sub={d.loadDemoSub} onClick={() => { setOpen(false); demo.ask("demo"); }} />

            <Divider />
            <Link href="/group" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:hidden"><Icon>👥</Icon>{d.group}</Link>
            <Link href="/datenschutz" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"><Icon>🛡️</Icon>{d.privacy}</Link>
            <form action={logout}>
              <button className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm font-semibold text-rose-700 hover:bg-rose-50"><Icon>↪</Icon>{d.logout}</button>
            </form>
          </div>
        </div>
      )}

      {demo.ui}
    </div>
  );
}

function Icon({ children }: { children: React.ReactNode }) {
  return <span className="grid h-8 w-8 place-items-center rounded-xl bg-slate-50 text-base" aria-hidden>{children}</span>;
}
function Divider({ label }: { label?: string }) {
  return label ? <p className="eyebrow mt-2 px-3 pb-1 pt-2">{label}</p> : <div className="mx-3 my-1.5 h-px bg-slate-100" />;
}
function MenuItem({ icon, title, sub, onClick }: { icon: string; title: string; sub: string; onClick: () => void }) {
  return (
    <button role="menuitem" onClick={onClick} className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-slate-50">
      <Icon>{icon}</Icon>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-slate-800">{title}</span>
        <span className="block text-xs text-slate-500">{sub}</span>
      </span>
    </button>
  );
}
