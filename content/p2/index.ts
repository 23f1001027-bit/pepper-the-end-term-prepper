import type { WeekContent } from "../types";

/** Project 2 ran inside a Telegram bot: just its questions (summarised in plain words) and a notes space. */
export const p2: WeekContent = {
  slug: "p2",
  intro: [
    "Project 2 ran inside a Telegram bot: forecasting games, group puzzles and a couple of agent tasks. A one-line summary of each question is in Reflections, and there's space for your notes below.",
    "There's no explainer or practice paper for projects. The real questions are in your chat with the bot.",
  ],
  outcomes: [],
  concepts: [],
  practice: [],
  links: [],
  gaQuestions: [
    { id: "participation-1", title: "Participation Guess 1", marks: 1, ask: ["Predict how many students would answer this very question before it closed. Closer guesses scored higher, and you could revise yours a few times a day."] },
    { id: "participation-2", title: "Participation Guess 2", marks: 1, ask: ["The same forecast again, now with [round one's results](https://files.s-anand.net/pages/tds-2026-09-p2-participation-forecast/) to learn from. The live count was revealed a day before the end: a quarter of the mark was for your guess before that, the rest for your final one."] },
    { id: "participation-3", title: "Participation Guess 3", marks: 1, ask: ["Forecast the turnout once more, but also choose how wide your safety margin is, from 10 to 100 students either way. A wider margin was safer but worth less, you couldn't change it later, and missing it scored nothing."] },
    { id: "agent-relay", title: "Agent Relay", marks: 1, ask: ["Each of three group members got one piece of a code. Swap pieces, put them in order, and have all three people send the full code."] },
    { id: "agent-awake", title: "Agent, are you awake?", marks: 0, ask: ["A job for your AI agent while you sleep: commit a small file with an exact line of text to a throwaway Git repository, then reply with the file's Git hash. A short poem was optional."] },
    { id: "split-marks", title: "Split the marks", marks: 1, marksNote: "0, 0.5 or 1 mark", ask: ["Three teammates share 1.5 marks, but the shares must be 1, 0.5 and 0. Agree who takes what, then each send your share with a short reason. If the three answers don't fit together, nobody gets anything."] },
    { id: "attendance", title: "Attendance", marks: 0, ask: ["Work out from two months of session records which students came to at least 15 of the 20 live sessions, counting only stays of five minutes or more."] },
  ],
};
