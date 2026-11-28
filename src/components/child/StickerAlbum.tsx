"use client";
export const STICKERS = ["🦁", "🐸", "🦄", "🐙", "🚀", "🌈", "🍓", "🐢", "🦋", "⭐", "🐳", "🍦"];
const BG = ["bg-rose-200", "bg-lime-200", "bg-fuchsia-200", "bg-orange-200", "bg-sky-200", "bg-yellow-200", "bg-red-200", "bg-emerald-200", "bg-violet-200", "bg-amber-200", "bg-cyan-200", "bg-pink-200"];

/** Sticker album: `earned` stickers, the newest one spins in with a shine. */
export function StickerAlbum({ earned }: { earned: number }) {
  const n = Math.min(earned, STICKERS.length);
  return (
    <div className="grid grid-cols-6 gap-3 rounded-[2rem] border-4 border-white bg-amber-50/90 p-5 shadow-xl">
      {STICKERS.map((s, i) => {
        const has = i < n;
        const isNew = i === n - 1;
        return (
          <div key={i} className={`relative grid h-20 w-20 place-items-center overflow-hidden rounded-full border-4 ${has ? `border-white ${BG[i]} shadow-md` : "border-dashed border-amber-200 bg-white/50"} ${isNew ? "anim-sticker" : ""}`}
            style={isNew ? { animationDelay: ".5s" } : undefined}>
            {has && <span className="text-5xl">{s}</span>}
            {isNew && <span className="absolute inset-y-0 w-6 bg-white/70" style={{ animation: "shine 1.4s ease-in-out 1.6s 2" }} />}
          </div>
        );
      })}
    </div>
  );
}
