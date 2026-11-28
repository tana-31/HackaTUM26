import type { Lang } from "@/lib/i18n";
import { t, lightIcon } from "@/lib/i18n";
import type { Light } from "@/lib/scoring/types";

const STYLES: Record<string, string> = {
  green: "bg-green-50 text-green-800 ring-green-600/30",
  yellow: "bg-amber-50 text-amber-800 ring-amber-500/40",
  red: "bg-red-50 text-red-800 ring-red-600/30",
  collecting: "bg-slate-50 text-slate-600 ring-slate-300",
  none: "bg-slate-50 text-slate-500 ring-slate-200",
};
const DOT: Record<string, string> = { green: "bg-green-600", yellow: "bg-amber-500", red: "bg-red-600", collecting: "bg-slate-300", none: "bg-slate-300" };

export function LightDot({ light, size = 14 }: { light: Light | "collecting"; size?: number }) {
  return (
    <span className={`inline-flex items-center justify-center rounded-full text-white font-bold ${DOT[light]}`} style={{ width: size, height: size, fontSize: size * 0.6 }} aria-hidden>
      {light === "none" || light === "collecting" ? "" : lightIcon(light)}
    </span>
  );
}

export function LightBadge({ light, lang, count, big }: { light: Light | "collecting"; lang: Lang; count?: number; big?: boolean }) {
  const d = t(lang);
  const label = light === "collecting" ? d.collecting(count ?? 0) : light === "none" ? "–" : d[light];
  return (
    <span className={`inline-flex items-center gap-2 rounded-full ring-1 ${STYLES[light]} ${big ? "px-4 py-2 text-base font-semibold" : "px-2.5 py-1 text-sm font-medium"}`}>
      <LightDot light={light} size={big ? 22 : 16} />
      {label}
    </span>
  );
}
