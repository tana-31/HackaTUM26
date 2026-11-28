"use client";
import { useEffect, useId, useRef } from "react";

export type PlappiMode = "idle" | "talking" | "listening" | "cheering" | "thinking" | "sleeping";

type Props = {
  mode: PlappiMode;
  /** live volume 0..1 (audio output while talking, mic while listening) */
  levelRef?: React.RefObject<number>;
  className?: string;
};

/* ------------------------------------------------------------------ */
/* Rig: pivots and key positions (SVG user units, viewBox 300 × 360)   */
/* ------------------------------------------------------------------ */
const NECK = { x: 156, y: 168 };          // head tilts around the neck
const NEAR_SHOULDER = { x: 98, y: 192 };  // viewer-left wing (cups the ear)
const FAR_SHOULDER = { x: 206, y: 194 };  // wing behind the body (flaps when cheering)
const BEAK_HINGE = { x: 166, y: 138 };
const EYE_L = { x: 140, y: 104, r: 27 };  // nearer eye – a touch bigger (3/4 view)
const EYE_R = { x: 198, y: 101, r: 23 };
const EAR = { x: 106, y: 124 };
const WING_CUP_ANGLE = 138;               // degrees, wing raised to the ear while listening
const WING_CUP_SCALE = 0.66;

// palette
const C = {
  body: "#35c97d", bodyShade: "#21a863", bodyLight: "#6fe3a8",
  wing: "#1d9a58", wingShade: "#137a44", covert: "#2bb36c",
  belly: "#e9fb93", bellyShade: "#c9e866",
  face: "#dbfbe9",
  beak: "#ffc23a", beakShade: "#f0901a", beakLight: "#ffe08a",
  mouth: "#8a1538", tongue: "#ff7a93",
  eye: "#1c2433",
  red: "#ff4d6d", blue: "#3d8bff", yellow: "#ffcb2e", orange: "#ff8a3d",
  foot: "#ff9b2f", footShade: "#e57a12",
  wood: "#a8693a", woodLight: "#c98b55", woodDark: "#86512b", leaf: "#7bd389",
};

type EyeSpec = { x: number; y: number; r: number };

/**
 * Plappi – an inline SVG parrot. All motion runs in one requestAnimationFrame loop that
 * writes transforms directly to the SVG parts (no React re-render per frame), so it stays
 * smooth on an iPad.
 */
