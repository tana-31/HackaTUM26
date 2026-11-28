"use client";
// Plappi's voice (pre-generated files or speechSynthesis) + mic recording with silence detection.
// One AudioContext; analysers feed a shared `level` ref that drives Plappi's beak / listening rings.

export type RecordResult = { blob: Blob | null; ext: string; durationMs: number; spoke: boolean; manual: boolean };

const MIME_CANDIDATES: [string, string][] = [
  ["audio/webm;codecs=opus", "webm"],
  ["audio/webm", "webm"],
  ["audio/mp4", "mp4"],
  ["audio/aac", "m4a"],
  ["audio/ogg;codecs=opus", "ogg"],
];

export class AudioEngine {
  level = { current: 0 };
  micOk = false;
  private ctx: AudioContext | null = null;
  private outAnalyser: AnalyserNode | null = null;
  private micAnalyser: AnalyserNode | null = null;
  private stream: MediaStream | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private manifest = new Set<string>();
  private voice: SpeechSynthesisVoice | null = null;
  private stopRecording: (() => void) | null = null;
  private cancelled = false;
  private buf = new Float32Array(2048);
  private recorderBroken = false;

  /** speechLang: BCP-47 tag for Plappi's fallback voice, e.g. "en-GB" or "de-DE" */
  constructor(private speechLang: string = "en-GB") {}

  /** Must be called from a user gesture (tap). */
  async init() {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    await this.ctx.resume();

    this.audioEl = new Audio();
    this.audioEl.crossOrigin = "anonymous";
    this.audioEl.preload = "auto";
    const src = this.ctx.createMediaElementSource(this.audioEl);
    this.outAnalyser = this.ctx.createAnalyser();
    this.outAnalyser.fftSize = 1024;
    src.connect(this.outAnalyser);
    this.outAnalyser.connect(this.ctx.destination);

    try {
      const res = await fetch("/audio/manifest.json", { cache: "no-store" });
      if (res.ok) (await res.json()).forEach((id: string) => this.manifest.add(id));
    } catch {}

    this.pickVoice();
    if (typeof speechSynthesis !== "undefined") speechSynthesis.onvoiceschanged = () => this.pickVoice();

    await this.openMic();
  }

