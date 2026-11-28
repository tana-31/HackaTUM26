import { bandFor, ECHO_MAX } from "@/config/thresholds";
import { fmtNum, formatAge } from "@/lib/text";
import type { Light, Metrics, Skill } from "@/lib/scoring/types";

export type Lang = "de" | "en";

const dict = {
  de: {
    appTagline: "Sprach-Screening für die Kita",
    disclaimer: "Plappi ist ein Screening-Hilfsmittel und ersetzt keine Diagnose.",
    demoMode: "Demo-Modus",
    login: "Anmelden", email: "E-Mail", password: "Passwort", loginError: "E-Mail oder Passwort falsch.",
    logout: "Abmelden", dashboard: "Übersicht", group: "Gruppe", privacy: "Datenschutz",
    search: "Kind suchen …", filterAll: "Alle", filterNeeds: "Braucht Sitzung", filterRed: "Rot", filterYellow: "Gelb",
    collecting: (x: number) => `Daten werden gesammelt (${x}/3)`,
    lastSession: "Letzte Sitzung", never: "noch keine", years: "Jahre",
    green: "Alles im Rahmen", yellow: "Weiter beobachten", red: "Mit Eltern sprechen",
    startSession: "Sitzung starten", openReport: "Bericht", addChild: "Kind hinzufügen",
    consentMissing: "Einverständnis der Eltern fehlt",
    giveTablet: "Tablet an das Kind geben",
    confirmChild: "Ist das richtige Kind ausgewählt?",
    age: "Alter", homeLanguages: "Familiensprachen",
    back: "Zurück",
    pinTitle: "Lehrkraft-PIN eingeben", pinWrong: "PIN falsch",
    notesTitle: "Wie lief die Sitzung?", notes: { fine: "Lief gut", shy: "Schüchtern", tired: "Müde", distracted: "Abgelenkt", noisy_room: "Laut im Raum" } as Record<string, string>,
    exclude: "Diese Sitzung nicht werten", analyze: "Speichern & auswerten", analyzing: "Analyse läuft …", analyzeFailed: "Das hat nicht geklappt. Die Antworten sind sicher gespeichert – bitte noch einmal versuchen.",
    skills: { echo: "Nachsprechen", sentenceLength: "Satzlänge", wordVariety: "Wortschatz", grammar: "Grammatik", complexSentences: "Nebensätze", storyParts: "Geschichte erzählen" } as Record<Skill, string>,
    skillsVsAge: "Fähigkeiten im Vergleich zur Altersgruppe", trend: "Verlauf über die Sitzungen", answers: "Alle Antworten",
    session: "Sitzung", excluded: "nicht gewertet", noSessions: "Noch keine Sitzungen.",
    playAudio: "Anhören", noAudio: "Audio gelöscht", correct: "Transkript korrigieren", save: "Speichern", cancel: "Abbrechen",
    transcriptMissing: "Transkript fehlt", noAnswer: "keine Antwort", target: "Vorgabe", said: "Kind",
    grammarMissing: "Grammatik-Analyse fehlt",
    nextSteps: "Nächste Schritte", parentSheet: "Elterngespräch-Bogen", doctorSummary: "Zusammenfassung für den Kinderarzt",
    markReviewed: "Bericht geprüft – Audio löschen", reviewedDone: "Audio gelöscht. Transkripte und Werte bleiben.",
    bilingualNote: (name: string, since: string) => `${name} lernt Deutsch seit ${since}. Bitte mit den Eltern sprechen, wie sich die Familiensprache entwickelt. Bei mehrsprachigen Kindern ist das Nachsprechen (Echo) aussagekräftiger als der Wortschatz.`,
    bilingualVocab: "Wortschatz zählt bei mehrsprachigen Kindern nicht allein für Gelb oder Rot.",
    groupSetup: "Gruppe verwalten", createGroup: "Gruppe anlegen", groupName: "Name der Gruppe",
    csvImport: "CSV importieren", csvHelp: "Spalten: firstName, lastInitial, birthMonth, birthYear, homeLanguages, germanSinceYear, consentGiven",
    preview: "Vorschau", importN: (n: number) => `${n} Kinder importieren`, imported: (n: number) => `${n} Kinder importiert.`,
    firstName: "Vorname", lastInitial: "Initial Nachname", birthMonth: "Geburtsmonat", birthYear: "Geburtsjahr", germanSince: "Deutsch seit (Jahr)", consent: "Einverständnis der Eltern liegt vor",
    add: "Hinzufügen", children: "Kinder",
    print: "Drucken / als PDF speichern",
    errorTypes: { verb_position: "Verbstellung", verb_final: "Verb am Ende (Nebensatz)", agreement: "Subjekt-Verb-Kongruenz", past_tense: "Vergangenheit", article_case: "Artikel/Kasus", plural: "Plural", missing_verb: "Verb fehlt", missing_subject: "Subjekt fehlt", past_tense_overgeneralization: "Übergeneralisierung (typisch, nicht gezählt)" } as Record<string, string>,
    echoKinds: { auxiliary: "Hilfsverb (hat/ist)", article: "Artikel", conjunction: "Nebensatz (weil/dass/wenn)", verb_ending: "Verbendung", verb: "Verb", word: "Wort" } as Record<string, string>,
    reasonCollecting: "Nach 3 Sitzungen gibt es eine Einschätzung.",
    reasonGreen: "In den letzten Sitzungen lagen alle Bereiche im erwarteten Rahmen.",
    reasonYellow: (s: string) => `In 2 von 3 Sitzungen etwas unter dem Altersbereich: ${s}.`,
    reasonRed: (s: string) => `In 2 von 3 Sitzungen deutlich unter dem Altersbereich: ${s}.`,
    under4: "Unter 4 Jahren zeigt Plappi höchstens Gelb.",
    expected: "erwartet",
    // ---- overview ----
    greeting: (h: number, name: string) => `${h < 11 ? "Guten Morgen" : h < 17 ? "Hallo" : "Guten Abend"}, ${name}`,
    heroLine: (attention: number, needs: number) =>
      attention === 0 && needs === 0 ? "Alles im grünen Bereich. Plappi freut sich auf die nächste Runde."
        : [attention ? `${attention} ${attention === 1 ? "Kind braucht" : "Kinder brauchen"} Ihre Aufmerksamkeit` : "", needs ? `${needs} ${needs === 1 ? "Kind ist" : "Kinder sind"} bereit für eine Sitzung` : ""].filter(Boolean).join(" · ") + ".",
    groupStatus: "Stand der Gruppe", sessionsThisWeek: "Sitzungen diese Woche", readyForSession: "bereit für eine Sitzung", assessed: "mit Einschätzung",
    collectingShort: "sammelt Daten",
    attention: "Braucht Ihre Aufmerksamkeit", attentionEmpty: "Gerade braucht kein Kind besondere Aufmerksamkeit.",
    latestResults: "Neueste Ergebnisse", latestResultsEmpty: "Sobald ein Kind mit Plappi gespielt hat, erscheint sein Ergebnis hier.",
    allChildren: "Alle Kinder",
    unfinished: (n: number) => n === 1 ? "1 Sitzung wurde nicht abgeschlossen" : `${n} Sitzungen wurden nicht abgeschlossen`,
    unfinishedBody: "Die Antworten sind gespeichert, aber noch nicht ausgewertet. Ein Tipp genügt.",
    finishNow: "Jetzt auswerten", notAnalysed: "Nicht ausgewertet", answersRecorded: (n: number) => `${n} ${n === 1 ? "Antwort" : "Antworten"} aufgenommen`,
    newBadge: "Neu", sessionOf: (x: number) => `Sitzung ${Math.min(x, 3)} von 3`, startNth: (n: number) => `Sitzung ${n} starten`, newSession: "Neue Sitzung",
    echoShort: "Nachsprechen", storiesShort: "Geschichten", wordsShort: "Wörter", noResultYet: "Noch keine Sitzung – starten Sie die erste.",
    sortBy: "Sortieren", sortPriority: "Wichtigste zuerst", sortName: "Name",
    viewResult: "Ergebnis ansehen", resultReady: "Das Ergebnis ist da", resultOfSession: (n: number) => `Ergebnis von Sitzung ${n}`,
    thisSession: "In dieser Sitzung", whatNext: "Wie geht es weiter?",
    nextAfterCollecting: (left: number) => left === 1 ? "Noch 1 Sitzung bis zur ersten Einschätzung. Am besten in 1–2 Wochen." : `Noch ${left} Sitzungen bis zur ersten Einschätzung. Am besten im Abstand von 1–2 Wochen.`,
    noAnswers: (n: number) => `${n}× keine Antwort`, excludedNote: "Diese Sitzung zählt nicht für die Ampel.",
    singleSessionHint: "Eine einzelne Sitzung ist nur eine Momentaufnahme – die Ampel nutzt die letzten 3.",
    sessionComplete: "Sitzung geschafft!", playedWith: (n: string) => `${n} hat mit Plappi gespielt.`, answersLabel: "Antworten", noAnswerLabel: "ohne Antwort", minutesLabel: "Minuten",
    howDidItGo: "Wie lief es?", tapAll: "Alles antippen, was passt", anythingToAdd: "Noch etwas anmerken?", optional: "optional",
    commentPlaceholder: "z. B. war erkältet, sprach sehr leise, brauchte Hilfe zum Start …",
    quickNotes: ["Sprach sehr leise", "War erkältet", "Brauchte Hilfe zum Start", "Heute sehr gesprächig", "Andere Kinder im Raum"],
    dontCount: "Diese Sitzung nicht werten", dontCountHelp: "Wenn das Kind krank war oder die Sitzung unterbrochen wurde. Die Ampel bleibt dann unverändert.",
    saveAndSee: "Speichern & Ergebnis ansehen", updateNotes: "Notizen aktualisieren", shortcutHint: "⌘ + Enter",
    finishSteps: ["Notizen speichern", "Antworten auswerten", "Bericht vorbereiten"], teacherComment: "Notiz der Lehrkraft",
    refresh: "Aktualisieren", refreshed: "Aktualisiert", overview: "Übersicht",
    showTable: "Als Tabelle", showChart: "Als Diagramm", expectedRange: "erwarteter Bereich", ofAge: (a: string) => `Altersgruppe ${a}`,
    withoutErrors: "Antworten ohne Fehler", sessionShort: "S", latestValue: "aktuell",
    profile: "Profil", language: "Sprache", demoTools: "Demo-Daten",
    startFresh: "Neu beginnen", startFreshSub: "Alle Sitzungen entfernen, Kinder bleiben",
    loadDemo: "Demo-Daten laden", loadDemoSub: "6 Kinder mit je 3 Sitzungen",
    freshConfirmTitle: "Neu beginnen?", freshConfirmBody: "Alle Sitzungen, Antworten und Aufnahmen werden gelöscht. Die Kinder bleiben in Ihrer Gruppe. Das lässt sich nicht rückgängig machen.", freshConfirmCta: "Alle Sitzungen löschen",
    demoConfirmTitle: "Demo-Daten laden?", demoConfirmBody: "Ihre Gruppe wird durch die Demo-Gruppe ersetzt: 6 Kinder mit je 3 Sitzungen, in der aktuellen Sprache.", demoConfirmCta: "Demo laden",
    freshDone: "🌱 Frischer Start – noch keine Sitzungen.", demoDone: "🎲 Demo-Daten geladen.", somethingWrong: "Das hat nicht geklappt. Bitte erneut versuchen.",
    upNext: "Als Nächstes", startWith: (n: string) => `Mit ${n} starten`,
    exitChildMode: "Kindermodus beenden", holdToExit: "Gedrückt halten", holdHint: "2 Sekunden gedrückt halten", enterPin: "Lehrkraft-PIN eingeben", pinHelp: "Um den Kindermodus zu verlassen", wrongPin: "Falsche PIN – noch einmal",
    skillsInSession: "Bereiche dieser Sitzung", strengths: "Gut gelungen", watch: "Im Blick behalten", nothingToWatch: "Keine Auffälligkeiten in dieser Sitzung.", sentenceLenShort: "Wörter pro Satz", expectedFrom: (v: string) => `erwartet ab ${v}`,
  },
  en: {
    appTagline: "Language screening for preschools",
    disclaimer: "Plappi is a screening aid and does not replace a diagnosis.",
    demoMode: "Demo mode",
    login: "Log in", email: "Email", password: "Password", loginError: "Wrong email or password.",
    logout: "Log out", dashboard: "Dashboard", group: "Group", privacy: "Privacy",
    search: "Search child …", filterAll: "All", filterNeeds: "Needs a session", filterRed: "Red", filterYellow: "Yellow",
    collecting: (x: number) => `Collecting data (${x}/3)`,
    lastSession: "Last session", never: "none yet", years: "years",
    green: "All within range", yellow: "Keep watching", red: "Talk to parents",
    startSession: "Start session", openReport: "Report", addChild: "Add child",
    consentMissing: "Parental consent missing",
    giveTablet: "Hand the tablet to the child",
    confirmChild: "Is this the right child?",
    age: "Age", homeLanguages: "Home languages",
    back: "Back",
    pinTitle: "Enter teacher PIN", pinWrong: "Wrong PIN",
    notesTitle: "How did the session go?", notes: { fine: "Went well", shy: "Shy", tired: "Tired", distracted: "Distracted", noisy_room: "Noisy room" } as Record<string, string>,
    exclude: "Exclude this session", analyze: "Save & analyse", analyzing: "Analysing …", analyzeFailed: "That did not work. The answers are saved safely – please try again.",
    skills: { echo: "Sentence repetition", sentenceLength: "Sentence length", wordVariety: "Vocabulary", grammar: "Grammar", complexSentences: "Complex sentences", storyParts: "Story telling" } as Record<Skill, string>,
    skillsVsAge: "Skills compared to age band", trend: "Trend across sessions", answers: "All answers",
    session: "Session", excluded: "excluded", noSessions: "No sessions yet.",
    playAudio: "Play", noAudio: "Audio deleted", correct: "Correct transcript", save: "Save", cancel: "Cancel",
    transcriptMissing: "Transcript missing", noAnswer: "no answer", target: "Target", said: "Child",
    grammarMissing: "Grammar analysis missing",
    nextSteps: "Next steps", parentSheet: "Parent conversation sheet", doctorSummary: "Summary for the paediatrician",
    markReviewed: "Report reviewed – delete audio", reviewedDone: "Audio deleted. Transcripts and scores stay.",
    bilingualNote: (name: string, since: string) => `${name} has been learning English since ${since}. Please talk with the parents about how the home language is developing. For multilingual children, sentence repetition (echo) is more meaningful than vocabulary.`,
    bilingualVocab: "For multilingual children, vocabulary alone never causes yellow or red.",
    groupSetup: "Manage group", createGroup: "Create group", groupName: "Group name",
    csvImport: "Import CSV", csvHelp: "Columns: firstName, lastInitial, birthMonth, birthYear, homeLanguages, germanSinceYear, consentGiven",
    preview: "Preview", importN: (n: number) => `Import ${n} children`, imported: (n: number) => `${n} children imported.`,
    firstName: "First name", lastInitial: "Last initial", birthMonth: "Birth month", birthYear: "Birth year", germanSince: "German since (year)", consent: "Parental consent given",
    add: "Add", children: "Children",
    print: "Print / save as PDF",
    errorTypes: { verb_position: "Verb position", verb_final: "Verb-final (sub-clause)", agreement: "Subject-verb agreement", past_tense: "Past tense", article_case: "Article/case", plural: "Plural", missing_verb: "Missing verb", missing_subject: "Missing subject", past_tense_overgeneralization: "Overgeneralisation (typical, not counted)" } as Record<string, string>,
    echoKinds: { auxiliary: "Auxiliary (hat/ist)", article: "Article", conjunction: "Sub-clause (weil/dass/wenn)", verb_ending: "Verb ending", verb: "Verb", word: "Word" } as Record<string, string>,
    reasonCollecting: "An assessment is shown after 3 sessions.",
    reasonGreen: "In recent sessions all areas were within the expected range.",
    reasonYellow: (s: string) => `Slightly below the age band in 2 of 3 sessions: ${s}.`,
    reasonRed: (s: string) => `Clearly below the age band in 2 of 3 sessions: ${s}.`,
    under4: "Under 4 years Plappi shows yellow at most.",
    expected: "expected",
    // ---- overview ----
    greeting: (h: number, name: string) => `${h < 11 ? "Good morning" : h < 17 ? "Hello" : "Good evening"}, ${name}`,
    heroLine: (attention: number, needs: number) =>
      attention === 0 && needs === 0 ? "Everything looks good. Plappi is looking forward to the next round."
        : [attention ? `${attention} ${attention === 1 ? "child needs" : "children need"} your attention` : "", needs ? `${needs} ${needs === 1 ? "child is" : "children are"} ready for a session` : ""].filter(Boolean).join(" · ") + ".",
    groupStatus: "Group status", sessionsThisWeek: "sessions this week", readyForSession: "ready for a session", assessed: "assessed",
    collectingShort: "collecting data",
    attention: "Needs your attention", attentionEmpty: "No child needs special attention right now.",
    latestResults: "Latest results", latestResultsEmpty: "As soon as a child has played with Plappi, the result shows up here.",
    allChildren: "All children",
    unfinished: (n: number) => n === 1 ? "1 session was not finished" : `${n} sessions were not finished`,
    unfinishedBody: "The answers are saved but not analysed yet. One tap is enough.",
    finishNow: "Analyse now", notAnalysed: "Not analysed", answersRecorded: (n: number) => `${n} ${n === 1 ? "answer" : "answers"} recorded`,
    newBadge: "New", sessionOf: (x: number) => `Session ${Math.min(x, 3)} of 3`, startNth: (n: number) => `Start session ${n}`, newSession: "New session",
    echoShort: "Repetition", storiesShort: "Stories", wordsShort: "Words", noResultYet: "No session yet – start the first one.",
    sortBy: "Sort", sortPriority: "Most important first", sortName: "Name",
    viewResult: "View result", resultReady: "The result is ready", resultOfSession: (n: number) => `Result of session ${n}`,
    thisSession: "In this session", whatNext: "What happens next?",
    nextAfterCollecting: (left: number) => left === 1 ? "1 more session until the first assessment. Ideally in 1–2 weeks." : `${left} more sessions until the first assessment. Ideally 1–2 weeks apart.`,
    noAnswers: (n: number) => `${n}× no answer`, excludedNote: "This session does not count for the traffic light.",
    singleSessionHint: "A single session is only a snapshot – the traffic light uses the last 3.",
    sessionComplete: "Session complete!", playedWith: (n: string) => `${n} played with Plappi.`, answersLabel: "answers", noAnswerLabel: "no answer", minutesLabel: "minutes",
    howDidItGo: "How did it go?", tapAll: "Tap everything that fits", anythingToAdd: "Anything to add?", optional: "optional",
    commentPlaceholder: "e.g. had a cold, spoke very quietly, needed help to start …",
    quickNotes: ["Spoke very quietly", "Had a cold", "Needed help to start", "Very chatty today", "Other children in the room"],
    dontCount: "Don't count this session", dontCountHelp: "For when the child was unwell or the session was interrupted. The traffic light stays as it is.",
    saveAndSee: "Save & see results", updateNotes: "Update notes", shortcutHint: "⌘ + Enter",
    finishSteps: ["Saving your notes", "Scoring the answers", "Preparing the report"], teacherComment: "Teacher's note",
    refresh: "Refresh", refreshed: "Updated", overview: "Overview",
    showTable: "Table", showChart: "Chart", expectedRange: "expected range", ofAge: (a: string) => `age band ${a}`,
    withoutErrors: "answers without errors", sessionShort: "S", latestValue: "latest",
    profile: "Profile", language: "Language", demoTools: "Demo data",
    startFresh: "Start fresh", startFreshSub: "Remove all sessions, keep the children",
    loadDemo: "Load demo data", loadDemoSub: "6 children with 3 sessions each",
    freshConfirmTitle: "Start fresh?", freshConfirmBody: "All sessions, answers and recordings will be deleted. The children stay in your group. This can't be undone.", freshConfirmCta: "Delete all sessions",
    demoConfirmTitle: "Load demo data?", demoConfirmBody: "Your group will be replaced by the demo group: 6 children with 3 sessions each, in the current language.", demoConfirmCta: "Load demo",
    freshDone: "🌱 Fresh start – no sessions yet.", demoDone: "🎲 Demo data loaded.", somethingWrong: "That didn't work. Please try again.",
    upNext: "Up next", startWith: (n: string) => `Start with ${n}`,
    exitChildMode: "Exit child mode", holdToExit: "Hold to exit", holdHint: "Press and hold for 2 seconds", enterPin: "Enter teacher PIN", pinHelp: "To leave child mode", wrongPin: "Wrong PIN – try again",
    skillsInSession: "Areas in this session", strengths: "Went well", watch: "Keep an eye on", nothingToWatch: "Nothing stood out in this session.", sentenceLenShort: "words per sentence", expectedFrom: (v: string) => `expected ${v}+`,
  },
};

