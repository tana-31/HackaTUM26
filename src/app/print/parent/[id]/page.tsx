import { notFound } from "next/navigation";
import { requireTeacher } from "@/lib/auth";
import { loadChild } from "@/lib/children";
import { exampleUtterances } from "@/lib/report";
import { fmtDate, formatAge } from "@/lib/text";

export const metadata = { title: "Elterngespräch-Bogen" };

export default async function ParentSheet({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const teacher = await requireTeacher();
  const data = await loadChild(id, teacher.id);
  if (!data) notFound();
  const { child, valid, ageNow } = data;
  const examples = exampleUtterances(valid, 3);
  const name = child.firstName;

  return (
    <article>
      <header className="mb-6 flex items-start justify-between border-b-2 border-teal-700 pb-3">
        <div>
          <h1 className="text-2xl font-bold text-teal-800">Elterngespräch</h1>
          <p className="text-slate-600">Gespräch über die Sprache von {name}</p>
        </div>
        <div className="text-right text-sm text-slate-600">
          <div>{child.group.name}</div>
          <div>{name} {child.lastInitial}., {formatAge(ageNow)} Jahre</div>
        </div>
      </header>

      <p className="mb-5">Liebe Eltern von {name}, wir freuen uns, dass wir uns Zeit für {name} nehmen. {name} spielt und spricht bei uns jeden Tag. Dabei haben wir einiges beobachtet, das wir gern mit Ihnen teilen möchten.</p>

      <h2 className="mb-2 text-lg font-bold text-teal-800">Was wir beobachtet haben</h2>
      <p className="mb-2">In {valid.length} kleinen Sprachspielen mit dem Papagei Plappi (Nachsprechen und Bildergeschichten) hat {name} zum Beispiel gesagt:</p>
      <ul className="mb-5 space-y-2">
        {examples.map((e, i) => (
          <li key={i} className="rounded-lg bg-slate-50 p-3">
            <span className="font-medium">„{e.said}“</span>
            {e.target && <span className="block text-sm text-slate-600">Plappi hatte gesagt: „{e.target}“</span>}
          </li>
        ))}
      </ul>

      <h2 className="mb-2 text-lg font-bold text-teal-800">Was das bedeuten kann</h2>
      <p className="mb-5">Manche Kinder brauchen beim Sprechenlernen etwas mehr Unterstützung. Das ist häufig und hat nichts mit Ihrer Erziehung zu tun. Wenn Kinder früh Unterstützung bekommen, hilft das sehr gut – je früher, desto leichter.</p>

      <h2 className="mb-2 text-lg font-bold text-teal-800">Unser Vorschlag</h2>
      <p className="mb-5">Bitte sprechen Sie mit Ihrer Kinderärztin oder Ihrem Kinderarzt über die Sprache von {name}. Nehmen Sie dazu die beigefügte Zusammenfassung mit. Die Ärztin oder der Arzt kann entscheiden, ob eine genauere Untersuchung oder Sprachförderung (Logopädie) sinnvoll ist.</p>

      <h2 className="mb-2 text-lg font-bold text-teal-800">Was Sie zu Hause tun können</h2>
      <ul className="mb-6 list-disc space-y-1 pl-6">
        <li>Lesen Sie jeden Tag gemeinsam ein Bilderbuch – auch gern in Ihrer Familiensprache.</li>
        <li>Sprechen Sie über Bilder: „Was siehst du? Was passiert da?“</li>
        <li>Lassen Sie {name} erzählen und hören Sie in Ruhe zu.</li>
        <li>Wiederholen Sie den Satz von {name} richtig, ohne zu verbessern. Zum Beispiel: Kind: „Hund essen.“ – Sie: „Ja, der Hund frisst.“</li>
      </ul>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <div className="mb-1 text-sm font-semibold text-slate-600">Notizen zum Gespräch</div>
          <div className="h-36 rounded-lg border border-slate-300" />
        </div>
        <div className="space-y-6">
          <div><div className="text-sm font-semibold text-slate-600">Datum des Gesprächs</div><div className="mt-6 border-b border-slate-400" /></div>
          <div><div className="text-sm font-semibold text-slate-600">Unterschrift Erzieherin / Erzieher</div><div className="mt-6 border-b border-slate-400" /></div>
        </div>
      </div>
      <footer className="mt-8 border-t pt-2 text-xs text-slate-500">Erstellt am {fmtDate(new Date())} mit Plappi · Screening-Hilfsmittel, keine Diagnose.</footer>
    </article>
  );
}