  private pickVoice() {
    if (typeof speechSynthesis === "undefined") return;
    const base = this.speechLang.slice(0, 2).toLowerCase();
    const all = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(base));
    // prefer the exact region (en-GB before en-US), then friendly-sounding voices
    const voices = [...all.filter((v) => v.lang.toLowerCase() === this.speechLang.toLowerCase()), ...all];
    const pref = base === "de"
      ? ["Anna", "Google Deutsch", "Helena", "Petra", "Marlene", "Katja"]
      : ["Samantha", "Karen", "Serena", "Kate", "Google UK English Female", "Martha", "Moira", "Tessa", "Google US English", "Daniel"];
    this.voice = pref.map((p) => voices.find((v) => v.name.includes(p))).find(Boolean) ?? voices[0] ?? null;
  }

  private rms(an: AnalyserNode): number {
    an.getFloatTimeDomainData(this.buf);
    let s = 0;
    for (let i = 0; i < an.fftSize; i++) s += this.buf[i] * this.buf[i];
    return Math.sqrt(s / an.fftSize);
  }

  /** Speak a line: plays /audio/{id}.mp3 if generated, else browser speechSynthesis. */
  async speak(id: string, text: string): Promise<void> {
    this.cancelled = false;
    if (this.manifest.has(this.fileId(id)) && this.audioEl && this.outAnalyser) {
      const ok = await this.playFile(`/audio/${this.fileId(id)}.mp3`);
      if (ok) return;
    }
    await this.speakSynth(text);
  }

  /** German files keep their old names; other languages are prefixed, e.g. en_echoIntro */
  private fileId(id: string) {
    return this.speechLang.startsWith("de") ? id : `${this.speechLang.slice(0, 2)}_${id}`;
  }

  private playFile(url: string): Promise<boolean> {
    return new Promise((resolve) => {
      const el = this.audioEl!;
      let raf = 0;
      const done = (ok: boolean) => {
        cancelAnimationFrame(raf);
        this.level.current = 0;
        el.onended = el.onerror = null;
        resolve(ok);
      };
      el.onended = () => done(true);
      el.onerror = () => done(false);
      el.src = url;
      const tick = () => {
        this.level.current = Math.min(1, this.rms(this.outAnalyser!) * 5.5);
        raf = requestAnimationFrame(tick);
      };
      el.play().then(() => (raf = requestAnimationFrame(tick))).catch(() => done(false));
    });
  }

  private speakSynth(text: string): Promise<void> {
    return new Promise((resolve) => {
      if (typeof speechSynthesis === "undefined") {
        setTimeout(resolve, 600 + text.length * 55);
        return;
      }
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = this.speechLang;
      if (this.voice) u.voice = this.voice;
      u.pitch = 1.45;
      u.rate = 0.92;
      // No audio stream to analyse for speechSynthesis: simulate a speech-like envelope (syllable rhythm + word boundaries).
      let raf = 0;
      let boost = 0;
      const t0 = performance.now();
      const tick = (now: number) => {
        const t = (now - t0) / 1000;
        const syl = Math.abs(Math.sin(t * 11.5)) * (0.55 + 0.45 * Math.abs(Math.sin(t * 3.1 + 1)));
        boost *= 0.88;
        this.level.current = Math.min(1, 0.12 + syl * 0.6 + boost);
        raf = requestAnimationFrame(tick);
      };
      u.onboundary = () => (boost = 0.35);
      u.onstart = () => (raf = requestAnimationFrame(tick));
      let finished = false;
      const end = () => {
        if (finished) return;
        finished = true;
        cancelAnimationFrame(raf);
        this.level.current = 0;
        clearTimeout(safety);
        resolve();
      };
      u.onend = end;
      u.onerror = end;
      // safety net: some browsers never fire onend
      const safety = setTimeout(end, 1500 + text.length * 110);
      speechSynthesis.speak(u);
    });
  }

  /**
   * Record one answer. Stops after 3 s of silence (once speech started), after `noSpeechMs`
   * without any speech, after 20 s max, or when finish() is called (the "Fertig" button).
   */
  async record(opts: { noSpeechMs?: number; maxMs?: number; silenceMs?: number } = {}): Promise<RecordResult> {
    const noSpeechMs = opts.noSpeechMs ?? 10000;
    const maxMs = opts.maxMs ?? 20000;
    const silenceMs = opts.silenceMs ?? 3000;
    this.cancelled = false;

    // re-open the mic if the track was ended (device switched, permission changed, …)
    if (this.micOk && !this.streamAlive()) await this.openMic();
    if (!this.micOk || !this.stream || !this.micAnalyser) return this.simulateListen();

    // Start a recorder. Some browsers report a format as supported but then refuse to start,
    // so try each format, then the browser default, then re-open the mic once.
    let started = this.recorderBroken ? null : this.startRecorder();
    if (!started && !this.recorderBroken && (await this.openMic())) started = this.startRecorder();
    if (!started && !this.recorderBroken) {
      this.recorderBroken = true; // don't retry on every sentence
      console.warn("MediaRecorder could not start – listening without saving audio");
    }
    const rec = started?.rec ?? null;
    const chunks = started?.chunks ?? [];
    const ext = started?.ext ?? "webm";

    return new Promise((resolve) => {
      const t0 = performance.now();
      let lastVoice = t0;
      let voicedMs = 0;
      let spoke = false;
      let lastTick = t0;
      let noise = 0.008;
      let stopped = false;
      let manual = false;

      const stop = () => {
        if (stopped) return;
        stopped = true;
        clearInterval(iv);
        this.level.current = 0;
        this.stopRecording = null;
        const done = () => {
          const blob = chunks.length ? new Blob(chunks, { type: rec?.mimeType || "audio/webm" }) : null;
          resolve({ blob, ext, durationMs: Math.round(performance.now() - t0), spoke, manual });
        };
        if (rec && rec.state !== "inactive") {
          rec.onstop = done;
          try { rec.stop(); } catch { done(); }
        } else done();
      };

      const iv = setInterval(() => {
        const now = performance.now();
        const dt = now - lastTick;
        lastTick = now;
        const r = this.rms(this.micAnalyser!);
        // adaptive noise floor during the first moments / quiet periods
        if (!spoke && now - t0 < 600) noise = Math.max(noise, r * 1.2);
        const thr = Math.max(0.018, noise * 2.2);
        const voiced = r > thr;
        this.level.current = Math.min(1, Math.max(0, (r - noise) * 9));
        if (voiced) {
          voicedMs += dt;
          lastVoice = now;
          if (voicedMs > 180) spoke = true;
        }
        const elapsed = now - t0;
        if (this.cancelled) stop();
        else if (spoke && now - lastVoice > silenceMs) stop();
        else if (!spoke && elapsed > noSpeechMs) stop();
        else if (elapsed > maxMs) stop();
      }, 60);

      this.stopRecording = () => { manual = true; stop(); };
    });
  }

  private streamAlive() {
    return !!this.stream && this.stream.getAudioTracks().some((t) => t.readyState === "live");
  }

  /** (Re)open the microphone and connect it to the analyser. */
  private async openMic(): Promise<boolean> {
    if (!this.ctx) return false;
    try {
      this.stream?.getTracks().forEach((t) => t.stop());
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      const mic = this.ctx.createMediaStreamSource(this.stream);
      this.micAnalyser = this.ctx.createAnalyser();
      this.micAnalyser.fftSize = 2048;
      mic.connect(this.micAnalyser);
      this.micOk = true;
      return true;
    } catch (e) {
      console.warn("Mic not available – continuing without recording", e);
      this.micOk = false;
      return false;
    }
  }

  /** Try each recording format until one starts. Returns null if none works. */
  private startRecorder(): { rec: MediaRecorder; chunks: Blob[]; ext: string } | null {
    if (typeof MediaRecorder === "undefined" || !this.stream) return null;
    const options: [string, string][] = [
      ...MIME_CANDIDATES.filter(([m]) => { try { return MediaRecorder.isTypeSupported(m); } catch { return false; } }),
      ["", "webm"], // browser default
    ];
    for (const [mime, ext] of options) {
      try {
        const rec = new MediaRecorder(this.stream, mime ? { mimeType: mime } : undefined);
        const chunks: Blob[] = [];
        rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
        rec.start(250);
        const type = rec.mimeType || mime;
        return { rec, chunks, ext: type.includes("mp4") ? "mp4" : type.includes("ogg") ? "ogg" : type.includes("aac") ? "m4a" : ext };
      } catch (e) {
        console.warn(`MediaRecorder failed with "${mime || "default"}"`, e);
      }
    }
    return null;
  }

  /** No mic: simulate a listening level and wait for "Fertig" (or 8 s). */
  private simulateListen(): Promise<RecordResult> {
    return new Promise((resolve) => {
      const t0 = performance.now();
      let raf = 0;
      let manual = false;
      const tick = (now: number) => {
        this.level.current = 0.25 + Math.abs(Math.sin(now / 180)) * 0.35;
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      const finish = () => {
        cancelAnimationFrame(raf);
        clearTimeout(timer);
        this.level.current = 0;
        this.stopRecording = null;
        resolve({ blob: null, ext: "webm", durationMs: Math.round(performance.now() - t0), spoke: true, manual });
      };
      const timer = setTimeout(finish, 8000);
      this.stopRecording = () => { manual = true; finish(); };
    });
  }

  /** "Fertig" button */
  finish() {
    this.stopRecording?.();
  }

  cancel() {
    this.cancelled = true;
    this.stopRecording?.();
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.onended?.(new Event("ended"));
    }
  }

  dispose() {
    this.cancel();
    this.stream?.getTracks().forEach((t) => t.stop());
    this.ctx?.close().catch(() => {});
  }
}
