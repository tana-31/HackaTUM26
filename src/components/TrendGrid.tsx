"use client";
import { useState } from "react";
import { STATUS } from "@/lib/skillScale";
import type { Light } from "@/lib/scoring/types";

export type TrendSeries = {
  skill: string; label: string; icon: string; max: number; green: number; greenLabel: string;
  points: { n: number; date: string; value: number | null; label: string; light: Light }[];
};
type Labels = { table: string; chart: string; session: string; short: string; expected: string; lights: Record<Light, string>; single: string };

const W = 300, H = 120, PL = 8, PR = 30, PT = 12, PB = 22;

export function TrendGrid({ series, labels }: { series: TrendSeries[]; labels: Labels }) {
  const [view, setView] = useState<"chart" | "table">("chart");
  const sessions = series[0]?.points ?? [];
  return (
    <div>
      <div className="mb-4 flex justify-end">
        <div className="flex rounded-xl bg-slate-100 p-0.5 text-xs font-semibold" role="tablist">
          {(["chart", "table"] as const).map((v) => (
            <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}
              className={`rounded-lg px-3 py-1.5 transition ${view === v ? "bg-white text-ink shadow-sm" : "text-slate-500"}`}>{v === "chart" ? labels.chart : labels.table}</button>
          ))}
        </div>
      </div>

      {view === "chart" ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {series.map((s) => <Panel key={s.skill} s={s} labels={labels} />)}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl ring-1 ring-black/[0.06]">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-semibold" />
                {sessions.map((p) => <th key={p.n} className="px-3 py-2.5 text-right font-semibold">{labels.session} {p.n}<span className="block font-normal">{p.date}</span></th>)}
                <th className="px-4 py-2.5 text-right font-semibold">{labels.expected}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {series.map((s) => (
                <tr key={s.skill}>
                  <td className="px-4 py-2.5 font-medium text-ink">{s.icon} {s.label}</td>
                  {s.points.map((p) => (
                    <td key={p.n} className="px-3 py-2.5 text-right tabular-nums text-ink">
                      <span className="inline-flex items-center gap-1.5">{p.label}
                        <span className="grid h-3.5 w-3.5 place-items-center rounded-full text-[9px] font-black text-white" style={{ background: STATUS[p.light].fill }} title={labels.lights[p.light]}>{STATUS[p.light].icon}</span>
                      </span>
                    </td>
                  ))}
                  <td className="px-4 py-2.5 text-right text-slate-500">{s.greenLabel.replace(/^\S+\s/, "")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Panel({ s, labels }: { s: TrendSeries; labels: Labels }) {
  const [hover, setHover] = useState<number | null>(null);
  const n = s.points.length;
  const x = (i: number) => (n === 1 ? PL + (W - PL - PR) / 2 : PL + 10 + (i * (W - PL - PR - 20)) / (n - 1));
  const y = (v: number) => PT + (1 - Math.min(1, Math.max(0, v / s.max))) * (H - PT - PB);
  const pts = s.points.map((p, i) => ({ ...p, cx: x(i), cy: p.value === null ? null : y(p.value) }));
  const drawn = pts.filter((p) => p.cy !== null) as (typeof pts[number] & { cy: number })[];
  const last = drawn[drawn.length - 1];
  const gy = y(s.green);
  const hp = hover !== null ? pts[hover] : null;

  return (
    <div className="relative rounded-2xl bg-white p-4 ring-1 ring-black/[0.06]">
      <div className="mb-1 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-base" aria-hidden>{s.icon}</span>
          <span className="text-sm font-semibold text-ink">{s.label}</span>
        </div>
        {last && (
          <span className="flex items-center gap-1.5">
            <span className="font-display text-lg font-extrabold text-ink">{last.label}</span>
            <span className="grid h-4 w-4 place-items-center rounded-full text-[10px] font-black text-white" style={{ background: STATUS[last.light].fill }} title={labels.lights[last.light]}>{STATUS[last.light].icon}</span>
          </span>
        )}
      </div>
      <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full overflow-visible" role="img"
        aria-label={`${s.label}: ${s.points.map((p) => `${labels.session} ${p.n} ${p.label}`).join(", ")}`}
        onMouseLeave={() => setHover(null)}>
        {/* expected range: soft wash above the threshold, solid hairline at it */}
        <rect x={PL} y={PT} width={W - PL - PR} height={Math.max(0, gy - PT)} fill="#16a34a" opacity=".07" rx="4" />
        <line x1={PL} x2={W - PR} y1={gy} y2={gy} stroke="#16a34a" strokeOpacity=".45" strokeWidth="1" />
        <text x={W - PR + 4} y={gy + 3.5} fontSize="10" fill="#64748b">{s.greenLabel.split(" ").pop()}</text>
        {/* baseline */}
        <line x1={PL} x2={W - PR} y1={H - PB} y2={H - PB} stroke="#e2e8f0" strokeWidth="1" />
        {/* line */}
        {drawn.length > 1 && (
          <polyline points={drawn.map((p) => `${p.cx},${p.cy}`).join(" ")} fill="none" stroke="#475569" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        )}
        {/* hover guide */}
        {hp && <line x1={hp.cx} x2={hp.cx} y1={PT} y2={H - PB} stroke="#cbd5e1" strokeWidth="1" />}
        {/* markers: status colour + white ring */}
        {drawn.map((p) => (
          <circle key={p.n} cx={p.cx} cy={p.cy} r={hover === p.n - 1 ? 6.5 : 5} fill={STATUS[p.light].fill} stroke="#fff" strokeWidth="2" />
        ))}
        {/* x labels */}
        {pts.map((p) => (
          <text key={p.n} x={p.cx} y={H - 6} textAnchor="middle" fontSize="10" fill={hover === p.n - 1 ? "#0f172a" : "#94a3b8"} fontWeight={hover === p.n - 1 ? 700 : 400}>{labels.short}{p.n}</text>
        ))}
        {/* generous hit areas */}
        {pts.map((p, i) => (
          <rect key={p.n} x={p.cx - (W / Math.max(2, n)) / 2} y={0} width={W / Math.max(2, n)} height={H} fill="transparent"
            onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={0} aria-label={`${labels.session} ${p.n}: ${p.label}`} />
        ))}
      </svg>
      {hp && (
        <div className="pointer-events-none absolute z-10 -translate-x-1/2 whitespace-nowrap rounded-xl bg-ink px-3 py-2 text-xs text-white shadow-lg"
          style={{ left: `${(hp.cx / W) * 100}%`, bottom: `${(1 - (hp.cy ?? H - PB) / H) * 100 + 8}%` }}>
          <div className="font-semibold">{labels.session} {hp.n} · {hp.date}</div>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: STATUS[hp.light].fill }} />
            {hp.label} · {labels.lights[hp.light]}
          </div>
        </div>
      )}
      </div>
      {n === 1 && <p className="mt-1 text-[11px] text-slate-400">{labels.single}</p>}
    </div>
  );
}
