// Generates Plappi's German voice lines once with OpenAI TTS into public/audio.
// Run: npm run gen:audio   (needs OPENAI_API_KEY in .env.local)
// Without it the app falls back to the browser's speechSynthesis (German voice).
import fs from "fs";
import path from "path";
import { config } from "dotenv";
config({ path: ".env.local" });
config();
import { allFixedLines, LINES } from "../src/content/de";
import { prisma } from "../src/lib/db";

const key = process.env.OPENAI_API_KEY;
const model = process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts";
const dir = path.join(process.cwd(), "public", "audio");
const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "");

async function tts(text: string, file: string) {
  const res = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model, voice: "coral", input: text, format: "mp3",
      instructions: "Du bist Plappi, ein fröhlicher, freundlicher Cartoon-Papagei, der mit Kindergartenkindern spricht. Sprich klar, langsam, warm und verspielt auf Deutsch.",
    }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  fs.writeFileSync(path.join(dir, file), Buffer.from(await res.arrayBuffer()));
}

async function main() {
  if (!key) {
    console.log("No OPENAI_API_KEY – skipping. The app will use speechSynthesis as fallback.");
    return;
  }
  fs.mkdirSync(dir, { recursive: true });
  const lines: Record<string, string> = { ...allFixedLines(), hello: "Hallo! Ich bin Plappi. Spielst du mit mir?" };
  const kids = await prisma.child.findMany({ select: { firstName: true } }).catch(() => []);
  kids.forEach((k) => (lines[`hello_${slug(k.firstName)}`] = LINES.hello(k.firstName)));
  const done: string[] = [];
  for (const [id, text] of Object.entries(lines)) {
    process.stdout.write(`${id} … `);
    try {
      await tts(text, `${id}.mp3`);
      done.push(id);
      console.log("ok");
    } catch (e) {
      console.log("failed", e);
    }
  }
  fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify(done, null, 0));
  console.log(`Wrote ${done.length} files + manifest.json`);
  await prisma.$disconnect();
}
main();
