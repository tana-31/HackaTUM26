// Demo seed data: transcripts + prepared "Claude-style" tags.
// Used by prisma/seed.ts and by the offline mock analyzer (MOCK_AI=true).
import type { GrammarType } from "@/lib/scoring/types";
import type { StoryPart } from "./de";

/** A story answer: transcript, grammar errors [type, quote], story parts shown. */
export type A = { t: string; e?: [GrammarType, string][]; p?: StoryPart[] };
/** Echo answers E1..E8 ("" = no answer). Story answers in order S1-2, S1-3, S1-F, S2-2, S2-3, S2-F. */
export type SeedSession = { echo: string[]; story: A[]; notes?: string[] };
export type SeedChild = {
  firstName: string;
  lastInitial: string;
  ageMonths: number; // age today
  homeLanguages: string;
  germanSinceYear?: number;
  sessions: SeedSession[];
};

const PERFECT_ECHO = [
  "Die Katze schläft.",
  "Der Hund läuft schnell weg.",
  "Mama kauft heute zwei Äpfel.",
  "Gestern hat die Katze den Ball gefunden.",
  "Der Junge ist auf den Baum geklettert.",
  "Das Mädchen lacht, weil der Clown lustig ist.",
  "Ich glaube, dass der Vogel Hunger hat.",
  "Wenn es regnet, nehmen wir einen großen Schirm mit.",
];
const echoWith = (over: Record<number, string>) => PERFECT_ECHO.map((s, i) => over[i + 1] ?? s);

// ---------------- Mia S. (5;2) – green ----------------
const mia: SeedChild = {
  firstName: "Mia", lastInitial: "S", ageMonths: 62, homeLanguages: "de",
  sessions: [
    {
      echo: echoWith({ 8: "Wenn es regnet, nehmen wir einen Schirm mit." }),
      story: [
        { t: "Dann kommt ein starker Wind und der Ballon fliegt weg und bleibt im Baum hängen. Lena ist ganz traurig, weil sie ihn nicht holen kann.", p: ["problem", "feeling"] },
        { t: "Da kommt ein Mann mit einer langen Leiter. Er klettert hoch und holt den Ballon runter.", p: ["attempt", "outcome"] },
        { t: "Jetzt ist sie wieder froh, weil sie ihren Ballon wieder hat.", p: ["feeling"] },
        { t: "Der Hund sieht einen Knochen auf dem Tisch. Er springt ganz hoch, aber er kommt nicht dran.", p: ["problem", "attempt"] },
        { t: "Der Hund schiebt einen Stuhl zum Tisch und klettert hoch und dann hat er den Knochen.", p: ["attempt", "outcome"] },
        { t: "Er ist glücklich, dass er endlich fressen kann.", p: ["feeling"] },
      ],
      notes: ["fine"],
    },
    {
      echo: PERFECT_ECHO,
      story: [
        { t: "Der Wind pustet ganz doll und der Ballon fliegt weg. Jetzt hängt er oben im Baum und Lena weint.", p: ["problem", "feeling"] },
        { t: "Ein Mann holt eine Leiter und steigt hoch. Dann gibt er Lena den Ballon zurück.", p: ["attempt", "outcome"] },
        { t: "Sie freut sich, weil der Ballon nicht kaputt ist.", p: ["feeling"] },
        { t: "Der kleine Hund will den Knochen haben, aber der Tisch ist viel zu hoch. Er springt und springt.", p: ["problem", "attempt"] },
        { t: "Dann hat er eine Idee. Er schiebt den Stuhl hin, klettert rauf und frisst den Knochen.", p: ["attempt", "outcome"] },
        { t: "Glücklich, weil er jetzt satt ist.", p: ["feeling"] },
      ],
      notes: ["fine"],
    },
    {
      echo: echoWith({ 5: "Der Junge ist auf den Baum gekrabbelt." }),
      story: [
        { t: "Auf einmal kommt Wind und nimmt den Ballon mit. Der fliegt ganz hoch in den Baum und Lena ist traurig.", p: ["problem", "feeling"] },
        { t: "Ein netter Mann bringt seine Leiter, klettert hoch und holt den Ballon für Lena.", p: ["attempt", "outcome"] },
        { t: "Ich glaube, dass sie jetzt ganz fröhlich ist.", p: ["feeling"] },
        { t: "Da liegt ein Knochen auf dem Tisch. Der Hund springt hoch, aber er schafft es nicht.", p: ["problem", "attempt"] },
        { t: "Er schiebt einen Stuhl zum Tisch, klettert drauf und hat endlich den Knochen.", p: ["attempt", "outcome"] },
        { t: "Er ist froh, weil er keinen Hunger mehr hat.", p: ["feeling"] },
      ],
      notes: ["fine"],
    },
  ],
};

