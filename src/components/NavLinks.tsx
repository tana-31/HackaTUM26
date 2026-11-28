"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { t, type Lang } from "@/lib/i18n";

/** Primary navigation with a clear active state. */
export function NavLinks({ lang }: { lang: Lang }) {
  const d = t(lang);
  const path = usePathname();
  const items = [
    { href: "/dashboard", label: d.dashboard, active: path === "/dashboard" || path.startsWith("/child") || path.startsWith("/session") },
    { href: "/group", label: d.group, active: path.startsWith("/group") },
  ];
  return (
    <nav className="hidden h-full items-center gap-1 sm:flex" aria-label="Main">
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={i.active ? "page" : undefined}
          className={`relative flex h-full items-center px-3 text-sm font-semibold transition ${i.active ? "text-ink" : "text-slate-500 hover:text-ink"}`}>
          {i.label}
          {i.active && <span className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-accent" />}
        </Link>
      ))}
    </nav>
  );
}
