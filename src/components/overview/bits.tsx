import { SKILL_ICONS, t, type Lang } from "@/lib/i18n";
import type { Light, SkillLights } from "@/lib/scoring/types";
import { SKILLS } from "@/lib/scoring/types";

/* ------------------------------------------------------------------ */
/* Avatar: a stable, friendly colour per child (not per list position) */
/* ------------------------------------------------------------------ */
const PALETTES = [
  ["#ffe1e3", "#ffc2c7", "#b4232f"],
  ["#dff3ff", "#bfe5ff", "#0b5c8a"],
  ["#ece6ff", "#d9ceff", "#5133c7"],
  ["#fff1c9", "#ffe28f", "#8a5a00"],
  ["#dcf7e8", "#b5edcf", "#0b6b45"],
  ["#ffe4f3", "#ffc7e6", "#a3195f"],
  ["#e3f6f5", "#bdebe8", "#0f6660"],
  ["#ffeadb", "#ffd0ad", "#9a3d07"],
];
function hash(s: string) {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(h);
}

export function Avatar({ name, size = 48, ring }: { name: string; size?: number; ring?: Light | "collecting" }) {
  const [a, b, fg] = PALETTES[hash(name) % PALETTES.length];
  const ringColor = ring === "red" ? "#e11d48" : ring === "yellow" ? "#f59e0b" : ring === "green" ? "#16a34a" : undefined;
  return (
    <span
      className="relative grid shrink-0 place-items-center font-display font-extrabold"
      style={{
        width: size, height: size, borderRadius: size * 0.38, fontSize: size * 0.42, color: fg,
        background: `linear-gradient(145deg, ${a}, ${b})`,
        boxShadow: ringColor ? `0 0 0 2.5px white, 0 0 0 5px ${ringColor}` : "inset 0 -2px 0 rgba(0,0,0,0.05)",
      }}
      aria-hidden
    >
      {name[0]}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Skill chips: six areas at a glance, colour + shape (not colour only) */
/* ------------------------------------------------------------------ */
const CHIP: Record<Light, string> = {
  green: "bg-green-50 ring-green-600/25",
  yellow: "bg-amber-50 ring-amber-500/40",
  red: "bg-rose-50 ring-rose-600/35",
  none: "bg-slate-50 ring-slate-200 opacity-60",
};
const MARK: Record<Light, string> = { green: "bg-green-600", yellow: "bg-amber-500", red: "bg-rose-600", none: "bg-slate-300" };
const MARK_GLYPH: Record<Light, string> = { green: "✓", yellow: "!", red: "!", none: "" };

export function SkillChips({ lights, lang, size = "sm", withLabels }: { lights: SkillLights; lang: Lang; size?: "sm" | "md"; withLabels?: boolean }) {
  const d = t(lang);
  const box = size === "sm" ? "h-8 w-8 text-[15px]" : "h-11 w-11 text-xl";
  return (
    <div className={`flex flex-wrap ${withLabels ? "gap-x-3 gap-y-3" : "gap-1.5"}`}>
      {SKILLS.map((s) => {
        const l = lights[s];
        const label = `${d.skills[s]}: ${l === "none" ? "–" : d[l]}`;
        return (
          <div key={s} className={withLabels ? "flex w-[5.5rem] flex-col items-center gap-1 text-center" : ""} title={label}>
            <span className={`relative grid place-items-center rounded-xl ring-1 ${CHIP[l]} ${box}`} role="img" aria-label={label}>
              <span aria-hidden>{SKILL_ICONS[s]}</span>
              {l !== "none" && (
                <span className={`absolute -right-1 -top-1 grid h-3.5 w-3.5 place-items-center rounded-full text-[9px] font-black leading-none text-white ring-2 ring-white ${MARK[l]}`} aria-hidden>
                  {MARK_GLYPH[l]}
                </span>
              )}
            </span>
            {withLabels && <span className="text-[11px] font-medium leading-tight text-slate-600">{d.skills[s]}</span>}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Progress to the first assessment: three dots                        */
/* ------------------------------------------------------------------ */
export function SessionDots({ count, light }: { count: number; light: Light | "collecting" }) {
  const fill = light === "red" ? "bg-rose-500" : light === "yellow" ? "bg-amber-400" : light === "green" ? "bg-green-500" : "bg-berry";
  return (
    <span className="inline-flex items-center gap-1" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className={`h-2 rounded-full transition-all ${i < count ? `w-5 ${fill}` : "w-2 bg-slate-200"}`} />
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Group status: one stacked bar, labelled (counts are the data)       */
/* ------------------------------------------------------------------ */
export function GroupBar({ counts, lang }: { counts: { green: number; yellow: number; red: number; collecting: number }; lang: Lang }) {
  const d = t(lang);
  const total = counts.green + counts.yellow + counts.red + counts.collecting || 1;
  const parts = [
    { k: "red", n: counts.red, bar: "bg-rose-500", dot: "bg-rose-500", label: d.red },
    { k: "yellow", n: counts.yellow, bar: "bg-amber-400", dot: "bg-amber-400", label: d.yellow },
    { k: "green", n: counts.green, bar: "bg-green-500", dot: "bg-green-500", label: d.green },
    { k: "collecting", n: counts.collecting, bar: "bg-[repeating-linear-gradient(135deg,#d9ceff_0_6px,#ece6ff_6px_12px)]", dot: "bg-berry/50", label: d.collectingShort },
  ];
  return (
    <div>
      <div className="flex h-3 w-full gap-[3px] overflow-hidden rounded-full">
        {parts.filter((p) => p.n > 0).map((p) => (
          <div key={p.k} className={`${p.bar} h-full first:rounded-l-full last:rounded-r-full`} style={{ width: `${(p.n / total) * 100}%` }} />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        {parts.map((p) => (
          <div key={p.k} className={`flex items-center gap-2 ${p.n ? "text-slate-700" : "text-slate-400"}`}>
            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${p.dot}`} />
            <span className="font-display text-base font-bold tabular-nums">{p.n}</span>
            <span>{p.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
