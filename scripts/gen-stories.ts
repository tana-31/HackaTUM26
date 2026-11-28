// Generates the 6 flat-cartoon story pictures (no text) into public/stories.
// Run: npx tsx scripts/gen-stories.ts
import fs from "fs";
import path from "path";

const W = 800, H = 600;
const out = path.join(process.cwd(), "public", "stories");
fs.mkdirSync(out, { recursive: true });

const wrap = (body: string, bg: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8ff"/><stop offset="1" stop-color="#e2f4ff"/></linearGradient>
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1d6"/><stop offset="1" stop-color="#ffe4b8"/></linearGradient>
</defs>${bg}${body}</svg>`;

// ---------- scenery ----------
const park = (windy = false) => `
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<circle cx="700" cy="90" r="46" fill="#ffd84d"/>
<g fill="#fff" opacity=".95"><ellipse cx="180" cy="90" rx="60" ry="24"/><ellipse cx="220" cy="76" rx="40" ry="26"/><ellipse cx="470" cy="60" rx="46" ry="18"/></g>
<path d="M0 430 Q 200 380 400 420 T 800 410 V600 H0Z" fill="#9bdc7c"/>
<path d="M0 480 Q 260 440 520 480 T 800 470 V600 H0Z" fill="#7cc95e"/>
<g fill="#ff8fab"><circle cx="90" cy="520" r="7"/><circle cx="130" cy="545" r="6"/><circle cx="700" cy="530" r="7"/><circle cx="650" cy="560" r="6"/></g>
<g fill="#fff36b"><circle cx="90" cy="520" r="2.5"/><circle cx="130" cy="545" r="2.5"/><circle cx="700" cy="530" r="2.5"/><circle cx="650" cy="560" r="2.5"/></g>
${windy ? `<g stroke="#ffffff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".9">
<path d="M40 180 q90 -30 170 0 q40 14 60 -10"/><path d="M80 250 q120 -30 230 0"/><path d="M30 320 q80 -20 150 0 q30 10 50 -8"/></g>` : ""}`;

const tree = (x: number, y: number, s = 1) => `
<g transform="translate(${x} ${y}) scale(${s})">
<path d="M-26 0 L-18 -190 Q 0 -200 18 -190 L 26 0 Z" fill="#9a6034"/>
<path d="M-8 -150 Q -60 -190 -90 -180" stroke="#9a6034" stroke-width="16" fill="none" stroke-linecap="round"/>
<path d="M10 -170 Q 60 -210 96 -200" stroke="#9a6034" stroke-width="14" fill="none" stroke-linecap="round"/>
<g fill="#4caf50"><circle cx="-70" cy="-230" r="70"/><circle cx="40" cy="-250" r="80"/><circle cx="-10" cy="-320" r="76"/><circle cx="100" cy="-190" r="56"/><circle cx="-110" cy="-170" r="52"/></g>
<g fill="#66c46a"><circle cx="-40" cy="-280" r="34"/><circle cx="50" cy="-300" r="30"/><circle cx="90" cy="-220" r="22"/></g>
</g>`;

const balloon = (x: number, y: number, stringTo?: [number, number]) => `
${stringTo ? `<path d="M${x} ${y + 48} Q ${x - 20} ${(y + stringTo[1]) / 2} ${stringTo[0]} ${stringTo[1]}" stroke="#555" stroke-width="2.5" fill="none"/>` : `<path d="M${x} ${y + 48} q -10 20 4 40 q 10 14 -6 30" stroke="#555" stroke-width="2.5" fill="none"/>`}
<ellipse cx="${x}" cy="${y}" rx="38" ry="46" fill="#ef2b3c"/>
<path d="M${x - 6} ${y + 44} l6 10 l6 -10z" fill="#c81d2c"/>
<ellipse cx="${x - 13}" cy="${y - 16}" rx="9" ry="14" fill="#fff" opacity=".45" transform="rotate(-20 ${x - 13} ${y - 16})"/>`;

type Mood = "happy" | "sad" | "neutral";
const face = (mood: Mood) => {
  const mouth = mood === "happy" ? `<path d="M-14 14 q14 14 28 0" stroke="#7a2e1a" stroke-width="4" fill="#ff7a7a" stroke-linecap="round"/>`
    : mood === "sad" ? `<path d="M-12 20 q12 -10 24 0" stroke="#7a2e1a" stroke-width="4" fill="none" stroke-linecap="round"/>`
      : `<path d="M-8 16 h16" stroke="#7a2e1a" stroke-width="4" stroke-linecap="round"/>`;
  const brows = mood === "sad" ? `<path d="M-22 -10 l12 -6 M22 -10 l-12 -6" stroke="#5a3418" stroke-width="3.5" stroke-linecap="round"/>` : "";
  const tear = mood === "sad" ? `<path d="M16 2 q5 10 0 14 q-5 -4 0 -14z" fill="#5ab8ff"/>` : "";
  return `<circle cx="-12" cy="-2" r="5" fill="#2b1a10"/><circle cx="12" cy="-2" r="5" fill="#2b1a10"/>
<circle cx="-10" cy="-4" r="1.6" fill="#fff"/><circle cx="14" cy="-4" r="1.6" fill="#fff"/>${brows}${mouth}${tear}
<circle cx="-22" cy="10" r="6" fill="#ff9aa2" opacity=".6"/><circle cx="22" cy="10" r="6" fill="#ff9aa2" opacity=".6"/>`;
};

/** Lena: girl with brown pigtails and yellow dress. armUp: right arm raised. */
const lena = (x: number, y: number, mood: Mood, opts: { armUp?: boolean; holding?: boolean; jump?: boolean } = {}) => `
<g transform="translate(${x} ${y - (opts.jump ? 24 : 0)})">
<ellipse cx="0" cy="${opts.jump ? 26 : 2}" rx="40" ry="8" fill="#000" opacity=".12"/>
<rect x="-20" y="-60" width="12" height="60" rx="6" fill="#f2c4a0"/><rect x="8" y="-60" width="12" height="60" rx="6" fill="#f2c4a0"/>
<path d="M-24 -4 h20 v6 h-22z M6 -4 h20 v6 h-22z" fill="#e0457b"/>
<path d="M-44 -60 L -26 -150 H 26 L 44 -60 Z" fill="#ffc93c"/>
<path d="M-44 -60 L 44 -60" stroke="#f0a81c" stroke-width="6"/>
<path d="M-24 -140 Q -60 -110 ${opts.jump ? "-70 -170" : "-50 -90"}" stroke="#f2c4a0" stroke-width="12" fill="none" stroke-linecap="round"/>
${opts.armUp ? `<path d="M24 -140 Q 50 -170 56 -210" stroke="#f2c4a0" stroke-width="12" fill="none" stroke-linecap="round"/>` : opts.jump ? `<path d="M24 -140 Q 60 -160 70 -175" stroke="#f2c4a0" stroke-width="12" fill="none" stroke-linecap="round"/>` : `<path d="M24 -140 Q 54 -116 52 -86" stroke="#f2c4a0" stroke-width="12" fill="none" stroke-linecap="round"/>`}
<rect x="-7" y="-164" width="14" height="16" fill="#f2c4a0"/>
<g transform="translate(0 -196)">
<circle r="42" fill="#f6d1b1"/>
<path d="M-44 -6 Q -46 -50 0 -50 Q 46 -50 44 -6 Q 30 -30 0 -30 Q -30 -30 -44 -6Z" fill="#7a4520"/>
<circle cx="-50" cy="6" r="15" fill="#7a4520"/><circle cx="50" cy="6" r="15" fill="#7a4520"/>
<circle cx="-40" cy="-6" r="6" fill="#e0457b"/><circle cx="40" cy="-6" r="6" fill="#e0457b"/>
${face(mood)}
</g></g>`;

const man = (x: number, y: number) => `
<g transform="translate(${x} ${y})">
<rect x="-18" y="-80" width="14" height="80" rx="6" fill="#3b4a8a"/><rect x="6" y="-80" width="14" height="80" rx="6" fill="#3b4a8a" transform="rotate(-18 13 -80)"/>
<path d="M-26 -2 h22 v8 h-24z" fill="#3a2a20"/>
<rect x="-32" y="-170" width="64" height="96" rx="20" fill="#2fa36b"/>
<path d="M28 -160 Q 60 -190 64 -230" stroke="#2fa36b" stroke-width="16" fill="none" stroke-linecap="round"/>
<circle cx="64" cy="-232" r="9" fill="#e9b48a"/>
<path d="M-28 -160 Q -50 -140 -40 -110" stroke="#2fa36b" stroke-width="16" fill="none" stroke-linecap="round"/>
<g transform="translate(0 -205)"><circle r="34" fill="#e9b48a"/>
<path d="M-34 -6 Q -30 -40 0 -40 Q 32 -40 34 -6 Q 20 -24 0 -22 Q -20 -24 -34 -6Z" fill="#3a2a20"/>
<path d="M-20 14 Q 0 34 20 14 Q 18 30 0 32 Q -18 30 -20 14Z" fill="#3a2a20"/>
<circle cx="-11" cy="-2" r="4.5" fill="#2b1a10"/><circle cx="11" cy="-2" r="4.5" fill="#2b1a10"/>
<path d="M-8 12 q8 7 16 0" stroke="#7a2e1a" stroke-width="3" fill="none" stroke-linecap="round"/></g>
</g>`;

const ladder = (x1: number, y1: number, x2: number, y2: number) => {
  const rungs = Array.from({ length: 7 }, (_, i) => {
    const t = (i + 1) / 8;
    const ax = x1 + (x2 - x1) * t, ay = y1 + (y2 - y1) * t;
    return `<line x1="${ax - 28}" y1="${ay}" x2="${ax + 28}" y2="${ay}" stroke="#c98a4b" stroke-width="8" stroke-linecap="round"/>`;
  }).join("");
  return `<g><line x1="${x1 - 30}" y1="${y1}" x2="${x2 - 26}" y2="${y2}" stroke="#a96d33" stroke-width="10" stroke-linecap="round"/>
<line x1="${x1 + 30}" y1="${y1}" x2="${x2 + 26}" y2="${y2}" stroke="#a96d33" stroke-width="10" stroke-linecap="round"/>${rungs}</g>`;
};

// ---------- kitchen + dog ----------
const kitchen = () => `
<rect width="${W}" height="${H}" fill="url(#wall)"/>
<rect x="0" y="470" width="${W}" height="130" fill="#d9a066"/>
<g stroke="#c48a52" stroke-width="3">${Array.from({ length: 9 }, (_, i) => `<line x1="${i * 100}" y1="470" x2="${i * 100 - 40}" y2="600"/>`).join("")}</g>
<rect x="560" y="70" width="170" height="140" rx="12" fill="#bfe6ff" stroke="#fff" stroke-width="12"/>
<line x1="645" y1="70" x2="645" y2="210" stroke="#fff" stroke-width="8"/><line x1="560" y1="140" x2="730" y2="140" stroke="#fff" stroke-width="8"/>
<circle cx="700" cy="105" r="18" fill="#ffd84d"/>
<g fill="#ffb3c6" opacity=".6">${Array.from({ length: 6 }, (_, i) => `<circle cx="${60 + i * 80}" cy="40" r="10"/>`).join("")}</g>`;

const table = (x: number) => `
<g transform="translate(${x} 0)">
<rect x="-10" y="250" width="270" height="26" rx="8" fill="#b5651d"/>
<rect x="-10" y="250" width="270" height="9" rx="4" fill="#d27d2d"/>
<rect x="10" y="276" width="20" height="196" fill="#9c541a"/><rect x="220" y="276" width="20" height="196" fill="#9c541a"/>
<path d="M-10 262 h270 v40 l-14 -18 -14 18 -14 -18 -14 18 -14 -18 -14 18 -14 -18 -14 18 -14 -18 -14 18 -14 -18 -14 18 -14 -18 -14 18 -14 -18 -14 18 -14 -18 -14 18 -14 -18 -14 18 -14 -18 -10 18z" fill="#ff6b6b" opacity=".85"/>
</g>`;

const bone = (x: number, y: number, rot = 0, s = 1) => `
<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<rect x="-30" y="-8" width="60" height="16" rx="8" fill="#fffaf0" stroke="#e8d9bd" stroke-width="2"/>
<circle cx="-30" cy="-9" r="10" fill="#fffaf0" stroke="#e8d9bd" stroke-width="2"/><circle cx="-30" cy="9" r="10" fill="#fffaf0" stroke="#e8d9bd" stroke-width="2"/>
<circle cx="30" cy="-9" r="10" fill="#fffaf0" stroke="#e8d9bd" stroke-width="2"/><circle cx="30" cy="9" r="10" fill="#fffaf0" stroke="#e8d9bd" stroke-width="2"/>
</g>`;

const chair = (x: number, y: number) => `
<g transform="translate(${x} ${y})">
<rect x="-50" y="-150" width="14" height="150" rx="5" fill="#4f8cff"/>
<rect x="-50" y="-150" width="100" height="14" rx="5" fill="#4f8cff"/>
<rect x="-56" y="-80" width="112" height="18" rx="6" fill="#3b74e0"/>
<rect x="-50" y="-62" width="12" height="62" fill="#3b74e0"/><rect x="38" y="-62" width="12" height="62" fill="#3b74e0"/>
</g>`;

/** Small brown dog. pose: stand | jump | eat */
const dog = (x: number, y: number, mood: Mood, pose: "stand" | "jump" | "push" | "eat" = "stand", flip = false) => {
  const eyes = mood === "happy" ? `<path d="M-12 -4 q6 -8 12 0 M12 -4 q6 -8 12 0" stroke="#2b1a10" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : `<circle cx="-6" cy="-4" r="6" fill="#2b1a10"/><circle cx="18" cy="-4" r="6" fill="#2b1a10"/><circle cx="-4" cy="-6" r="2" fill="#fff"/><circle cx="20" cy="-6" r="2" fill="#fff"/>`;
  const brows = mood === "sad" ? `<path d="M-14 -14 l10 -5 M26 -14 l-10 -5" stroke="#5a3418" stroke-width="3.5" stroke-linecap="round"/>` : "";
  const mouth = mood === "happy" ? `<path d="M2 18 q8 10 16 0" stroke="#2b1a10" stroke-width="3.5" fill="#ff7a8a" stroke-linecap="round"/>`
    : mood === "sad" ? `<path d="M2 22 q8 -8 16 0" stroke="#2b1a10" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
      : `<path d="M4 18 q6 4 12 0" stroke="#2b1a10" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M8 20 q4 12 8 0" fill="#ff7a8a"/>`;
  const legs = pose === "jump"
    ? `<path d="M-40 10 l-30 20 M-20 14 l-24 26" stroke="#a8692f" stroke-width="16" stroke-linecap="round"/><path d="M30 -6 l26 -40 M44 0 l30 -30" stroke="#a8692f" stroke-width="16" stroke-linecap="round"/>`
    : pose === "push"
      ? `<path d="M-40 14 l-16 40 M-20 16 l-8 40" stroke="#a8692f" stroke-width="16" stroke-linecap="round"/><path d="M34 0 l40 -6 M40 12 l36 4" stroke="#a8692f" stroke-width="16" stroke-linecap="round"/>`
      : `<path d="M-40 14 l-4 40 M-22 16 l0 40 M22 16 l0 40 M38 14 l4 40" stroke="#a8692f" stroke-width="16" stroke-linecap="round"/>`;
  const rot = pose === "jump" ? -28 : 0;
  return `<g transform="translate(${x} ${y}) ${flip ? "scale(-1 1)" : ""} rotate(${rot})">
${legs}
<ellipse cx="0" cy="0" rx="58" ry="34" fill="#c27c3a"/>
<ellipse cx="6" cy="10" rx="34" ry="20" fill="#f3d6b0"/>
<path d="M-56 -8 q-26 -20 -24 -44" stroke="#c27c3a" stroke-width="12" fill="none" stroke-linecap="round"/>
<g transform="translate(52 -34)">
<path d="M-26 -18 q-26 6 -22 40 q10 4 18 -10z" fill="#7a4520"/>
<path d="M26 -18 q26 6 22 40 q-10 4 -18 -10z" fill="#7a4520"/>
<circle r="36" fill="#c27c3a"/>
<ellipse cx="6" cy="12" rx="22" ry="16" fill="#f3d6b0"/>
<ellipse cx="6" cy="4" rx="8" ry="6" fill="#2b1a10"/>
${eyes}${brows}${mouth}
<circle cx="-22" cy="10" r="6" fill="#ff9aa2" opacity=".5"/>
</g></g>`;
};

