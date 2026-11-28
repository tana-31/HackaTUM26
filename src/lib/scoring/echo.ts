import { normWord, tokens } from "@/lib/text";
import { content, type Content } from "@/content";

export type AlignOp =
  | { op: "match"; target: string; said: string }
  | { op: "sub"; target: string; said: string }
  | { op: "del"; target: string }
  | { op: "ins"; said: string };

export type EchoKind = "auxiliary" | "article" | "conjunction" | "verb_ending" | "verb" | "word";

export type EchoItemResult = {
  itemId: string;
  points: 0 | 1 | 2;
  errors: number;
  noAnswer: boolean;
  ops: AlignOp[];
  tags: { word: string; kind: EchoKind }[];
};


/** Word-level Levenshtein alignment with backtrace. */
export function align(target: string, said: string): AlignOp[] {
  const T = tokens(target);
  const S = tokens(said);
  const t = T.map(normWord);
  const s = S.map(normWord);
  const n = t.length;
  const m = s.length;
  const d: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) d[i][0] = i;
  for (let j = 0; j <= m; j++) d[0][j] = j;
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (t[i - 1] === s[j - 1] ? 0 : 1));

  const ops: AlignOp[] = [];
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (t[i - 1] === s[j - 1] ? 0 : 1)) {
      ops.push(t[i - 1] === s[j - 1] ? { op: "match", target: T[i - 1], said: S[j - 1] } : { op: "sub", target: T[i - 1], said: S[j - 1] });
      i--; j--;
    } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) {
      ops.push({ op: "del", target: T[i - 1] });
      i--;
    } else {
      ops.push({ op: "ins", said: S[j - 1] });
      j--;
    }
  }
  return ops.reverse();
}

function sharesStem(a: string, b: string): boolean {
  const strip = (w: string) => w.replace(/^ge/, "");
  const x = strip(normWord(a));
  const y = strip(normWord(b));
  return x.slice(0, 3) === y.slice(0, 3) || x.slice(-4) === y.slice(-4) || (x.length > 3 && y.includes(x.slice(1, 4)));
}

function classify(op: AlignOp, w8: Content["echoWords"]): EchoKind | null {
  if (op.op === "match" || op.op === "ins") return null;
  const w = normWord(op.target);
  if (w8.aux.has(w)) return "auxiliary";
  if (w8.articles.has(w)) return "article";
  if (w8.conj.has(w)) return "conjunction";
  if (w8.verbs.has(w)) return op.op === "sub" && sharesStem(op.target, op.said) ? "verb_ending" : "verb";
  return "word";
}

export function scoreEcho(itemId: string, target: string, said: string | null, noAnswer: boolean, lang: string = "de"): EchoItemResult {
  const w8 = content(lang).echoWords;
  if (noAnswer || !said || tokens(said).length === 0) {
    return { itemId, points: 0, errors: tokens(target).length, noAnswer: true, ops: tokens(target).map((w) => ({ op: "del", target: w })), tags: [] };
  }
  const ops = align(target, said);
  const errors = ops.filter((o) => o.op !== "match").length;
  const points: 0 | 1 | 2 = errors === 0 ? 2 : errors <= 2 ? 1 : 0;
  const tags = ops
    .map((o) => ({ o, k: classify(o, w8) }))
    .filter((x) => x.k !== null)
    .map((x) => ({ word: (x.o as { target: string }).target, kind: x.k as EchoKind }));
  return { itemId, points, errors, noAnswer: false, ops, tags };
}
