"use client";
import { useMemo } from "react";

const COLORS = ["#ff4d6d", "#ffd23f", "#4f8cff", "#2ecc71", "#a855f7", "#ff9f1c"];
const SHAPES = ["★", "●", "■", "▲", "♥"];

/** A one-shot confetti burst. Change `burst` (e.g. a counter) to fire again. */
export function Confetti({ burst, count = 36 }: { burst: number; count?: number }) {
  const pieces = useMemo(
    () => Array.from({ length: count }, (_, i) => ({
      left: Math.random() * 100,
      dx: `${(Math.random() - 0.5) * 30}vw`,
      dur: 1.6 + Math.random() * 1.4,
      delay: Math.random() * 0.35,
      size: 14 + Math.random() * 18,
      color: COLORS[i % COLORS.length],
      shape: SHAPES[i % SHAPES.length],
    })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [burst, count]
  );
  if (!burst) return null;
  return (
    <div key={burst} className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden>
      {pieces.map((p, i) => (
        <span key={i} className="absolute top-0 font-bold"
          style={{ left: `${p.left}%`, color: p.color, fontSize: p.size, ["--dx" as string]: p.dx, animation: `confetti-fall ${p.dur}s cubic-bezier(.3,.6,.5,1) ${p.delay}s both` }}>
          {p.shape}
        </span>
      ))}
    </div>
  );
}
