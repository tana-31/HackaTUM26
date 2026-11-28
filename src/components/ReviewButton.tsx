"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function ReviewButton({ childId, label, doneLabel }: { childId: string; label: string; doneLabel: string }) {
  const router = useRouter();
  const [done, setDone] = useState(false);
  const click = async () => {
    await fetch(`/api/children/${childId}/reviewed`, { method: "POST" });
    setDone(true);
    router.refresh();
  };
  return done ? <span className="text-sm text-green-700">✓ {doneLabel}</span> : <button className="btn-ghost text-sm" onClick={click}>🗑 {label}</button>;
}
