"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { t, type Lang } from "@/lib/i18n";

type Row = Record<string, string>;
const COLS = ["firstName", "lastInitial", "birthMonth", "birthYear", "homeLanguages", "germanSinceYear", "consentGiven"];

function parseCsv(text: string): Row[] {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return [];
  const sep = lines[0].includes(";") ? ";" : ",";
  const head = lines[0].split(sep).map((h) => h.trim());
  return lines.slice(1).map((l) => {
    // allow quoted values like "tr,de"
    const cells: string[] = [];
    let cur = "", q = false;
    for (const ch of l) {
      if (ch === '"') q = !q;
      else if (ch === sep && !q) { cells.push(cur); cur = ""; }
      else cur += ch;
    }
    cells.push(cur);
    return Object.fromEntries(head.map((h, i) => [h, (cells[i] ?? "").trim()]));
  });
}

export function GroupManager({ groups, lang }: { groups: { id: string; name: string; count: number }[]; lang: Lang }) {
  const d = t(lang);
  const router = useRouter();
  const [groupId, setGroupId] = useState(groups[0]?.id ?? "");
  const [newGroup, setNewGroup] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");
  const [child, setChild] = useState<Row>({ firstName: "", lastInitial: "", birthMonth: "", birthYear: "", homeLanguages: "de", germanSinceYear: "", consentGiven: "true" });
  const [error, setError] = useState("");

  const createGroup = async () => {
    const r = await fetch("/api/groups", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: newGroup }) });
    const j = await r.json();
    if (j.id) { setGroupId(j.id); setNewGroup(""); router.refresh(); }
  };
  const importRows = async () => {
    const r = await fetch("/api/children/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ groupId, rows }) });
    const j = await r.json();
    setMsg(d.imported(j.imported ?? 0));
    setRows([]);
    router.refresh();
  };
  const addChild = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const r = await fetch("/api/children", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ groupId, child }) });
    const j = await r.json();
    if (j.id) router.push(`/child/${j.id}/start`);
    else setError(j.error ?? "Fehler");
  };
  const field = (k: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <input id={k} className="input" value={child[k]} onChange={(e) => setChild({ ...child, [k]: e.target.value })} {...props} />
    </div>
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">{d.groupSetup}</h1>

      <section className="card p-6">
        <div className="flex flex-wrap items-end gap-3">
          {groups.length > 0 && (
            <div>
              <label className="label">{d.group}</label>
              <select className="input" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
                {groups.map((g) => <option key={g.id} value={g.id}>{g.name} ({g.count})</option>)}
              </select>
            </div>
          )}
          <div className="flex-1">
            <label className="label">{d.groupName}</label>
            <input className="input" value={newGroup} onChange={(e) => setNewGroup(e.target.value)} placeholder="Mondgruppe" />
          </div>
          <button className="btn-ghost" onClick={createGroup} disabled={!newGroup.trim()}>＋ {d.createGroup}</button>
        </div>
      </section>

      {groupId && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={addChild} className="card p-6">
            <h2 className="mb-4 text-lg font-semibold">{d.addChild}</h2>
            <div className="grid grid-cols-2 gap-3">
              {field("firstName", d.firstName, { required: true })}
              {field("lastInitial", d.lastInitial, { required: true, maxLength: 1 })}
              {field("birthMonth", d.birthMonth, { required: true, type: "number", min: 1, max: 12 })}
              {field("birthYear", d.birthYear, { required: true, type: "number", min: 2015, max: 2030 })}
              {field("homeLanguages", d.homeLanguages, { placeholder: "de oder tr,de" })}
              {field("germanSinceYear", d.germanSince, { type: "number" })}
            </div>
            <label className="mt-4 flex items-center gap-3">
              <input type="checkbox" className="h-5 w-5" checked={child.consentGiven === "true"} onChange={(e) => setChild({ ...child, consentGiven: String(e.target.checked) })} />
              <span>{d.consent}</span>
            </label>
            {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
            <button className="btn-primary mt-4 w-full">{d.add}</button>
          </form>

          <section className="card p-6">
            <h2 className="mb-1 text-lg font-semibold">{d.csvImport}</h2>
            <p className="mb-4 text-xs text-slate-500">{d.csvHelp}</p>
            <input type="file" accept=".csv,text/csv" className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-accent-soft file:px-4 file:py-2 file:font-medium file:text-accent"
              onChange={async (e) => { const f = e.target.files?.[0]; if (f) { setRows(parseCsv(await f.text())); setMsg(""); } }} />
            {msg && <p className="mt-3 text-sm text-green-700">✓ {msg}</p>}
            {rows.length > 0 && (
              <>
                <h3 className="mt-4 mb-2 text-sm font-semibold text-slate-600">{d.preview}</h3>
                <div className="max-h-64 overflow-auto rounded-lg border border-slate-200">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50"><tr>{COLS.map((c) => <th key={c} className="px-2 py-1.5 text-left font-semibold">{c}</th>)}</tr></thead>
                    <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-slate-100">{COLS.map((c) => <td key={c} className="px-2 py-1">{r[c]}</td>)}</tr>)}</tbody>
                  </table>
                </div>
                <button className="btn-primary mt-3 w-full" onClick={importRows}>{d.importN(rows.length)}</button>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