// ---------------- Leon K. (4;8) – green, short but correct ----------------
const leonStory = (v: number): A[] => [
  { t: v === 1 ? "Der Wind macht den Ballon weg. Der Ballon ist im Baum. Lena ist traurig." : "Der Ballon fliegt weg. Er hängt im Baum. Lena ist traurig.", p: ["problem", "feeling"] },
  { t: v === 1 ? "Ein Mann holt eine Leiter. Er holt den Ballon." : "Ein Mann bringt eine Leiter. Er klettert hoch und holt den Ballon.", p: ["attempt", "outcome"] },
  { t: "Lena ist wieder froh.", p: ["feeling"] },
  { t: v === 3 ? "Der Hund sieht den Knochen. Er springt, aber er kommt nicht dran." : "Der Hund will den Knochen. Er springt hoch.", p: ["problem", "attempt"] },
  { t: v === 2 ? "Er schiebt einen Stuhl. Dann frisst er den Knochen." : "Er nimmt einen Stuhl. Dann frisst er den Knochen.", p: ["attempt", "outcome"] },
  { t: v === 2 ? "Glücklich, weil er satt ist." : "Er ist glücklich, weil er satt ist.", p: ["feeling"] },
];
const leon: SeedChild = {
  firstName: "Leon", lastInitial: "K", ageMonths: 56, homeLanguages: "de",
  sessions: [
    { echo: echoWith({ 7: "Ich glaube, der Vogel hat Hunger.", 8: "Wenn es regnet, nehmen wir einen Schirm mit." }), story: leonStory(1), notes: ["fine"] },
    { echo: echoWith({ 7: "Ich glaube, dass der Vogel Hunger.", 8: "Wenn es regnet, nehmen wir Schirm mit." }), story: leonStory(2), notes: ["shy"] },
    { echo: echoWith({ 6: "Das Mädchen lacht, weil der Clown lustig.", 8: "Wenn es regnet, nehmen wir einen Schirm." }), story: leonStory(3), notes: ["fine"] },
  ],
};

// ---------------- Emir Y. (5;4, tr,de) – yellow + bilingual note ----------------
const emirStory = (v: number): A[] => [
  { t: "Der Ballon fliegt weg. Der Ballon ist in Baum. Lena ist traurig.", e: [["article_case", "in Baum"]], p: ["problem", "feeling"] },
  { t: v === 2 ? "Der Mann kommt. Der Mann holt den Ballon mit Leiter." : "Der Mann kommt mit Leiter. Der Mann holt den Ballon.", e: [["article_case", "mit Leiter"]], p: ["attempt", "outcome"] },
  { t: "Lena ist froh.", p: ["feeling"] },
  { t: "Der Hund will den Knochen. Der Hund springt. Der Hund kann nicht.", p: ["problem", "attempt"] },
  { t: "Der Hund holt den Stuhl. Der Hund isst den Knochen.", p: ["attempt", "outcome"] },
  { t: v === 3 ? "Der Hund ist froh." : "Der Hund ist froh, weil er isst.", p: ["feeling"] },
];
const emir: SeedChild = {
  firstName: "Emir", lastInitial: "Y", ageMonths: 64, homeLanguages: "tr,de", germanSinceYear: 2024,
  sessions: [
    { echo: echoWith({ 4: "Gestern hat die Katze Ball gefunden.", 8: "Wenn es regnet, wir nehmen einen Schirm mit." }), story: emirStory(1), notes: ["shy"] },
    { echo: echoWith({ 7: "Ich glaube, dass Vogel Hunger hat.", 8: "Wenn es regnet, nehmen wir Schirm mit." }), story: emirStory(2), notes: ["fine"] },
    { echo: echoWith({ 4: "Gestern hat die Katze den Ball gefindet.", 3: "Mama kauft zwei Äpfel." }), story: emirStory(3), notes: ["fine"] },
  ],
};

// ---------------- Sofia B. (4;3) – yellow, weak story structure ----------------
const sofiaStory = (v: number): A[] => [
  { t: v === 2 ? "Da ist ein großer Baum. Der Ballon ist oben im Baum drin." : "Da ist ein großer Baum und der Ballon ist oben im Baum.", p: ["problem"] },
  { t: v === 3 ? "Da ist ein Mann mit einer blauen Hose und einer Mütze." : "Da ist ein Mann. Der hat eine Hose und eine Mütze an.", p: [] },
  { t: v === 2 ? "Die hat ein Kleid." : "Die hat Zöpfe.", p: [] },
  { t: "Der Hund will den Knochen haben, weil er Hunger hat.", p: ["problem"] },
  { t: "Da ist ein Stuhl. Der Hund steht auf dem Stuhl.", p: ["attempt"] },
  { t: v === 3 ? "Der ist braun und klein." : "Der ist braun.", p: [] },
];
const sofia: SeedChild = {
  firstName: "Sofia", lastInitial: "B", ageMonths: 51, homeLanguages: "de",
  sessions: [
    { echo: echoWith({ 6: "Das Mädchen lacht, weil der Clown lustig.", 7: "Ich glaube, der Vogel Hunger hat.", 8: "Wenn es regnet, nehmen wir Schirm." }), story: sofiaStory(1), notes: ["fine"] },
    { echo: echoWith({ 5: "Der Junge ist auf Baum geklettert.", 7: "Ich glaube, dass Vogel Hunger hat.", 8: "Wenn es regnet, wir nehmen Schirm mit." }), story: sofiaStory(2), notes: ["distracted"] },
    { echo: echoWith({ 6: "Das Mädchen lacht, Clown lustig ist.", 8: "Wenn regnet, nehmen wir einen Schirm mit." }), story: sofiaStory(3), notes: ["fine"] },
  ],
};

