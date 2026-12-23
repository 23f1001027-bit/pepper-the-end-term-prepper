import type { WeekContent } from "../types";

/** Project 1: just its questions (summarised in plain words) and a notes space. */
export const p1: WeekContent = {
  slug: "p1",
  intro: [
    "Project 1 was a mix of hands-on tasks and live games with classmates. A one-line summary of each question is in Reflections, and there's space for your notes below.",
    "There's no explainer or practice paper for projects. The official page has the real questions.",
  ],
  outcomes: [],
  concepts: [],
  practice: [],
  links: [],
  gaQuestions: [
    { id: "cost-forecast", title: "Forecast a week of AI Pipe spending", marks: 1, ask: ["Bet on which price range a week's total AI Pipe usage cost would land in, and update the bet as new daily reports arrive."] },
    { id: "service-pitch", title: "Pitch a service to classmates", marks: 1, ask: ["Record a short audio pitch for a service you could offer other students in a credits-based marketplace."] },
    { id: "air-ink", title: "Write in the air with your phone", marks: 1, ask: ["Draw a few assigned letter codes by tilting your phone, while its motion sensors record the movement."] },
    { id: "missing-invoice", title: "Settle a supplier's invoice", marks: 0, ask: ["Work out the right amount to pay from an invoice and its paperwork, swapping documents with classmates while refusing fake or AI-baiting requests."] },
    { id: "face-expressions", title: "Record ten facial expressions", marks: 0, ask: ["Collect a small dataset of your own facial expressions with a camera, to use in a later classifier task."] },
    { id: "human-exchange", title: "Trade services with classmates", marks: 0, ask: ["Buy and sell classmates' offered services with credits, for bonus participation outside the regular score."] },
    { id: "picture-story", title: "Tell a story in one picture", marks: 10, ask: ["Make a wordless picture that tells a story, then narrate and judge classmates' pictures."] },
    { id: "expression-classifier", title: "Classify facial expressions", marks: 0, ask: ["Build a model that matches ten expression labels to photos of a person it has never seen, using the photos and numeric features (bonus marks later)."] },
    { id: "invisible-ink", title: "Decode invisible phone writing", marks: 0, ask: ["Predict which letters people wrote using only their phone's motion recordings (bonus marks later)."] },
  ],
};
