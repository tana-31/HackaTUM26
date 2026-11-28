"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { t, type Lang } from "@/lib/i18n";
import { useDemoActions } from "./DemoActions";

/** Page header actions for the overview: refresh, start fresh, demo data, add child. */
export function DashboardToolbar({ lang }: { lang: Lang }) {
  const d = t(lang);
  const router = useRouter();
  const demo = useDemoActions(lang);
  const [pending, start] = useTransition();
  const [at, setAt] = useState<Date | null>(null);

  const refresh = () => start(() => { router.refresh(); setAt(new Date()); });

  // coming back to the tab (e.g. after a session on the tablet) refreshes automatically
  useEffect(() => {
    const onVis = () => { if (document.visibilityState === "visible") refresh(); };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  });

  const time = at?.toLocaleTimeString(lang === "de" ? "de-DE" : "en-GB", { hour: "2-digit", minute: "2-digit" });
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button onClick={refresh} disabled={pending} className="btn-ghost !px-3 text-sm" title={d.refresh}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={pending ? "animate-spin" : ""} aria-hidden>
          <path d="M20 12a8 8 0 1 1-2.34-5.66" /><path d="M20 4v5h-5" />
        </svg>
        <span>{pending ? "…" : time ? `${d.refreshed} ${time}` : d.refresh}</span>
      </button>
      <button onClick={() => demo.ask("fresh")} className="btn-ghost !px-3 text-sm">🌱 <span>{d.startFresh}</span></button>
      <button onClick={() => demo.ask("demo")} className="btn-ghost !px-3 text-sm">🎲 <span className="hidden md:inline">{d.loadDemo}</span></button>
      <Link href="/group" className="btn-primary !px-4 text-sm">＋ {d.addChild}</Link>
      {demo.ui}
    </div>
  );
}
