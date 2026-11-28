// English child-facing content. Same item ids and pictures as the German set (src/content/de.ts),
// so scoring, reports and the game flow work identically.
// DEMO CONTENT: sentences mirror the German targets (auxiliary past, because/that/when clauses,
// articles, plural) but have NOT been validated for English-speaking children.
import type { EchoItem, Story } from "./de";

export const PRACTICE_SENTENCE: EchoItem = { id: "P0", text: "The ball is red.", checks: "Practice (not scored)" };

export const ECHO_ITEMS: EchoItem[] = [
  { id: "E1", text: "The cat is sleeping.", checks: "Short basic sentence" },
  { id: "E2", text: "The dog runs away fast.", checks: "Phrasal verb, 3rd person -s" },
  { id: "E3", text: "Mum is buying two apples today.", checks: "Plural, progressive" },
  { id: "E4", text: "The cat has found the red ball.", checks: "Perfect with 'has', articles" },
  { id: "E5", text: "The boy was climbing up the tree.", checks: "Past progressive with 'was'" },
  { id: "E6", text: "The girl is laughing because the clown is funny.", checks: "because-clause" },
  { id: "E7", text: "I think that the bird is hungry.", checks: "that-clause" },
  { id: "E8", text: "When it rains, we take a big umbrella with us.", checks: "when-clause, fronted clause" },
];

export const STORIES: Story[] = [
  {
    id: "S1",
    title: "The Balloon",
    character: "Lena",
    pictures: ["/stories/s1-1.svg", "/stories/s1-2.svg", "/stories/s1-3.svg"],
    opening: "Lena is playing in the park with her red balloon.",
    feelingQuestion: "How does Lena feel now?",
    expectedParts: {
      problem: "The balloon flies away / gets stuck in the tree",
      attempt: "A man brings a ladder / climbs up",
      outcome: "Lena gets her balloon back",
      feeling: "First sad, then happy",
    },
    keywords: ["balloon", "wind", "tree", "fly", "ladder", "climb", "sad", "happy"],
    partHints: {
      problem: ["flies away", "flew away", "wind", "in the tree", "stuck", "blew"],
      attempt: ["ladder", "climbs", "climbed", "climbing"],
      outcome: ["gets it", "got it", "back", "gives", "down", "gets the balloon"],
      feeling: ["sad", "happy", "glad", "cry", "crying", "smile", "angry", "upset"],
    },
  },
  {
    id: "S2",
    title: "The Little Dog",
    character: "the dog",
    pictures: ["/stories/s2-1.svg", "/stories/s2-2.svg", "/stories/s2-3.svg"],
    opening: "A little dog is very, very hungry.",
    feelingQuestion: "How does the dog feel now?",
    expectedParts: {
      problem: "The dog can't reach the bone",
      attempt: "He jumps / pushes a chair / climbs",
      outcome: "He gets the bone and eats it",
      feeling: "First sad or cross, then happy",
    },
    keywords: ["dog", "bone", "table", "jump", "chair", "push", "climb", "eat", "happy"],
    partHints: {
      problem: ["can't reach", "cannot reach", "too high", "can't get", "couldn't"],
      attempt: ["jumps", "jumped", "pushes", "pushed", "chair", "climbs", "climbed"],
      outcome: ["eats", "ate", "got the bone", "gets the bone", "takes"],
      feeling: ["sad", "happy", "glad", "angry", "cross", "full", "excited"],
    },
  },
];

export const LINES = {
  hello: (name: string) => `Hi ${name}! I'm Plappi. Will you play with me?`,
  echoIntro: "I want to learn to talk. Say everything after me!",
  storyIntro: "Now let's look at some pictures. Tell me what happens!",
  next1: "And what happens next?",
  next2: "And then?",
  encourage: "Just give it a try! I'm listening.",
  bye: "Great job! Bye-bye!",
  cheers: ["Great!", "Super!", "Wow, that was lovely!", "Awesome!", "Yay!"],
};

export const GENERIC_ANSWERS: Record<string, string> = {
  "S1-2": "Then the wind comes and the balloon flies away into the tree. Lena is sad.",
  "S1-3": "A man brings a ladder and climbs up and gets the balloon.",
  "S1-F": "Lena is happy again because she has her balloon.",
  "S2-2": "The dog jumps up but he can't reach the bone.",
  "S2-3": "He pushes a chair to the table and climbs up and eats the bone.",
  "S2-F": "The dog is happy because he is not hungry anymore.",
};
