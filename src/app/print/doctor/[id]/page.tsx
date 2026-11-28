import { notFound } from "next/navigation";
import { requireTeacher } from "@/lib/auth";
import { loadChild } from "@/lib/children";
import { exampleUtterances } from "@/lib/report";
import { explainSkill, t } from "@/lib/i18n";
import { fmtDate, fmtNum, formatAge } from "@/lib/text";
import { SKILLS, type Light } from "@/lib/scoring/types";
import { ECHO_MAX } from "@/config/thresholds";

export const metadata = { title: "Zusammenfassung für den Kinderarzt" };

const LIGHT: Record<Light, string> = { green: "✓ grün", yellow: "! gelb", red: "● rot", none: "–" };
const LIGHT_CLS: Record<Light, string> = { green: "text-green-700", yellow: "text-amber-700", red: "text-red-700", none: "text-slate-400" };

export default async function DoctorSummary({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const teacher = await requireTeacher();
  const data = await loadChild(id, teacher.id);
  if (!data) notFound();
  const { child, valid, ageNow, overall, bilingual } = data;
  const d = t("de");
  const examples = exampleUtterances(valid, 3);
  const value = (skill: (typeof SKILLS)[number], m: NonNullable<(typeof valid)[number]["metrics"]>) => {
    switch (skill) {
      case "echo": return `${m.echoScore}/${ECHO_MAX}`;
      case "sentenceLength": return m.sentenceLength === null ? "–" : `${fmtNum(m.sentenceLength)} W.`;
      case "wordVariety": return String(m.wordVariety);
      case "grammar": return m.grammarErrorRate === null ? "–" : `${Math.round(m.grammarErrorRate * 100)} % Fehler`;
      case "complexSentences": return String(m.complexSentences);
      case "storyParts": return m.storyParts === null ? "–" : `${fmtNum(m.storyParts)}/4`;
    }
  };
  const allNotes = [...new Set(valid.flatMap((s) => s.teacherNotes))].map((n) => d.notes[n] ?? n);
  const latest = valid[valid.length - 1];

  return (
    <article className="text-[10pt]">
      <header className="mb-4 flex items-start justify-between border-b-2 border-teal-700 pb-2">
        <div>
          <h1 className="text-xl font-bold text-teal-800">Zusammenfassung für den Kinderarzt</h1>
          <p className="text-slate-600">Sprach-Screening aus dem Kita-Alltag (Plappi)</p>
        </div>
        <div className="text-right">
          <div className="font-semibold">{child.firstName} {child.lastInitial}., {formatAge(ageNow)} Jahre</div>
          <div className="text-slate-600">Kita-Gruppe: {child.group.name}</div>
          <div className="text-slate-600">Familiensprachen: {child.homeLanguages}{child.germanSinceYear ? ` (Deutsch seit ${child.germanSinceYear})` : ""}</div>
        </div>
      </header>

      <p className="mb-3 rounded-md bg-red-50 px-3 py-2 font-semibold text-red-900">
        Screening-Ergebnis: {overall.light === "red" ? "Auffällig – Gespräch mit Eltern empfohlen" : overall.light === "yellow" ? "Weiter beobachten" : overall.light === "green" ? "Unauffällig" : "Unvollständig"} ({valid.length} gewertete Sitzungen)
      </p>

      <h2 className="mb-1 font-bold text-teal-800">Ergebnisse pro Sitzung</h2>
      <table className="mb-3 w-full border-collapse text-[9.5pt]">
        <thead>
          <tr className="bg-slate-100">
            <th className="border border-slate-300 px-2 py-1 text-left">Bereich</th>
            {valid.map((s, i) => <th key={s.id} className="border border-slate-300 px-2 py-1 text-left">S{i + 1} · {fmtDate(s.startedAt)}<br /><span className="font-normal text-slate-500">{formatAge(s.ageMonths)} J.</span></th>)}
            <th className="border border-slate-300 px-2 py-1 text-left">Trend</th>
          </tr>
        </thead>
        <tbody>
          {SKILLS.map((skill) => {
            const vals = valid.map((s) => s.metrics![skill === "echo" ? "echoScore" : skill === "grammar" ? "grammarErrorRate" : skill] as number | null);
            const first = vals[0], last = vals[vals.length - 1];
            const better = skill === "grammar" ? (last ?? 0) < (first ?? 0) : (last ?? 0) > (first ?? 0);
            const same = first === last;
            return (
              <tr key={skill}>
                <td className="border border-slate-300 px-2 py-1 font-medium">{d.skills[skill]}</td>
                {valid.map((s) => (
                  <td key={s.id} className="border border-slate-300 px-2 py-1">
                    {value(skill, s.metrics!)} <span className={`font-semibold ${LIGHT_CLS[s.lights[skill]]}`}>{LIGHT[s.lights[skill]]}</span>
                  </td>
                ))}
                <td className="border border-slate-300 px-2 py-1">{same ? "→ gleich" : better ? "↗ besser" : "↘ schwächer"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {latest && (
        <ul className="mb-3 list-disc pl-5 text-[9pt] text-slate-700">
          {SKILLS.filter((s) => latest.lights[s] === "red" || latest.lights[s] === "yellow").map((s) => <li key={s}>{explainSkill(s, latest.metrics!, "de")}</li>)}
        </ul>
      )}
      {bilingual && <p className="mb-3 text-[9pt] text-slate-700">Hinweis: mehrsprachiges Kind. Wortschatz im Deutschen wurde nicht allein gewertet; das Nachsprechen (Satzwiederholung) gilt als aussagekräftiger.</p>}

      <h2 className="mb-1 font-bold text-teal-800">Beispiel-Äußerungen</h2>
      <ol className="mb-3 list-decimal space-y-1 pl-5">
        {examples.map((e, i) => (
          <li key={i}>
            „{e.said}“{e.target && <span className="text-slate-600"> (Vorgabe: „{e.target}“)</span>}
            <span className="ml-1 text-[9pt] text-amber-800">[{e.tags.map((tg) => d.errorTypes[tg] ?? d.echoKinds[tg] ?? tg).join(", ")}]</span>
          </li>
        ))}
      </ol>

      <h2 className="mb-1 font-bold text-teal-800">Beobachtungen der Fachkraft</h2>
      <p className="mb-4">{allNotes.length ? allNotes.join(", ") : "–"}</p>

      <p className="rounded-md border-2 border-slate-800 px-3 py-2 font-semibold">
        Screening-Hinweis aus dem Kita-Alltag, keine Diagnose. Bitte um ärztliche Abklärung und ggf. logopädische Diagnostik.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-8 text-[9pt] text-slate-600">
        <div><div className="mb-6">Kita / Stempel</div><div className="border-b border-slate-400" /></div>
        <div><div className="mb-6">Datum, Unterschrift</div><div className="border-b border-slate-400" /></div>
      </div>
      <footer className="mt-4 text-[8pt] text-slate-400">Erstellt am {fmtDate(new Date())} mit Plappi. Schwellenwerte sind Demo-Werte und noch nicht logopädisch validiert.</footer>
    </article>
  );
}