export function Plappi({ mode, levelRef, className }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (n: string) => `pl-${uid}-${n}`;
  const url = (n: string) => `url(#${id(n)})`;

  const root = useRef<SVGGElement>(null);
  const shadow = useRef<SVGEllipseElement>(null);
  const head = useRef<SVGGElement>(null);
  const lowerBeak = useRef<SVGGElement>(null);
  const mouth = useRef<SVGGElement>(null);
  const wing = useRef<SVGGElement>(null);
  const farWing = useRef<SVGGElement>(null);
  const tail = useRef<SVGGElement>(null);
  const crest = useRef<SVGGElement>(null);
  const lidL = useRef<SVGGElement>(null);
  const lidR = useRef<SVGGElement>(null);
  const pupilL = useRef<SVGGElement>(null);
  const pupilR = useRef<SVGGElement>(null);
  const brows = useRef<SVGGElement>(null);
  const rings = useRef<SVGGElement>(null);
  const ear = useRef<SVGGElement>(null);
  const earGlow = useRef<SVGCircleElement>(null);
  const modeRef = useRef(mode);
  const modeStart = useRef(0);

  useEffect(() => {
    modeRef.current = mode;
    modeStart.current = performance.now();
  }, [mode]);

  useEffect(() => {
    let raf = 0;
    let smooth = 0;
    let nextBlink = performance.now() + 2000;
    let blinkStart = -1;
    let tilt = 0;
    let listenP = 0; // 0 = wing down, 1 = wing cupped at the ear
    let lastLoud = -10;
    let pendingNod = false;
    let nodStart = -10;
    let wavePhase = 0;
    let prevT = performance.now() / 1000;

    const set = (el: SVGElement | null, tr: string) => el?.setAttribute("transform", tr);
    const about = (x: number, y: number, inner: string) => `translate(${x} ${y}) ${inner} translate(${-x} ${-y})`;

    const frame = (now: number) => {
      const t = now / 1000;
      const dt = Math.min(0.05, t - prevT);
      prevT = t;
      const m = modeRef.current;
      const since = (now - modeStart.current) / 1000;
      const raw = Math.max(0, Math.min(1, levelRef?.current ?? 0));
      smooth += (raw - smooth) * (raw > smooth ? 0.55 : 0.22); // fast attack, slower release

      // --- defaults (idle breathing) ---
      const breathe = Math.sin(t * 2.2) * 0.016;
      let hop = 0;
      let wingAngle = Math.sin(t * 2.2) * 2.5;
      let farAngle = -Math.sin(t * 2.2) * 2;
      let beak = 0;
      let targetTilt = Math.sin(t * 0.9) * 1.5;
      let lookX = Math.sin(t * 0.37) * 1.5, lookY = 0, pupilS = 1;
      let crestS = 1 + Math.sin(t * 2.2) * 0.03;
      let tailA = Math.sin(t * 1.6) * 3;
      let browY = 0, browTilt = 0;

      if (m === "talking") {
        beak = smooth * 26;
        targetTilt = Math.sin(t * 3) * 3 + smooth * 3;
        crestS += smooth * 0.15;
        wingAngle += smooth * -7;
        farAngle += smooth * 6;
        browY = -smooth * 4;
        lookX = 1.5;
      } else if (m === "listening") {
        // "mm-hmm": a double nod when the child pauses after saying something
        if (since < 0.05) { pendingNod = false; lastLoud = -10; }
        if (smooth > 0.22) { lastLoud = t; pendingNod = true; }
        if (pendingNod && t - lastLoud > 0.45) { pendingNod = false; if (t - nodStart > 1.4) nodStart = t; }
        const nodT = t - nodStart;
        const nod = nodT < 0.7 ? Math.sin((nodT / 0.7) * Math.PI * 2) * 5 * (1 - nodT / 0.7) : 0;
        // quiet for a while: lean in a little more – "I'm all ears"
        const waiting = Math.min(1, Math.max(0, (t - Math.max(lastLoud, modeStart.current / 1000) - 2.5) / 2));
        targetTilt = -7 - waiting * 5 + nod + Math.sin(t * 1.3) * 1.2; // ear towards the child
        lookX = -2.5; lookY = 1; pupilS = 1.1 + smooth * 0.22;
        crestS = 1.05 + smooth * 0.45 + Math.sin(t * 8) * smooth * 0.08;
        tailA += smooth * 6 * Math.sin(t * 9);
        browY = -5 - smooth * 5; browTilt = 4;
      } else if (m === "cheering") {
        const p = (since % 0.55) / 0.55;
        hop = since < 1.65 ? -Math.abs(Math.sin(Math.PI * p)) * 44 : 0;
        const flap = Math.abs(Math.sin(t * 18));
        wingAngle = since < 1.8 ? 40 + flap * 55 : wingAngle; // both wings up and out
        farAngle = since < 1.8 ? -40 - flap * 55 : farAngle;
        beak = since < 1.8 ? 20 : 0;
        targetTilt = Math.sin(t * 10) * 6;
        crestS = 1.25 + Math.sin(t * 14) * 0.1;
        tailA = Math.sin(t * 16) * 12;
        browY = -6;
      } else if (m === "thinking") {
        targetTilt = 8 + Math.sin(t * 1.5) * 3;
        lookX = 3; lookY = -5;
        browY = -3; browTilt = -6;
      } else if (m === "sleeping") {
        targetTilt = -10 + Math.sin(t * 1.2) * 2;
        crestS = 0.9;
        wingAngle = 3; farAngle = -3;
      }
      tilt += (targetTilt - tilt) * 0.12;

      set(root.current, `translate(0 ${hop + breathe * -50}) ${about(150, 336, `scale(${1 - breathe * 0.4} ${1 + breathe})`)}`);
      if (shadow.current) {
        const s = 1 + hop / 120;
        shadow.current.setAttribute("rx", String(78 * s));
        shadow.current.setAttribute("opacity", String(0.16 * s));
      }
      set(head.current, `rotate(${tilt} ${NECK.x} ${NECK.y})`);
      set(lowerBeak.current, `rotate(${beak} ${BEAK_HINGE.x} ${BEAK_HINGE.y})`);
      set(mouth.current, about(176, 140, `scale(1 ${Math.min(1, beak / 12)})`));
      set(tail.current, `rotate(${tailA} 150 300)`);
      set(crest.current, about(150, 44, `scale(1 ${crestS}) rotate(${(crestS - 1) * -18})`));
      set(pupilL.current, `translate(${lookX} ${lookY}) ${about(EYE_L.x, EYE_L.y, `scale(${pupilS})`)}`);
      set(pupilR.current, `translate(${lookX * 0.85} ${lookY}) ${about(EYE_R.x, EYE_R.y, `scale(${pupilS})`)}`);
      set(brows.current, `translate(0 ${browY}) rotate(${browTilt} 170 70)`);

      // --- wings: near wing cups the ear while listening (eased), far wing joins cheering ---
      listenP += ((m === "listening" ? 1 : 0) - listenP) * Math.min(1, dt * 7);
      const lp = listenP * listenP * (3 - 2 * listenP); // smoothstep
      const cup = WING_CUP_ANGLE + smooth * 7 * Math.sin(t * 11) - smooth * 4;
      const wingFinal = wingAngle * (1 - lp) + cup * lp;
      const wingScale = 1 - (1 - WING_CUP_SCALE) * lp;
      set(wing.current, `rotate(${wingFinal} ${NEAR_SHOULDER.x} ${NEAR_SHOULDER.y}) ${about(NEAR_SHOULDER.x, NEAR_SHOULDER.y, `scale(${wingScale})`)}`);
      set(farWing.current, `rotate(${farAngle} ${FAR_SHOULDER.x} ${FAR_SHOULDER.y})`);

      const earS = 0.6 + lp * (0.45 + smooth * 0.35);
      set(ear.current, about(EAR.x, EAR.y, `scale(${earS})`));
      ear.current?.setAttribute("opacity", String(Math.min(1, lp * 1.4)));
      earGlow.current?.setAttribute("opacity", String(lp * Math.min(0.85, smooth * 2.2)));

      // --- blinking: lids slide down inside the eye ---
      let lidS = m === "sleeping" ? 1 : 0;
      if (m !== "sleeping" && m !== "cheering") {
        if (blinkStart < 0 && now > nextBlink) blinkStart = now;
        if (blinkStart >= 0) {
          const b = (now - blinkStart) / 170;
          lidS = b < 1 ? Math.sin(Math.PI * b) : 0;
          if (b >= 1) {
            blinkStart = -1;
            nextBlink = now + 2200 + Math.random() * 3200;
            if (Math.random() < 0.2) nextBlink = now + 220; // sometimes a double blink
          }
        }
      }
      if (m === "listening" && lidS < 0.12) lidS = 0.12; // relaxed, attentive lids
      const lidY = (r: number) => -r * 0.62 + lidS * r * 2.34; // rests fully above the eye
      set(lidL.current, `translate(0 ${lidY(EYE_L.r)})`);
      set(lidR.current, `translate(0 ${lidY(EYE_R.r)})`);

      // --- sound waves travelling INTO the ear (listening) ---
      if (rings.current) {
        wavePhase += dt * (0.55 + smooth * 1.6); // louder voice = faster waves
        set(rings.current, `rotate(${tilt} ${NECK.x} ${NECK.y})`);
        Array.from(rings.current.children).forEach((c, i) => {
          const el = c as SVGElement;
          const p = (wavePhase + i / 3) % 1; // 0 = far away, 1 = arrived at the ear
          const s = 2.3 - p * 1.7;
          const fade = Math.sin(p * Math.PI);
          const o = lp * fade * (0.18 + Math.min(1, smooth * 2.4) * 0.82);
          el.setAttribute("opacity", String(Math.max(0, o)));
          el.setAttribute("transform", about(EAR.x, EAR.y, `scale(${s})`));
          el.setAttribute("stroke-width", String(5 / s + 1));
        });
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [levelRef]);

  const happy = mode === "cheering";
  const sleeping = mode === "sleeping";
  const wave = `M ${EAR.x - 22} ${EAR.y - 20} Q ${EAR.x - 36} ${EAR.y} ${EAR.x - 22} ${EAR.y + 20}`;

  /** One eye: white, pupil (look/dilate), two catch-lights, a lid that slides down (clipped to the eye). */
  const eye = (e: EyeSpec, pupilRef: React.RefObject<SVGGElement | null>, lidRef: React.RefObject<SVGGElement | null>, clip: string) => {
    const pr = e.r * 0.58;
    const lidEdge = `M ${e.x + e.r + 4} ${e.y - e.r} Q ${e.x} ${e.y - e.r * 0.45} ${e.x - e.r - 4} ${e.y - e.r}`;
    return (
      <g>
        <circle cx={e.x} cy={e.y + 2} r={e.r + 1.5} fill={C.bodyShade} opacity=".22" />
        <circle cx={e.x} cy={e.y} r={e.r} fill="#fff" />
        <g clipPath={url(clip)}>
          <g ref={pupilRef}>
            <circle cx={e.x + 2} cy={e.y + 2} r={pr} fill={C.eye} />
            <circle cx={e.x + 2} cy={e.y + 2} r={pr * 0.55} fill="#0b111c" opacity=".55" />
            <circle cx={e.x + 2 + pr * 0.38} cy={e.y + 2 - pr * 0.42} r={pr * 0.36} fill="#fff" />
            <circle cx={e.x + 2 - pr * 0.42} cy={e.y + 2 + pr * 0.42} r={pr * 0.15} fill="#fff" opacity=".85" />
          </g>
          {/* soft shading at the top of the eyeball */}
          <path d={`M ${e.x - e.r} ${e.y - e.r * 0.15} A ${e.r} ${e.r} 0 0 1 ${e.x + e.r} ${e.y - e.r * 0.15} Q ${e.x} ${e.y - e.r * 0.75} ${e.x - e.r} ${e.y - e.r * 0.15} Z`} fill="#bccbe0" opacity=".35" />
          {/* lid: sits above the eye, slides down to blink */}
          <g ref={lidRef}>
            <path d={`M ${e.x - e.r - 4} ${e.y - e.r * 2.9} H ${e.x + e.r + 4} V ${e.y - e.r} Q ${e.x} ${e.y - e.r * 0.45} ${e.x - e.r - 4} ${e.y - e.r} Z`} fill={C.face} />
            <path d={lidEdge} stroke={C.eye} strokeWidth="3.2" fill="none" strokeLinecap="round" />
          </g>
        </g>
      </g>
    );
  };

  const bodyPath = "M150 148 C 216 148 240 214 236 264 C 232 308 198 334 150 334 C 102 334 68 308 64 264 C 60 214 84 148 150 148 Z";
  const headCircle = { cx: 160, cy: 104, r: 76 };

  return (
    <svg viewBox="0 0 300 360" className={className} style={{ overflow: "visible" }} role="img" aria-label="Plappi">
      <defs>
        <clipPath id={id("body")}><path d={bodyPath} /></clipPath>
        <clipPath id={id("head")}><circle {...headCircle} /></clipPath>
        <clipPath id={id("eyeL")}><circle cx={EYE_L.x} cy={EYE_L.y} r={EYE_L.r} /></clipPath>
        <clipPath id={id("eyeR")}><circle cx={EYE_R.x} cy={EYE_R.y} r={EYE_R.r} /></clipPath>
        <radialGradient id={id("earGlow")}>
          <stop offset="0%" stopColor="#fff7b0" stopOpacity="1" />
          <stop offset="55%" stopColor="#fff7b0" stopOpacity=".55" />
          <stop offset="100%" stopColor="#fff7b0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id("sheen")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity=".45" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* ---------- branch ---------- */}
      <ellipse ref={shadow} cx="150" cy="352" rx="78" ry="7" fill="#0b3d2a" opacity="0.16" />
      <path d="M22 334 Q 150 322 284 330 Q 290 338 284 344 Q 150 338 22 346 Q 14 340 22 334 Z" fill={C.wood} />
      <path d="M26 334 Q 150 323 280 330" stroke={C.woodLight} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M70 343 q 10 -2 18 1 M190 340 q 12 -2 22 1" stroke={C.woodDark} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M252 334 q 14 -18 32 -16" stroke={C.wood} strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M282 318 q 16 -14 14 4 q -10 8 -14 -4 Z" fill={C.leaf} />
      <path d="M270 322 q -2 -20 12 -16 q 2 12 -12 16 Z" fill="#5cc072" />

      <g ref={root}>
        {/* ---------- tail ---------- */}
        <g ref={tail}>
          <path d="M128 290 Q 92 330 70 364 Q 98 362 140 306 Z" fill={C.red} />
          <path d="M138 296 Q 112 342 104 372 Q 128 360 150 308 Z" fill={C.blue} />
          <path d="M150 300 Q 140 346 144 376 Q 162 356 164 306 Z" fill={C.yellow} />
          <path d="M138 296 Q 120 330 112 352" stroke="#fff" strokeOpacity=".25" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </g>

        {/* ---------- far wing (behind body) ---------- */}
        <g ref={farWing}>
          <path d="M202 186 C 238 196 256 248 246 296 C 242 312 234 322 226 326 C 214 312 204 296 198 280 C 188 252 186 212 202 186 Z" fill={C.wingShade} />
          <path d="M226 326 C 236 306 238 292 236 280 L 222 290 Z" fill={C.blue} opacity=".9" />
          <path d="M214 318 C 222 300 224 288 222 276 L 208 286 Z" fill={C.red} opacity=".9" />
        </g>

        {/* ---------- feet ---------- */}
        <g>
          {[[128, 330], [174, 330]].map(([x, y]) => (
            <g key={x}>
              <path d={`M ${x - 4} ${y - 14} q 4 -4 8 0 v 10 h -8 Z`} fill={C.footShade} />
              {[-11, 0, 11].map((dx) => (
                <ellipse key={dx} cx={x + dx} cy={y + 2} rx="6.5" ry="7.5" fill={C.foot} />
              ))}
              {[-11, 0, 11].map((dx) => (
                <path key={`n${dx}`} d={`M ${x + dx - 3} ${y + 7} q 3 3 6 0`} stroke={C.footShade} strokeWidth="2" fill="none" strokeLinecap="round" />
              ))}
            </g>
          ))}
        </g>

        {/* ---------- body ---------- */}
        <path d={bodyPath} fill={C.body} />
        <g clipPath={url("body")}>
          <ellipse cx="96" cy="300" rx="80" ry="70" fill={C.bodyShade} opacity=".55" />
          <ellipse cx="196" cy="190" rx="34" ry="44" fill={C.bodyLight} opacity=".45" />
          {/* belly */}
          <path d="M160 196 C 200 196 214 236 212 268 C 210 302 188 322 160 322 C 130 322 112 302 112 268 C 112 232 124 196 160 196 Z" fill={C.belly} />
          <path d="M112 280 C 120 316 150 326 172 322 C 140 316 120 300 112 280 Z" fill={C.bellyShade} />
          <g stroke={C.bellyShade} strokeWidth="3" fill="none" strokeLinecap="round">
            <path d="M146 236 q 8 6 16 0 M168 238 q 8 6 16 0" />
            <path d="M136 262 q 8 6 16 0 M158 264 q 8 6 16 0 M180 262 q 8 6 16 0" />
            <path d="M146 290 q 8 6 16 0 M168 290 q 8 6 16 0" />
          </g>
        </g>

        {/* ---------- head ---------- */}
        <g ref={head}>
          <g ref={crest}>
            <path d="M120 58 C 98 50 86 34 88 22 C 102 36 116 44 132 52 Z" fill="#ff7096" />
            <path d="M128 52 C 96 30 92 4 104 -6 C 112 18 130 34 146 46 Z" fill={C.red} />
            <path d="M142 44 C 120 10 128 -16 146 -22 C 146 6 152 26 158 42 Z" fill={C.orange} />
            <path d="M156 42 C 152 8 168 -12 186 -10 C 176 12 170 28 168 46 Z" fill={C.yellow} />
            <path d="M146 40 C 138 18 140 0 146 -12" stroke="#fff" strokeOpacity=".35" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
          <circle {...headCircle} fill={C.body} />
          <g clipPath={url("head")}>
            <ellipse cx="104" cy="160" rx="70" ry="56" fill={C.bodyShade} opacity=".5" />
            <ellipse cx="190" cy="48" rx="56" ry="34" fill={url("sheen")} />
          </g>

          {/* ear – appears while listening */}
          <g ref={ear} opacity="0">
            <circle ref={earGlow} cx={EAR.x} cy={EAR.y} r="30" fill={url("earGlow")} opacity="0" />
            <ellipse cx={EAR.x} cy={EAR.y} rx="11" ry="14" fill={C.wing} />
            <path d={`M ${EAR.x + 3} ${EAR.y - 7} q -8 1 -7 8 q 1 6 7 5`} stroke={C.wingShade} strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>

          {/* face mask */}
          <path d="M108 104 C 108 70 138 58 168 66 C 196 58 228 70 228 100 C 228 130 206 150 168 150 C 132 150 108 134 108 104 Z" fill={C.face} />

          {/* eyes */}
          {sleeping ? (
            <g stroke={C.eye} strokeWidth="5" fill="none" strokeLinecap="round">
              <path d={`M ${EYE_L.x - 15} ${EYE_L.y + 2} Q ${EYE_L.x} ${EYE_L.y + 14} ${EYE_L.x + 15} ${EYE_L.y + 2}`} />
              <path d={`M ${EYE_R.x - 13} ${EYE_R.y + 2} Q ${EYE_R.x} ${EYE_R.y + 12} ${EYE_R.x + 13} ${EYE_R.y + 2}`} />
              <path d={`M ${EYE_L.x - 15} ${EYE_L.y + 2} l -5 4 M ${EYE_R.x + 13} ${EYE_R.y + 2} l 5 4`} strokeWidth="3.5" />
            </g>
          ) : happy ? (
            <g stroke={C.eye} strokeWidth="7" fill="none" strokeLinecap="round">
              <path d={`M ${EYE_L.x - 15} ${EYE_L.y + 6} Q ${EYE_L.x} ${EYE_L.y - 14} ${EYE_L.x + 15} ${EYE_L.y + 6}`} />
              <path d={`M ${EYE_R.x - 13} ${EYE_R.y + 6} Q ${EYE_R.x} ${EYE_R.y - 12} ${EYE_R.x + 13} ${EYE_R.y + 6}`} />
            </g>
          ) : (
            <>
              {eye(EYE_L, pupilL, lidL, "eyeL")}
              {eye(EYE_R, pupilR, lidR, "eyeR")}
            </>
          )}

          {/* brows */}
          <g ref={brows} stroke={C.wing} strokeWidth="4.5" fill="none" strokeLinecap="round" opacity={sleeping ? 0 : 1}>
            <path d={`M ${EYE_L.x - 14} ${EYE_L.y - 38} Q ${EYE_L.x} ${EYE_L.y - 48} ${EYE_L.x + 13} ${EYE_L.y - 40}`} />
            <path d={`M ${EYE_R.x - 11} ${EYE_R.y - 35} Q ${EYE_R.x + 1} ${EYE_R.y - 44} ${EYE_R.x + 12} ${EYE_R.y - 36}`} />
          </g>

          {/* cheeks */}
          <ellipse cx="126" cy="136" rx="12" ry="7" fill="#ff86a6" opacity=".6" />
          <ellipse cx="214" cy="130" rx="10" ry="6" fill="#ff86a6" opacity=".6" />

          {/* beak: mouth, hinged lower beak, hooked upper beak */}
          <g ref={mouth}>
            <path d="M156 138 Q 176 168 198 138 Z" fill={C.mouth} />
            <ellipse cx="177" cy="150" rx="9" ry="5" fill={C.tongue} />
          </g>
          <g ref={lowerBeak}>
            <path d="M154 136 Q 176 160 200 136 Q 194 152 177 154 Q 160 152 154 136 Z" fill={C.beakShade} />
          </g>
          <path d="M150 124 C 150 108 166 104 178 106 C 198 108 210 122 206 140 C 204 152 196 160 188 164 C 190 152 186 144 176 142 C 162 140 150 136 150 124 Z" fill={C.beak} />
          <path d="M188 164 C 190 152 186 144 176 142 C 186 140 198 142 204 146 C 200 154 194 160 188 164 Z" fill={C.beakShade} />
          <path d="M160 116 C 168 110 182 110 192 116" stroke={C.beakLight} strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="166" cy="122" r="2" fill={C.beakShade} />
          <circle cx="184" cy="121" r="2" fill={C.beakShade} />
        </g>

        {/* ---------- near wing (above head so it can cup the ear) ---------- */}
        <g ref={wing}>
          <path d="M100 184 C 58 194 38 250 48 304 C 52 322 62 334 72 340 C 88 324 102 306 110 286 C 124 256 126 212 100 184 Z" fill={C.wing} />
          {/* coverts: lighter scalloped band */}
          <path d="M100 184 C 70 192 56 222 54 250 C 66 244 76 252 86 244 C 96 252 108 246 114 236 C 120 214 116 196 100 184 Z" fill={C.covert} />
          {/* flight feathers */}
          <path d="M72 340 C 64 318 62 300 66 284 L 84 294 C 82 310 78 326 72 340 Z" fill={C.yellow} />
          <path d="M80 334 C 78 312 80 294 86 280 L 100 292 C 96 308 90 322 80 334 Z" fill={C.blue} />
          <path d="M90 322 C 92 302 96 288 104 276 L 112 286 C 106 300 100 312 90 322 Z" fill={C.red} />
          <path d="M80 214 C 70 236 66 260 68 282" stroke={C.wingShade} strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />
          <path d="M98 220 C 92 242 90 262 92 280" stroke={C.wingShade} strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />
          <path d="M92 192 C 76 200 66 214 62 230" stroke="#fff" strokeOpacity=".3" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>

        {/* incoming sound waves */}
        <g ref={rings} stroke="#7c5cff" strokeWidth="5" fill="none" strokeLinecap="round">
          <path d={wave} opacity="0" />
          <path d={wave} opacity="0" />
          <path d={wave} opacity="0" />
        </g>
      </g>

      {sleeping && (
        <g fill="#7c5cff" fontFamily="ui-rounded, system-ui" fontWeight="800">
          <text x="226" y="40" fontSize="26" className="anim-floaty">z</text>
          <text x="248" y="14" fontSize="34" className="anim-floaty" style={{ animationDelay: ".6s" }}>Z</text>
        </g>
      )}
      {mode === "thinking" && (
        <g fill="#cbd5e1">
          <circle cx="238" cy="40" r="7" className="anim-floaty" />
          <circle cx="258" cy="18" r="10" className="anim-floaty" style={{ animationDelay: ".3s" }} />
          <circle cx="284" cy="-6" r="13" className="anim-floaty" style={{ animationDelay: ".6s" }} />
        </g>
      )}
    </svg>
  );
}
