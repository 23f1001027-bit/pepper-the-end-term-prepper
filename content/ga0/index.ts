import type { WeekContent } from "../types";
import { concepts } from "./concepts";
import { gaIdeas } from "./ga-ideas";
import { gaPractice } from "./ga-practice";
import { gaQuestions } from "./ga-questions";
import { practice } from "./practice";
import { lenses } from "./lens";

export const ga0: WeekContent = {
  slug: "ga0",
  intro: [
    "Week 0 is a **tour** of the tools the rest of the course uses: the terminal, how the web talks, APIs, Git, and LLMs — plus a few extras.",
    "No background needed. Start with the five **must-know** ideas; the rest is a bonus, including four ideas that the graded assignment adds.",
  ],
  outcomes: [
    { title: "Find your way in a terminal", detail: "Know where you are, move around, and fix a “Permission denied”." },
    { title: "Read a web conversation", detail: "Request → response, and what a status code like `404` or `500` is telling you." },
    { title: "Explain what an API is", detail: "And why `localhost` and secret keys need a little care." },
    { title: "Save and share work with Git", detail: "add → commit → push, and what to do if a secret gets pushed." },
    { title: "Use LLMs with healthy doubt", detail: "Check their answers, and don't rely on instructions to keep secrets." },
    { title: "Pick out and sum up data", detail: "Point at things on a page with a selector, group rows, and read an image or a network as data." },
  ],
  concepts: [...concepts, ...gaIdeas],
  gaQuestions,
  practice: [...practice, ...gaPractice],
  lenses,
  links: [
    {
      group: "Official course pages",
      items: [
        { label: "Module 1: Linux & the terminal", url: "https://tds.s-anand.net/2026-09/bridge-course/01-linux-and-cli/" },
        { label: "Module 2: Python & uv", url: "https://tds.s-anand.net/2026-09/bridge-course/02-python-and-uv/" },
        { label: "Module 3: HTTP & DevTools", url: "https://tds.s-anand.net/2026-09/bridge-course/03-http-and-devtools/" },
        { label: "Module 4: Git & GitHub", url: "https://tds.s-anand.net/2026-09/bridge-course/04-git-and-github/" },
        { label: "GA0 (the graded assignment)", url: "https://exam.sanand.workers.dev/tds-2026-09-ga0" },
      ],
    },
    {
      group: "Gentle extras",
      items: [
        { label: "ExplainShell", url: "https://explainshell.com/", note: "paste a command, see what each part means" },
        { label: "Learn Git Branching", url: "https://learngitbranching.js.org/", note: "Git as a visual game" },
        { label: "MDN: HTTP status codes", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status", note: "look up any code" },
      ],
    },
  ],
};
