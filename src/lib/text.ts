// Text helpers shared by scoring and UI.

export function normWord(w: string): string {
  return w
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]/g, "");
}

/** Original-case tokens (punctuation stripped from edges). */
export function tokens(s: string | null | undefined): string[] {
  if (!s) return [];
  return s
    .split(/\s+/)
    .map((t) => t.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
    .filter((t) => t.length > 0);
}

export function normTokens(s: string | null | undefined): string[] {
  return tokens(s).map(normWord).filter(Boolean);
}

export function formatAge(months: number): string {
  return `${Math.floor(months / 12)};${months % 12}`;
}

export function ageInMonths(birthYear: number, birthMonth: number, at: Date = new Date()): number {
  return (at.getFullYear() - birthYear) * 12 + (at.getMonth() + 1 - birthMonth);
}

export function fmtNum(n: number, lang: "de" | "en" = "de", digits = 1): string {
  return n.toLocaleString(lang === "de" ? "de-DE" : "en-GB", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function fmtDate(d: Date | string, lang: "de" | "en" = "de"): string {
  return new Date(d).toLocaleDateString(lang === "de" ? "de-DE" : "en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}
