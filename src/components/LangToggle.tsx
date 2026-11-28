"use client";
import { useRouter } from "next/navigation";

export function LangToggle({ lang }: { lang: "de" | "en" }) {
  const router = useRouter();
  const set = (l: string) => {
    document.cookie = `lang=${l};path=/;max-age=31536000`;
    router.refresh();
  };
  return (
    <div className="flex rounded-lg border border-slate-200 p-0.5 text-xs font-semibold">
      {(["en", "de"] as const).map((l) => (
        <button key={l} onClick={() => set(l)} className={`rounded-md px-2 py-1 uppercase ${lang === l ? "bg-accent text-white" : "text-slate-500"}`}>
          {l}
        </button>
      ))}
    </div>
  );
}
