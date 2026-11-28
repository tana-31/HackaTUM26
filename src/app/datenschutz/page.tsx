import { getLang } from "@/lib/auth";
import { currentTeacherId } from "@/lib/auth";
import { TeacherShell } from "@/components/TeacherShell";
import { env } from "@/lib/env";

export default async function Datenschutz() {
  const lang = await getLang();
  const loggedIn = !!(await currentTeacherId());
  const de = lang === "de";
  const items = de
    ? [
        ["Nur mit Einverständnis", "Plappi startet keine Sitzung ohne das Einverständnis der Eltern."],
        ["Wenige Daten", "Wir speichern nur Vorname, Initial des Nachnamens, Geburtsmonat und -jahr, Familiensprachen und seit wann das Kind Deutsch lernt. Keine vollständigen Namen, keine Adressen, keine Fotos."],
        ["Keine Kamera", "Plappi nutzt nie die Kamera. Nur das Mikrofon, und nur während das Kind antwortet."],
        ["Audio wird gelöscht", `Sprachaufnahmen werden gelöscht, sobald die Fachkraft den Bericht als geprüft markiert, spätestens nach ${env.retentionDays} Tagen. Transkripte und Werte bleiben.`],
        ["Kindermodus", "Im Kindermodus sieht das Kind nie Ergebnisse. Zum Verlassen braucht man die PIN der Fachkraft."],
        ["Kein Tracking", "Keine Analyse-Tools, keine Werbung, keine Tracker von Dritten."],
        ["KI-Dienste", "Wenn der Demo-Modus aus ist, werden Aufnahmen zur Verschriftlichung an OpenAI und Transkripte (ohne Namen) zur Grammatik-Auswertung an Anthropic (Claude) gesendet."],
        ["Keine Diagnose", "Plappi ist ein Screening-Hilfsmittel. Eine Diagnose stellen nur Ärztinnen, Ärzte und Logopädinnen/Logopäden."],
      ]
    : [
        ["Consent only", "Plappi never starts a session without parental consent."],
        ["Minimal data", "We store only first name, last initial, birth month and year, home languages and since when the child learns German. No full names, no addresses, no photos."],
        ["No camera", "Plappi never uses the camera. Only the microphone, and only while the child answers."],
        ["Audio is deleted", `Recordings are deleted when the teacher marks the report as reviewed, at the latest after ${env.retentionDays} days. Transcripts and scores stay.`],
        ["Child mode", "In child mode the child never sees results. Leaving it requires the teacher PIN."],
        ["No tracking", "No analytics, no ads, no third-party trackers."],
        ["AI services", "When demo mode is off, recordings are sent to OpenAI for transcription and transcripts (without names) to Anthropic (Claude) for grammar analysis."],
        ["No diagnosis", "Plappi is a screening aid. Only doctors and speech therapists make a diagnosis."],
      ];
  return (
    <TeacherShell lang={lang} teacherName={loggedIn ? " " : undefined}>
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-2xl font-bold text-slate-900">{de ? "Datenschutz – in einfachen Worten" : "Privacy – in plain words"}</h1>
        <div className="space-y-3">
          {items.map(([h, p]) => (
            <div key={h} className="card p-4">
              <h2 className="font-semibold text-slate-900">{h}</h2>
              <p className="text-slate-600">{p}</p>
            </div>
          ))}
        </div>
      </div>
    </TeacherShell>
  );
}
