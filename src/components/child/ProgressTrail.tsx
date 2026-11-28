"use client";
// Non-text progress: a trail of stars that light up one by one.
export function ProgressTrail({ total, done }: { total: number; done: number }) {
  return (
    <div className="flex items-center gap-1.5 rounded-full bg-white/60 px-4 py-2 shadow-sm backdrop-blur" aria-hidden>
      {Array.from({ length: total }).map((_, i) => {
        const lit = i < done;
        return (
          <span key={i} className={`grid place-items-center transition-all duration-500 ${lit ? "anim-pop" : ""}`} style={{ width: 30, height: 30 }}>
            <svg viewBox="0 0 24 24" width={lit ? 30 : 22} height={lit ? 30 : 22}>
              <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z" fill={lit ? "#ffcc00" : "#ffffff"} stroke={lit ? "#f59e0b" : "#cbd5e1"} strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
          </span>
        );
      })}
    </div>
  );
}
