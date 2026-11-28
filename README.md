# Plappi 🦜 – Sprach-Screening für die Kita

Plappi helps preschool teachers in Germany spot early signs of Developmental Language Disorder (DLD) in children aged 4–6. The child plays a 7-minute game with Plappi, a cartoon parrot: repeating sentences and telling picture stories. Only the teacher sees results, shown as a traffic light after 3 sessions.

> Plappi ist ein Screening-Hilfsmittel und ersetzt keine Diagnose.

## Setup

```bash
npm install
cp .env.example .env.local   # already done; MOCK_AI=true works offline
npm run setup                # creates SQLite DB + seeds the demo group
npm run dev                  # http://localhost:3000
```

Login: **lehrerin@plappi.demo / plappi2026** · Teacher PIN: **1234**

### Environment (`.env.local`)

| Variable | Meaning |
|---|---|
| `MOCK_AI=true` | Demo mode: no internet or keys needed. Prepared transcripts + analysis, "Demo-Modus" badge in the header. |
| `OPENAI_API_KEY`, `OPENAI_TRANSCRIBE_MODEL` | Real speech-to-text (`gpt-4o-transcribe`, falls back to `whisper-1`). |
| `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` | Real grammar/story analysis with Claude (`claude-sonnet-5-5`), JSON validated with zod, one retry, then code metrics only. |
| `OPENAI_TTS_MODEL` | Used by `npm run gen:audio` to create Plappi's voice files. |
| `TEACHER_PIN` | PIN to leave child mode. |
| `AUDIO_RETENTION_DAYS` | Audio is deleted after this many days (or when the report is marked as reviewed). |

Set `MOCK_AI=false` and add both keys to use the real AI pipeline.

### Plappi's voice

`npm run gen:audio` generates all of Plappi's German lines once with OpenAI TTS into `public/audio` (and a "Hallo [Name]!" for every child in the DB). Without it, the browser's German `speechSynthesis` voice is used. Plappi's beak still moves with a speech-like rhythm in that case.

## Running on a real iPad

Browsers only allow the microphone on **HTTPS** (localhost is exempt). For an iPad:

```bash
npm run dev            # listens on 0.0.0.0:3000
ngrok http 3000        # open the https://… URL on the iPad
```

Or deploy the app anywhere with HTTPS. Use Safari in landscape and "Add to Home Screen" for a full-screen app (PWA manifest included). Safari records `audio/mp4` and Chrome records `audio/webm`; both are handled.

## Demo script (≈4 min)

1. Log in. The dashboard shows 6 children: **2 green, 2 yellow, 2 red**.
2. Open **Jonas** (red): skill bars against the age band, trend chart, highlighted transcripts (hover a highlight to see the error type), plain-language explanations.
3. Click **"Zusammenfassung für den Kinderarzt"** to open the print page (A4, print or save as PDF).
4. Open **Emir** (yellow) to show the bilingual note: small vocabulary alone never causes yellow or red.
5. **Gruppe → Kind hinzufügen** (consent on). This goes straight to the session start. Tap "Tablet an das Kind geben", tap 👋 to wake Plappi, then ▶. Play a few echo sentences and one story. Plappi talks (beak follows the voice), listens (head tilt, sound rings, crest bounce with your voice) and cheers (hop, wing flap, confetti).
6. Long-press the 🔒 in the top-left corner for 2 s, enter PIN 1234, add a note, then "Speichern & auswerten". The report shows "Daten werden gesammelt (1/3)".

Switch **DE/EN** in the header for judges.

## How it works

- **Echo (code):** word-level edit-distance alignment. 2 / 1 / 0 points per sentence; missed words are tagged as auxiliary, article, conjunction, verb ending and so on.
- **Stories (code + Claude):** sentence length, word variety, complex sentences and no-answers are counted in code. Claude tags grammar errors (overgeneralisations like "gegeht" are not counted) and story parts.
- **Traffic light:** `src/lib/scoring/metrics.ts`, following the rules in the brief: last 3 valid sessions, under-4 never red, bilingual vocabulary excluded.
- **Thresholds:** `src/config/thresholds.ts` (**demo values, must be validated with speech therapists**).
- **Content:** every German sentence and story is in `src/content/de.ts`; seed transcripts are in `src/content/seedData.ts`.

## Decisions

- **Wake-up screen before "Hallo":** browsers block audio until the first tap, so Plappi sleeps until the child taps 👋. Then he says hello and the big green start button appears.
- **"Fertig" tap = answer done:** no encouragement retry after a tap. If the child stays silent for 10 s without tapping, Plappi encourages once, listens again, then logs `noAnswer`.
- **No microphone (denied or unavailable):** the game still runs (Fertig or 8 s timeout). In mock mode the answers get prepared transcripts; in real mode the teacher sees "Transkript fehlt" and can type the answer.
- **Mock transcripts:** for seed children (e.g. a new session for Jonas) mock mode reuses that child's session-1 answers, so the result is realistic. New children get correct answers.
- **Corrected transcripts** are analysed with the prepared tags if they match a known transcript, otherwise with a simple keyword heuristic for story parts (mock) or Claude (real).
- **"Braucht Sitzung" filter:** fewer than 3 sessions, or no session in the last 14 days.
- **Claude call** uses server-side refusal fallback (`fallbacks: "default"`) so a declined request reruns on a fallback model.
- **Story pictures** are generated by `npm run gen:stories` (flat SVG, no text).
- **Stickers:** one per finished session, shown in a 12-slot album.
