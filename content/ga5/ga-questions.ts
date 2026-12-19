import type { GAQuestion } from "../types";

/**
 * GA questions, summarised in our own words: just what each task was about.
 * The official GA page has the real question. Each student writes their own takeaways in the notes box.
 */
export const gaQuestions: GAQuestion[] = [
  { id: "rag-gauntlet", title: "Deploy a RAG system that survives probing", marks: 2, ask: ["Host a question-answering endpoint over a personal set of passages. It's tested on correct answers, declining unanswerable questions, resisting injected text and handling load."] },
  { id: "embedding-agreement", title: "Compare two embedding models", marks: 2, ask: ["Embed the same sentences with two local models, search each with FAISS, and measure how much their rankings agree."] },
  { id: "ball-tracker", title: "Track one ball in a crowded video", marks: 2, ask: ["Follow a single ball through many collisions in a generated video, and report where it ends up and its final number."] },
  { id: "safety-router", title: "Build an agent's safety gate", marks: 2, ask: ["An endpoint that classifies requests, approves or blocks the tool an agent wants to use, picks a model route, and spots sessions drifting outside their allowed scope."] },
  { id: "poster-review", title: "Pick the better data story", marks: 2, ask: ["Compare pairs of classmates' data posters from the previous assignment and say which story you'd rather share."] },
];
