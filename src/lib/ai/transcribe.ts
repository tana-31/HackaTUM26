import { env } from "@/lib/env";

const PROMPTS: Record<string, string> = {
  en: "A preschool child is speaking. Transcribe exactly what is said, word for word, including grammatical errors, broken-off words and repetitions. Do not correct anything. Do not add anything.",
  de: "Ein Kind im Kindergartenalter spricht. Transkribiere wortwörtlich genau das, was gesagt wird, inklusive grammatischer Fehler, abgebrochener Wörter und Wiederholungen. Korrigiere nichts. Ergänze nichts.",
};

async function call(model: string, file: Blob, filename: string, lang: string): Promise<string> {
  const form = new FormData();
  form.append("file", file, filename);
  form.append("model", model);
  form.append("language", lang === "de" ? "de" : "en");
  form.append("prompt", PROMPTS[lang] ?? PROMPTS.en);
  form.append("response_format", "json");
  const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.openaiKey}` },
    body: form,
  });
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${await res.text()}`);
  const json = (await res.json()) as { text: string };
  return json.text.trim();
}

/** OpenAI transcription with fallback model. Throws if both fail. */
export async function transcribeAudio(file: Blob, filename: string, lang: string = "de"): Promise<string> {
  try {
    return await call(env.transcribeModel, file, filename, lang);
  } catch (e) {
    console.warn("[transcribe] primary model failed, trying whisper-1", e);
    return await call("whisper-1", file, filename, lang);
  }
}
