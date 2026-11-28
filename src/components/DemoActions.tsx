"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { t, type Lang } from "@/lib/i18n";

export type DemoAction = "fresh" | "demo";

/** Confirm dialog + toast for "Start fresh" / "Load demo data". Rendered at <body> level. */
export function useDemoActions(lang: Lang) {
  const d = t(lang);
  const router = useRouter();
  const [confirm, setConfirm] = useState<DemoAction | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (!confirm) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape" && !busy) setConfirm(null); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [confirm, busy]);

  const run = async (action: DemoAction) => {
    setBusy(true);
    const res = await fetch("/api/demo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) }).catch(() => null);
    setBusy(false);
    setConfirm(null);
    if (!res?.ok) { setToast(d.somethingWrong); return; }
    setToast(action === "fresh" ? d.freshDone : d.demoDone);
    router.push("/dashboard");
    router.refresh();
  };

  const ui = (
    <>
      {confirm && createPortal(
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="demo-confirm-title"
          onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) setConfirm(null); }}>
          <div className="anim-bounce-in w-full max-w-md rounded-[2rem] bg-white p-7 shadow-2xl">
            <div className={`mb-4 grid h-14 w-14 place-items-center rounded-2xl text-3xl ${confirm === "fresh" ? "bg-rose-50" : "bg-accent-soft"}`} aria-hidden>{confirm === "fresh" ? "🌱" : "🎲"}</div>
            <h2 id="demo-confirm-title" className="text-2xl font-extrabold text-ink">{confirm === "fresh" ? d.freshConfirmTitle : d.demoConfirmTitle}</h2>
            <p className="mt-2 text-slate-600">{confirm === "fresh" ? d.freshConfirmBody : d.demoConfirmBody}</p>
            <div className="mt-6 flex justify-end gap-2">
              <button className="btn-ghost" onClick={() => setConfirm(null)} disabled={busy} autoFocus>{d.cancel}</button>
              <button className={confirm === "fresh" ? "btn bg-rose-600 text-white shadow-[0_2px_0_#9f1239] hover:brightness-110" : "btn-primary"} onClick={() => run(confirm)} disabled={busy}>
                {busy ? "…" : confirm === "fresh" ? d.freshConfirmCta : d.demoConfirmCta}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
      {toast && createPortal(
        <div className="anim-rise fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white shadow-xl" role="status">{toast}</div>,
        document.body
      )}
    </>
  );

  return { ask: setConfirm, ui };
}
