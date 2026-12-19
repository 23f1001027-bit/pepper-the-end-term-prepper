import type { GAQuestion } from "../types";

/**
 * GA questions, summarised in our own words: just what each task was about.
 * The official GA page has the real question. Each student writes their own takeaways in the notes box.
 */
export const gaQuestions: GAQuestion[] = [
  { id: "guess-number", title: "Guess the number", marks: 0, ask: ["A no-marks warm-up that shows how a limited number of answer checks works."] },
  { id: "invoice-agent", title: "An invoice agent that acts safely", marks: 4, ask: ["Build a public agent that reads invoice packages, picks the right business action with evidence, and never pays twice when a step is retried."] },
  { id: "mailroom-agent", title: "A mailroom agent that checks authority", marks: 4, ask: ["Build a public agent that acts on case files only when an approval really covers that action, and records actions only once they're confirmed."] },
  { id: "incident-agent", title: "An incident agent that diagnoses first", marks: 4, ask: ["Build a public agent that finds the cause of an incident with only the checks it needs, picks an allowed fix, and keeps an honest record."] },
  { id: "humans-only", title: "Draw and guess: humans vs AI", marks: 0, ask: ["A no-marks drawing-and-guessing game designed so people do better than AI models."] },
  { id: "face-3d", title: "A face in 3D", marks: 0.5, ask: ["Make a 3D model of a face from a photo and host it online."] },
  { id: "face-morph-video", title: "Morph one face into another", marks: 0.5, ask: ["Make a small video that morphs one face smoothly into another."] },
  { id: "face-morph-rank", title: "Which faces morph best?", marks: 1, ask: ["Rank pairs of faces by how easy they'd be to morph convincingly."] },
];
