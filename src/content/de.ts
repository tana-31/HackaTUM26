// All child-facing content in one place (German only).

export type EchoItem = { id: string; text: string; checks: string };

export const PRACTICE_SENTENCE: EchoItem = {
  id: "P0",
  text: "Der Ball ist rot.",
  checks: "Übung (nicht gewertet)",
};

export const ECHO_ITEMS: EchoItem[] = [
  { id: "E1", text: "Die Katze schläft.", checks: "Kurzer Basissatz" },
  { id: "E2", text: "Der Hund läuft schnell weg.", checks: "Trennbares Verb" },
  { id: "E3", text: "Mama kauft heute zwei Äpfel.", checks: "Plural, Verbzweitstellung" },
  { id: "E4", text: "Gestern hat die Katze den Ball gefunden.", checks: "Perfekt mit „hat“, Artikel/Kasus" },
  { id: "E5", text: "Der Junge ist auf den Baum geklettert.", checks: "Perfekt mit „ist“" },
  { id: "E6", text: "Das Mädchen lacht, weil der Clown lustig ist.", checks: "weil-Satz, Verbendstellung" },
  { id: "E7", text: "Ich glaube, dass der Vogel Hunger hat.", checks: "dass-Satz, Verbendstellung" },
  { id: "E8", text: "Wenn es regnet, nehmen wir einen großen Schirm mit.", checks: "wenn-Satz, Inversion, trennbares Verb" },
];

export type StoryPart = "problem" | "attempt" | "outcome" | "feeling";

export type Story = {
  id: "S1" | "S2";
  title: string;
  character: string;
  pictures: [string, string, string];
  opening: string; // Plappi tells picture 1
  feelingQuestion: string;
  expectedParts: Record<StoryPart, string>;
  keywords: string[];
  // simple keyword hints used by the offline (mock) analyzer
  partHints: Record<StoryPart, string[]>;
};

export const STORIES: Story[] = [
  {
    id: "S1",
    title: "Der Ballon",
    character: "Lena",
    pictures: ["/stories/s1-1.svg", "/stories/s1-2.svg", "/stories/s1-3.svg"],
    opening: "Lena spielt im Park mit ihrem roten Ballon.",
    feelingQuestion: "Wie fühlt sich Lena jetzt?",
    expectedParts: {
      problem: "Der Ballon fliegt weg / bleibt im Baum hängen",
      attempt: "Ein Mann bringt eine Leiter / klettert hoch",
      outcome: "Lena bekommt den Ballon zurück",
      feeling: "Erst traurig, dann froh",
    },
    keywords: ["Ballon", "Wind", "Baum", "fliegen", "Leiter", "klettern", "traurig", "froh"],
    partHints: {
      problem: ["fliegt weg", "flog weg", "wind", "im baum", "hängt", "hängen", "fest"],
      attempt: ["leiter", "klettert", "steigt"],
      outcome: ["holt den ballon", "wieder", "zurück", "bekommt", "gibt ihr", "runter"],
      feeling: ["traurig", "froh", "glücklich", "fröhlich", "freut", "weint", "lacht", "sauer", "wütend"],
    },
  },
  {
    id: "S2",
    title: "Der kleine Hund",
    character: "der Hund",
    pictures: ["/stories/s2-1.svg", "/stories/s2-2.svg", "/stories/s2-3.svg"],
    opening: "Ein kleiner Hund hat großen Hunger.",
    feelingQuestion: "Wie fühlt sich der Hund jetzt?",
    expectedParts: {
      problem: "Der Hund kommt nicht an den Knochen",
      attempt: "Er springt / schiebt einen Stuhl / klettert",
      outcome: "Er bekommt den Knochen und frisst ihn",
      feeling: "Erst traurig oder sauer, dann glücklich",
    },
    keywords: ["Hund", "Knochen", "Tisch", "springen", "Stuhl", "schieben", "klettern", "fressen", "glücklich"],
    partHints: {
      problem: ["nicht dran", "nicht ran", "kommt nicht", "zu hoch", "kann nicht"],
      attempt: ["springt", "schiebt", "stuhl", "klettert"],
      outcome: ["frisst", "hat den knochen", "isst", "bekommt", "nimmt den knochen"],
      feeling: ["traurig", "froh", "glücklich", "fröhlich", "freut", "sauer", "wütend", "satt"],
    },
  },
];

// Item ids for recorded story answers
export const storyItemIds = (s: Story) => [`${s.id}-2`, `${s.id}-3`, `${s.id}-F`];

export const LINES = {
  hello: (name: string) => `Hallo ${name}! Ich bin Plappi. Spielst du mit mir?`,
  echoIntro: "Ich möchte sprechen lernen. Sag mir alles nach!",
  storyIntro: "Jetzt schauen wir Bilder an. Erzähl mir, was passiert!",
  next1: "Und was passiert dann?",
  next2: "Und dann?",
  encourage: "Probier es einfach! Ich höre zu.",
  bye: "Super gemacht! Tschüss!",
  cheers: ["Toll!", "Super!", "Wow, das war schön!", "Prima!", "Juhu!"],
};

// All fixed Plappi lines, used by the TTS generation script.
export function allFixedLines(): Record<string, string> {
  const out: Record<string, string> = {
    echoIntro: LINES.echoIntro,
    storyIntro: LINES.storyIntro,
    next1: LINES.next1,
    next2: LINES.next2,
    encourage: LINES.encourage,
    bye: LINES.bye,
    [PRACTICE_SENTENCE.id]: PRACTICE_SENTENCE.text,
  };
  LINES.cheers.forEach((c, i) => (out[`cheer${i}`] = c));
  ECHO_ITEMS.forEach((e) => (out[e.id] = e.text));
  STORIES.forEach((s) => {
    out[`${s.id}-open`] = s.opening;
    out[`${s.id}-feel`] = s.feelingQuestion;
  });
  return out;
}

// Generic "correct" answers used in MOCK_AI mode for live demo children.
export const GENERIC_ANSWERS: Record<string, string> = {
  "S1-2": "Dann kommt der Wind und der Ballon fliegt weg in den Baum. Lena ist traurig.",
  "S1-3": "Ein Mann bringt eine Leiter und klettert hoch und holt den Ballon.",
  "S1-F": "Lena ist wieder froh, weil sie den Ballon hat.",
  "S2-2": "Der Hund springt hoch, aber er kommt nicht an den Knochen.",
  "S2-3": "Er schiebt einen Stuhl zum Tisch und klettert hoch und frisst den Knochen.",
  "S2-F": "Der Hund ist glücklich, weil er nicht mehr Hunger hat.",
};
