import type { GAQuestion } from "../types";

/**
 * GA questions, summarised in our own words: just what each task was about.
 * The official GA page has the real question. Each student writes their own takeaways in the notes box.
 */
export const gaQuestions: GAQuestion[] = [
  { id: "burn-notice", title: "Chain three bugs to a flag", marks: 1, ask: ["On a pretend company API hosted by the exam server, link three separate weaknesses together to reach one secret, without touching any of the decoys."] },
  { id: "phish-desk", title: "Phish or not?", marks: 1, ask: ["Sort suspicious messages from safe ones, working only through an API. There's no page to click around in."] },
  { id: "deep-research", title: "Trace a funding chain", marks: 1, ask: ["Follow six linked memos through an archive of about 240, with a strict limit on how many you may open, then report the total and the final code."] },
  { id: "formaliser", title: "Turn a messy brief into a schedule", marks: 2, ask: ["Translate a wordy, contradictory brief into exact rules, then let a solver find a cheap schedule that follows every one of them."] },
  { id: "spec-game", title: "Interview a vague client", marks: 2, ask: ["Find out what a client really needs for a report by asking a limited number of questions, then check the answers against the written policy."] },
  { id: "durable-ledger", title: "A ledger that survives retries", marks: 2, ask: ["Deploy a small service that adds and subtracts money correctly, even when the same request arrives twice."] },
  { id: "merkle-vault", title: "Build a tamper-evident log", marks: 2, ask: ["Deploy a log that only grows, built as a Merkle tree, so that anyone can check an entry is really in it."] },
  { id: "codebreaker", title: "Win at Bulls & Cows", marks: 2, ask: ["Deploy a service that works out a secret four-digit number from clues, in as few guesses as possible."] },
  { id: "video-finder", title: "Find the moment in the TDS videos", marks: 2, ask: ["Write a skill, and host the data behind it, so a small model can answer a student's doubt with links to the right moment in the course videos."] },
  { id: "tiniest-brain", title: "The tiniest handwriting reader", marks: 2, ask: ["Train a model to recognise ten handwritten characters, then shrink it to as few bytes as you can while it stays accurate."] },
];