const motion = (x: number, y: number) => `<g stroke="#8a6a4a" stroke-width="5" stroke-linecap="round" opacity=".6"><path d="M${x} ${y} v30"/><path d="M${x + 20} ${y + 10} v30"/><path d="M${x - 20} ${y + 10} v30"/></g>`;
const hearts = (x: number, y: number) => `<g fill="#ff4d6d"><path transform="translate(${x} ${y}) scale(1.2)" d="M0 6 C -10 -6 -22 4 0 20 C 22 4 10 -6 0 6Z"/><path transform="translate(${x + 40} ${y - 30}) scale(.9)" d="M0 6 C -10 -6 -22 4 0 20 C 22 4 10 -6 0 6Z"/></g>`;
const sparkles = (pts: [number, number][]) => pts.map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4Z" fill="#ffd23f"/>`).join("");

// ---------- pictures ----------
const pics: Record<string, string> = {
  "s1-1": wrap(`${tree(620, 470, 0.9)}${lena(330, 520, "happy", { armUp: true })}${balloon(400, 230, [386, 310])}`, park()),
  "s1-2": wrap(`${tree(560, 480, 1.05)}${balloon(560, 145)}${lena(250, 520, "sad", { armUp: true })}`, park(true)),
  "s1-3": wrap(`${tree(600, 480, 1.05)}${ladder(510, 470, 560, 210)}${man(520, 370)}${balloon(600, 120, [584, 238])}${lena(250, 520, "happy", { jump: true })}${sparkles([[180, 230], [330, 200], [420, 280]])}`, park()),
  "s2-1": wrap(`${table(470)}${bone(590, 238, -8)}${dog(230, 420, "neutral")}
<g><circle cx="300" cy="300" r="10" fill="#fff"/><circle cx="330" cy="260" r="16" fill="#fff"/><ellipse cx="400" cy="190" rx="70" ry="50" fill="#fff"/>${bone(400, 190, -10, 0.9)}</g>`, kitchen()),
  "s2-2": wrap(`${table(470)}${bone(590, 238, -8)}${dog(390, 330, "sad", "jump")}${motion(340, 420)}`, kitchen()),
  "s2-3": wrap(`${table(470)}${chair(420, 472)}${dog(470, 330, "happy", "eat")}${bone(540, 320, 20, 0.85)}${hearts(560, 220)}${sparkles([[320, 220], [700, 300]])}`, kitchen()),
};

for (const [name, svg] of Object.entries(pics)) fs.writeFileSync(path.join(out, `${name}.svg`), svg);
console.log("Wrote", Object.keys(pics).length, "story pictures to public/stories");
