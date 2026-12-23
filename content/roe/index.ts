import type { WeekContent } from "../types";

/** The Remote Online Exam: just its questions (summarised in plain words) and a notes space. */
export const roe: WeekContent = {
  slug: "roe",
  intro: [
    "The ROE was a 45-minute online exam built around a maze of tasks and a few playful webcam and audio games. A one-line summary of each part is in Reflections, and there's space for your notes below.",
    "There's no explainer or practice paper here. The official page has the real questions.",
  ],
  outcomes: [],
  concepts: [],
  practice: [],
  links: [],
  gaQuestions: [
    { id: "maze", title: "Explore the office maze", marks: 250, ask: ["Walk through an office-building map, find tasks, and choose which ones to solve in 45 minutes. There were more tasks than time."] },
    { id: "air-guitar", title: "Air guitar", marks: 15, ask: ["A rhythm game: strike the air in time with falling notes while your webcam watches."] },
    { id: "fingerspell", title: "Fingerspell a phrase", marks: 15, ask: ["Spell a short phrase with sign-language letters, recognised by a hand-tracking model."] },
    { id: "star-selfie", title: "A selfie with a film star", marks: 15, ask: ["Edit a short webcam clip so you appear alongside an assigned actor. Classmates voted on the results."] },
    { id: "funny-singing", title: "Funny singing", marks: 15, ask: ["Sing a short phrase as funnily as you can. Classmates voted on the results."] },
  ],
};