// ---------------- Jonas M. (5;7) – red ----------------
const jonasEcho = (v: number) => [
  "Die Katze schläft.",
  v === 2 ? "Der Hund läuft weg." : "Hund läuft weg.",
  v === 3 ? "Mama kauft Apfel." : "Mama kauf zwei Apfel.",
  "Gestern Katze Ball finden.",
  v === 1 ? "Junge Baum klettert." : "Junge Baum geklettert.",
  "Mädchen lacht, Clown lustig.",
  v === 3 ? "Ich glaube, Vogel Hunger." : "Vogel Hunger.",
  "Regnet, Schirm mit.",
];
const jonasStory = (v: number): A[] => [
  { t: "Ballon weg. Baum. Lena weinen.", e: [["missing_verb", "Ballon weg"], ["agreement", "Lena weinen"]], p: ["problem", "feeling"] },
  { t: v === 2 ? "Mann Leiter holen." : "Mann holen. Leiter.", e: [["agreement", v === 2 ? "Mann Leiter holen" : "Mann holen"], ["article_case", v === 2 ? "Mann Leiter" : "Leiter"]], p: ["attempt"] },
  { t: "Froh.", p: ["feeling"] },
  { t: v === 3 ? "Hund Knochen. Hoch springen." : "Hund Knochen. Springen.", e: [["missing_verb", "Hund Knochen"], ["missing_subject", v === 3 ? "Hoch springen" : "Springen"]], p: ["problem", "attempt"] },
  { t: "Stuhl. Hund essen.", e: [["agreement", "Hund essen"]], p: ["outcome"] },
  { t: v === 1 ? "Gut." : "Is gut.", e: v === 1 ? [] : [["missing_subject", "Is gut"]], p: ["feeling"] },
];
const jonas: SeedChild = {
  firstName: "Jonas", lastInitial: "M", ageMonths: 67, homeLanguages: "de",
  sessions: [
    { echo: jonasEcho(1), story: jonasStory(1), notes: ["fine"] },
    { echo: jonasEcho(2), story: jonasStory(2), notes: ["tired"] },
    { echo: jonasEcho(3), story: jonasStory(3), notes: ["fine"] },
  ],
};

// ---------------- Amira H. (5;1, ar,de) – red + bilingual note ----------------
const amiraEcho = (v: number) => [
  "Die Katze schläft.",
  v === 3 ? "Der Hund läuft schnell weg." : "Hund läuft schnell weg.",
  "Mama kauft zwei Apfel.",
  v === 2 ? "Gestern Katze Ball gefunden." : "Gestern die Katze Ball finden.",
  "Junge auf Baum klettern.",
  "Mädchen lacht, Clown lustig.",
  v === 1 ? "Ich glaube, Vogel Hunger." : "Ich glaube Vogel hat Hunger.",
  "Wenn regnet, Schirm mit.",
];
const amiraStory = (v: number): A[] => [
  { t: "Ballon fliegen weg. Ballon in Baum. Lena traurig.", e: [["agreement", "Ballon fliegen"], ["missing_verb", "Ballon in Baum"], ["missing_verb", "Lena traurig"]], p: ["problem", "feeling"] },
  { t: "Mann kommen mit Leiter, Ballon holen.", e: [["agreement", "Mann kommen"], ["verb_position", "Ballon holen"]], p: ["attempt", "outcome"] },
  { t: "Lena ist froh.", p: ["feeling"] },
  { t: "Hund will Knochen. Hund springen.", e: [["agreement", "Hund springen"], ["article_case", "will Knochen"]], p: ["problem", "attempt"] },
  { t: v === 2 ? "Hund Stuhl schieben, dann Knochen essen." : "Hund Stuhl schieben, Knochen essen.", e: [["verb_position", "Hund Stuhl schieben"], ["missing_subject", v === 2 ? "dann Knochen essen" : "Knochen essen"]], p: ["attempt", "outcome"] },
  { t: v === 3 ? "Hund glücklich." : "Der Hund ist glücklich.", e: v === 3 ? [["missing_verb", "Hund glücklich"]] : [], p: ["feeling"] },
];
const amira: SeedChild = {
  firstName: "Amira", lastInitial: "H", ageMonths: 61, homeLanguages: "ar,de", germanSinceYear: 2023,
  sessions: [
    { echo: amiraEcho(1), story: amiraStory(1), notes: ["shy"] },
    { echo: amiraEcho(2), story: amiraStory(2), notes: ["fine"] },
    { echo: amiraEcho(3), story: amiraStory(3), notes: ["noisy_room"] },
  ],
};

export const SEED_CHILDREN: SeedChild[] = [mia, leon, emir, sofia, jonas, amira];

export const STORY_ORDER = ["S1-2", "S1-3", "S1-F", "S2-2", "S2-3", "S2-F"];
