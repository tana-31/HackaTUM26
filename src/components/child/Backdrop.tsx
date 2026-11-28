"use client";
// Soft pastel sky with drifting clouds, a smiling sun, floating bubbles and grass.

function Cloud({ top, scale, dur, delay }: { top: string; scale: number; dur: number; delay: number }) {
  return (
    <svg viewBox="0 0 120 60" className="absolute" style={{ top, width: 160 * scale, animation: `drift ${dur}s linear ${delay}s infinite`, left: 0, opacity: 0.9 }}>
      <g fill="#fff">
        <ellipse cx="40" cy="38" rx="30" ry="18" />
        <ellipse cx="70" cy="30" rx="28" ry="22" />
        <ellipse cx="92" cy="40" rx="22" ry="15" />
        <rect x="18" y="38" width="90" height="16" rx="8" />
      </g>
    </svg>
  );
}

export function Backdrop({ mood = "day" }: { mood?: "day" | "calm" }) {
  const bubbles = [8, 18, 30, 47, 62, 74, 86, 94];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className={`absolute inset-0 ${mood === "calm" ? "bg-gradient-to-b from-indigo-100 via-violet-50 to-rose-50" : "bg-gradient-to-b from-sky-200 via-sky-100 to-amber-50"}`} />
      {/* sun */}
      <div className="absolute right-[6%] top-[5%] anim-floaty">
        <svg viewBox="0 0 120 120" width="120">
          <g style={{ transformOrigin: "60px 60px", animation: "spin 24s linear infinite" }}>
            {Array.from({ length: 12 }).map((_, i) => (
              <rect key={i} x="57" y="2" width="6" height="18" rx="3" fill="#ffd23f" transform={`rotate(${i * 30} 60 60)`} />
            ))}
          </g>
          <circle cx="60" cy="60" r="32" fill="#ffdd57" />
          <circle cx="50" cy="56" r="3.5" fill="#7a4b00" /><circle cx="70" cy="56" r="3.5" fill="#7a4b00" />
          <path d="M48 68 q12 10 24 0" stroke="#7a4b00" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="44" cy="66" r="4" fill="#ff9f8a" opacity=".6" /><circle cx="76" cy="66" r="4" fill="#ff9f8a" opacity=".6" />
        </svg>
      </div>
      <Cloud top="8%" scale={1} dur={60} delay={-10} />
      <Cloud top="20%" scale={0.7} dur={80} delay={-45} />
      <Cloud top="4%" scale={0.55} dur={95} delay={-70} />
      {bubbles.map((x, i) => (
        <span key={i} className="absolute rounded-full border-2 border-white/70 bg-white/25"
          style={{ left: `${x}%`, bottom: -40, width: 18 + (i % 3) * 12, height: 18 + (i % 3) * 12, animation: `bubble ${12 + (i % 4) * 3}s ease-in ${-i * 2.3}s infinite` }} />
      ))}
      {/* hills */}
      <svg viewBox="0 0 1200 200" preserveAspectRatio="none" className="absolute bottom-0 h-[22%] w-full">
        <path d="M0 120 Q 200 40 420 110 T 820 100 T 1200 90 V200 H0 Z" fill="#b8eaa0" />
        <path d="M0 160 Q 300 90 600 150 T 1200 140 V200 H0 Z" fill="#9ddc85" />
      </svg>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        @keyframes bubble { 0% { transform: translateY(0) translateX(0); opacity: 0 } 10% { opacity: .9 } 50% { transform: translateY(-55vh) translateX(20px) } 100% { transform: translateY(-115vh) translateX(-10px); opacity: 0 } }
      `}</style>
    </div>
  );
}