export type Dict = typeof dict.de;
export const t = (lang: Lang): Dict => dict[lang] as Dict;

/** Plain-language explanation for one skill in one session. */
export function explainSkill(skill: Skill, m: Metrics, lang: Lang): string {
  const b = bandFor(m.ageMonths);
  const age = formatAge(m.ageMonths);
  const de = lang === "de";
  const yrs = de ? "Jahre" : "years";
  const n = (v: number, d = 1) => fmtNum(v, lang, d);
  switch (skill) {
    case "echo": {
      const kinds: Record<string, number> = {};
      m.echoItems.forEach((i) => i.tags.forEach((tg) => (kinds[tg.kind] = (kinds[tg.kind] ?? 0) + 1)));
      const auxTotal = m.echoItems.filter((i) => ["E4", "E5"].includes(i.itemId)).length;
      const auxOk = m.echoItems.filter((i) => ["E4", "E5"].includes(i.itemId) && !i.tags.some((x) => x.kind === "auxiliary")).length;
      let s = de
        ? `Nachsprechen: ${m.echoScore} von ${ECHO_MAX} Punkten (erwartet ab ${b.echo.green} für ${age} ${yrs})`
        : `Repetition: ${m.echoScore} of ${ECHO_MAX} points (expected ${b.echo.green}+ at ${age} ${yrs})`;
      if (kinds.auxiliary) s += de ? `. Vergangenheit mit hat/ist: in ${auxOk} von ${auxTotal} Sätzen richtig` : `. Past tense with hat/ist: correct in ${auxOk} of ${auxTotal}`;
      return s;
    }
    case "sentenceLength":
      return m.sentenceLength === null ? (de ? "Satzlänge: keine Antworten" : "Sentence length: no answers")
        : de ? `Satzlänge: ${n(m.sentenceLength)} Wörter (erwartet ab ${n(b.sentenceLength.green)} für ${age} ${yrs})`
          : `Sentence length: ${n(m.sentenceLength)} words (expected ${n(b.sentenceLength.green)}+ at ${age} ${yrs})`;
    case "wordVariety":
      return de ? `Wortschatz: ${m.wordVariety} verschiedene Wörter (erwartet ab ${b.wordVariety.green})`
        : `Vocabulary: ${m.wordVariety} different words (expected ${b.wordVariety.green}+)`;
    case "grammar":
      if (m.grammarErrorRate === null) return de ? "Grammatik-Analyse fehlt" : "Grammar analysis missing";
      return de ? `Grammatik: in ${m.grammarAnswersWithErrors} von ${m.storyAnswered} Antworten Fehler (${Math.round(m.grammarErrorRate * 100)} %, erwartet höchstens ${Math.round(b.grammar.green * 100)} %)`
        : `Grammar: errors in ${m.grammarAnswersWithErrors} of ${m.storyAnswered} answers (${Math.round(m.grammarErrorRate * 100)}%, expected at most ${Math.round(b.grammar.green * 100)}%)`;
    case "complexSentences":
      return de ? `Nebensätze (weil, dass, wenn …): ${m.complexSentences} (erwartet ab ${b.complexSentences.green})`
        : `Complex sentences (weil, dass, wenn …): ${m.complexSentences} (expected ${b.complexSentences.green}+)`;
    case "storyParts":
      return m.storyParts === null ? (de ? "Geschichte: keine Analyse" : "Story: no analysis")
        : de ? `Geschichte: ${n(m.storyParts)} von 4 Teilen (Problem, Versuch, Lösung, Gefühl) – erwartet ab ${n(b.storyParts.green)}`
          : `Story: ${n(m.storyParts)} of 4 parts (problem, attempt, outcome, feeling) – expected ${n(b.storyParts.green)}+`;
  }
}

export const lightIcon = (l: Light | "collecting") =>
  l === "green" ? "✓" : l === "yellow" ? "!" : l === "red" ? "●" : "…";

export const SKILL_ICONS: Record<Skill, string> = { echo: "🔁", sentenceLength: "📏", wordVariety: "📚", grammar: "🧩", complexSentences: "🔗", storyParts: "📖" };

/** "heute", "gestern", "vor 3 Tagen" … */
export function relDay(d: Date | string, lang: Lang): string {
  const date = new Date(d);
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((start(new Date()) - start(date)) / 86400000);
  const rtf = new Intl.RelativeTimeFormat(lang === "de" ? "de-DE" : "en-GB", { numeric: "auto" });
  if (days < 7) return rtf.format(-days, "day");
  if (days < 35) return rtf.format(-Math.round(days / 7), "week");
  return rtf.format(-Math.round(days / 30), "month");
}

/** "Frau Weber" → "Mrs Weber" in English (and back in German). */
export function displayName(name: string, lang: Lang): string {
  return lang === "en"
    ? name.replace(/^Frau\s/, "Mrs ").replace(/^Herr\s/, "Mr ")
    : name.replace(/^Mrs\.?\s/, "Frau ").replace(/^Mr\.?\s/, "Herr ");
}
