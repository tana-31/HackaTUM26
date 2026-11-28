"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type RefObject } from "react";
import type { Story } from "@/content/de";
import { content, type ContentLang } from "@/content";
import { Plappi, type PlappiMode } from "@/components/Plappi";
import { AudioEngine } from "./audioEngine";
import { Backdrop } from "./Backdrop";
import { Confetti } from "./Confetti";
import { ExitCorner } from "./ExitCorner";
import { ProgressTrail } from "./ProgressTrail";
import { StickerAlbum } from "./StickerAlbum";

type Phase = "wake" | "hello" | "play" | "reward" | "return" | "leaving";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "");

class Aborted extends Error {}

export function ChildGame({ sessionId, firstName, stickersBefore, lang }: { sessionId: string; firstName: string; stickersBefore: number; lang: ContentLang }) {
  const { ECHO_ITEMS, LINES, PRACTICE_SENTENCE, STORIES, speechLang } = content(lang);
  const TOTAL_STARS = ECHO_ITEMS.length + STORIES.length * 3;
  const router = useRouter();
  const engine = useRef<AudioEngine | null>(null);
  const aborted = useRef(false);
  const uploads = useRef<Promise<unknown>[]>([]);
  const [phase, setPhase] = useState<Phase>("wake");
  const [mode, setMode] = useState<PlappiMode>("sleeping");
  const [picture, setPicture] = useState<{ story: Story; idx: number } | null>(null);
  const [listening, setListening] = useState(false);
  const [stars, setStars] = useState(0);
  const [burst, setBurst] = useState(0);
  const [showStart, setShowStart] = useState(false);
  const levelRef = useRef(0);

  // keep Plappi's level ref pointed at the engine's live level
  useEffect(() => {
    // React dev mode mounts effects twice: reset the abort flag on every mount
    aborted.current = false;
    let raf = 0;
    const tick = () => {
      levelRef.current = engine.current?.level.current ?? 0;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      aborted.current = true;
      engine.current?.dispose();
    };
  }, []);

  const check = () => {
    if (aborted.current) throw new Aborted();
  };

  const say = async (id: string, text: string) => {
    check();
    setMode("talking");
    await engine.current!.speak(id, text);
    check();
    setMode("idle");
    await sleep(150);
  };

  const cheer = async () => {
    check();
    const i = Math.floor(Math.random() * LINES.cheers.length);
    setMode("cheering");
    setBurst((b) => b + 1);
    await engine.current!.speak(`cheer${i}`, LINES.cheers[i]);
    await sleep(700);
    check();
    setMode("idle");
  };

  const listen = async () => {
    check();
    setMode("listening");
    setListening(true);
    let res: Awaited<ReturnType<AudioEngine["record"]>>;
    try {
      res = await engine.current!.record();
    } catch (e) {
      // never let a recording problem freeze the game – just move on
      console.warn("recording failed", e);
      res = { blob: null, ext: "webm", durationMs: 0, spoke: true, manual: true };
    }
    setListening(false);
    check();
    return res;
  };

  const upload = (task: "ECHO" | "STORY", itemId: string, res: Awaited<ReturnType<AudioEngine["record"]>>, noAnswer: boolean) => {
    const form = new FormData();
    form.append("sessionId", sessionId);
    form.append("task", task);
    form.append("itemId", itemId);
    form.append("durationMs", String(res.durationMs));
    form.append("noAnswer", String(noAnswer));
    form.append("ext", res.ext);
    if (res.blob && !noAnswer) form.append("audio", res.blob, `${itemId}.${res.ext}`);
    // upload right away in the background – a crash loses at most one answer
    const p = fetch("/api/responses", { method: "POST", body: form }).catch((e) => console.warn("upload failed", e));
    uploads.current.push(p);
  };

  const answer = async (task: "ECHO" | "STORY", itemId: string, scored: boolean) => {
    let res = await listen();
    // nothing heard for 10 s (and no "Fertig" tap): Plappi encourages once, then moves on
    if (!res.spoke && !res.manual) {
      await say("encourage", LINES.encourage);
      res = await listen();
    }
    if (scored) {
      upload(task, itemId, res, !res.spoke && !res.manual);
      setStars((s) => s + 1);
    }
    await cheer();
  };

  const runGame = async () => {
    try {
      setPhase("play");
      await say("echoIntro", LINES.echoIntro);
      // practice sentence (not scored)
      await say(PRACTICE_SENTENCE.id, PRACTICE_SENTENCE.text);
      await answer("ECHO", PRACTICE_SENTENCE.id, false);
      for (const item of ECHO_ITEMS) {
        await say(item.id, item.text);
        await answer("ECHO", item.id, true);
      }
      await say("storyIntro", LINES.storyIntro);
      for (const story of STORIES) {
        setPicture({ story, idx: 0 });
        await sleep(500);
        await say(`${story.id}-open`, story.opening);
        setPicture({ story, idx: 1 });
        await sleep(500);
        await say("next1", LINES.next1);
        await answer("STORY", `${story.id}-2`, true);
        setPicture({ story, idx: 2 });
        await sleep(500);
        await say("next2", LINES.next2);
        await answer("STORY", `${story.id}-3`, true);
        await say(`${story.id}-feel`, story.feelingQuestion);
        await answer("STORY", `${story.id}-F`, true);
      }
      setPicture(null);
      setPhase("reward");
      setMode("cheering");
      setBurst((b) => b + 1);
      await sleep(1600);
      setBurst((b) => b + 1);
      await say("bye", LINES.bye);
      setMode("cheering");
      await sleep(3200);
      check();
      setMode("idle");
      setPhase("return");
    } catch (e) {
      if (!(e instanceof Aborted)) console.error(e);
    }
  };

  const wake = async () => {
    document.documentElement.requestFullscreen?.().catch(() => {});
    const eng = new AudioEngine(speechLang);
    engine.current = eng;
    await eng.init();
    setPhase("hello");
    setMode("cheering");
    setBurst((b) => b + 1);
    await sleep(900);
    try {
      await say(`hello_${slug(firstName)}`, LINES.hello(firstName));
    } catch {}
    setShowStart(true);
  };

  const unlock = async () => {
    aborted.current = true;
    engine.current?.dispose();
    setPhase("leaving");
    await Promise.allSettled(uploads.current);
    router.push(`/session/${sessionId}/finish`);
  };

  const storyMode = phase === "play" && picture;

  return (
    <div className="child-mode fixed inset-0 overflow-hidden">
      <Backdrop mood={phase === "return" ? "calm" : "day"} />
      <Confetti burst={burst} count={phase === "reward" ? 70 : 34} />
      <ExitCorner onUnlock={unlock} highlight={phase === "return"} lang={lang} />

      {phase === "play" && (
        <div className="absolute left-1/2 top-4 z-10 -translate-x-1/2">
          <ProgressTrail total={TOTAL_STARS} done={stars} />
        </div>
      )}

      {/* ---------- Wake up Plappi ---------- */}
      {phase === "wake" && (
        <div className="relative z-10 flex h-full flex-col items-center justify-center gap-4">
          <div className="w-[min(46vh,420px)] anim-floaty"><Plappi mode="sleeping" levelRef={levelRef} /></div>
          <button onClick={wake} aria-label={lang === "de" ? "Plappi aufwecken" : "Wake Plappi up"} data-testid="wake"
            className="relative grid h-32 w-32 place-items-center rounded-full bg-gradient-to-b from-amber-300 to-orange-400 text-6xl shadow-[0_10px_0_#c2410c] active:translate-y-2 active:shadow-[0_4px_0_#c2410c]">
            <span className="absolute inset-0 rounded-full bg-amber-300" style={{ animation: "pulse-ring 1.6s ease-out infinite" }} />
            <span className="relative anim-wiggle">👋</span>
          </button>
        </div>
      )}

      {/* ---------- Hello ---------- */}
      {phase === "hello" && (
        <div className="relative z-10 flex h-full flex-col items-center justify-center gap-6">
          <div className="relative w-[min(52vh,460px)]">
            <Plappi mode={mode} levelRef={levelRef} />
            {mode === "talking" && <SpeechBubble />}
            {mode === "listening" && <ListeningBubble levelRef={levelRef} />}
          </div>
          <div className="h-36">
            {showStart && (
              <button onClick={runGame} aria-label="Start"
                className="anim-bounce-in relative grid h-36 w-36 place-items-center rounded-full bg-gradient-to-b from-lime-400 to-green-500 shadow-[0_12px_0_#15803d] active:translate-y-2 active:shadow-[0_5px_0_#15803d]">
                <span className="absolute inset-0 rounded-full bg-lime-300" style={{ animation: "pulse-ring 1.6s ease-out infinite" }} />
                <svg viewBox="0 0 24 24" width="72" height="72" className="relative ml-2"><path d="M7 4.5v15l12.5-7.5z" fill="#fff" stroke="#fff" strokeWidth="2" strokeLinejoin="round" /></svg>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ---------- Echo + Stories ---------- */}
      {phase === "play" && (
        <div className={`relative z-10 flex h-full items-center ${storyMode ? "justify-between gap-6 px-[4vw] pt-16" : "justify-center"}`}>
          <div className={`relative shrink-0 transition-all duration-700 ${storyMode ? "w-[min(34vw,48vh)]" : "w-[min(58vh,520px)]"}`}>
            <Plappi mode={mode} levelRef={levelRef} />
            {mode === "talking" && <SpeechBubble />}
            {mode === "listening" && <ListeningBubble levelRef={levelRef} />}
          </div>
          {storyMode && picture && (
            <div className="flex flex-1 flex-col items-center gap-4">
              <div key={`${picture.story.id}-${picture.idx}`} className="anim-slide-in overflow-hidden rounded-[2rem] border-8 border-white bg-white shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={picture.story.pictures[picture.idx]} alt="" className="block aspect-[4/3] h-auto max-h-[calc(100vh-300px)] w-[56vw] max-w-full object-contain" style={{ maxWidth: "calc((100vh - 300px) * 4 / 3)" }} draggable={false} />
              </div>
              <div className="flex gap-3">
                {[0, 1, 2].map((i) => (
                  <span key={i} className={`h-4 rounded-full transition-all duration-500 ${i === picture.idx ? "w-12 bg-violet-500" : i < picture.idx ? "w-4 bg-violet-300" : "w-4 bg-white/80"}`} />
                ))}
              </div>
            </div>
          )}
          {/* Fertig button */}
          <div className={`absolute ${storyMode ? "bottom-[3vh] left-[calc(4vw+min(34vw,48vh)+3vw)]" : "bottom-[14vh] right-[14vw]"} transition-all`}>
            {listening && (
              <button onClick={() => { setListening(false); engine.current?.finish(); }} aria-label={lang === "de" ? "Fertig" : "Done"} data-testid="done"
                className="anim-bounce-in relative grid h-28 w-28 place-items-center rounded-full bg-gradient-to-b from-lime-400 to-green-500 shadow-[0_10px_0_#15803d] active:translate-y-2 active:shadow-[0_4px_0_#15803d]">
                <span className="absolute inset-0 rounded-full bg-lime-300/70" style={{ animation: "pulse-ring 1.8s ease-out infinite" }} />
                <svg viewBox="0 0 24 24" width="60" height="60" className="relative"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ---------- Reward ---------- */}
      {phase === "reward" && (
        <div className="relative z-10 flex h-full items-center justify-center gap-[4vw] px-8">
          <div className="relative w-[min(36vw,52vh)]">
            <Plappi mode={mode} levelRef={levelRef} />
            {mode === "talking" && <SpeechBubble />}
            {mode === "listening" && <ListeningBubble levelRef={levelRef} />}
          </div>
          <div className="anim-bounce-in"><StickerAlbum earned={stickersBefore + 1} /></div>
        </div>
      )}

      {/* ---------- Please return the tablet ---------- */}
      {(phase === "return" || phase === "leaving") && (
        <div className="relative z-10 flex h-full flex-col items-center justify-center gap-6 text-center">
          <div className="w-[min(40vh,360px)] anim-floaty"><Plappi mode={phase === "leaving" ? "thinking" : "idle"} levelRef={levelRef} /></div>
          <div className="flex items-center gap-6 text-7xl" aria-hidden>
            <span className="anim-wiggle">📱</span>
            <span className="text-violet-400">➜</span>
            <span>🧑‍🏫</span>
          </div>
          <p className="text-3xl font-bold text-violet-900/80">{lang === "de" ? "Bitte gib das Tablet zurück" : "Please give the tablet back"}</p>
        </div>
      )}
    </div>
  );
}

/** Little speech bubble with bouncing notes while Plappi talks. */
function SpeechBubble() {
  return (
    <div className="anim-pop absolute -right-6 top-[2%] flex gap-1 rounded-full bg-white px-4 py-2 text-2xl text-violet-500 shadow-lg" aria-hidden>
      {["♪", "♫", "♪"].map((n, i) => (
        <span key={i} style={{ display: "inline-block", animation: `floaty .7s ease-in-out ${i * 0.15}s infinite` }}>{n}</span>
      ))}
    </div>
  );
}

/**
 * While Plappi listens: a bubble with an ear and bars that dance with the child's own voice,
 * so the child can *see* that Plappi hears them.
 */
function ListeningBubble({ levelRef }: { levelRef: RefObject<number> }) {
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const earRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let raf = 0;
    let smooth = 0;
    const tick = (now: number) => {
      const raw = Math.max(0, Math.min(1, levelRef.current ?? 0));
      smooth += (raw - smooth) * (raw > smooth ? 0.5 : 0.15);
      const t = now / 1000;
      bars.current.forEach((b, i) => {
        if (!b) return;
        const shape = [0.55, 0.85, 1, 0.85, 0.55][i];
        const wobble = 0.5 + 0.5 * Math.sin(t * (9 + i * 1.7) + i * 1.3);
        const h = 0.16 + Math.min(1, smooth * 1.8) * shape * (0.55 + 0.45 * wobble);
        b.style.transform = `scaleY(${h})`;
        b.style.opacity = String(0.45 + Math.min(0.55, smooth * 1.5));
      });
      if (earRef.current) earRef.current.style.transform = `scale(${1 + Math.min(0.35, smooth * 0.6)}) rotate(${Math.sin(t * 3) * 6}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [levelRef]);
  return (
    <div className="anim-pop absolute -left-12 -top-2 flex items-center gap-2 rounded-full bg-white/95 py-2 pl-3 pr-4 shadow-lg ring-4 ring-violet-200/70" aria-hidden>
      <span ref={earRef} className="inline-block text-3xl will-change-transform">👂</span>
      <span className="flex h-10 items-center gap-1">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} ref={(el) => { bars.current[i] = el; }} className="block h-10 w-2.5 origin-center rounded-full bg-gradient-to-b from-violet-400 to-fuchsia-500 will-change-transform" style={{ transform: "scaleY(.16)" }} />
        ))}
      </span>
    </div>
  );
}
