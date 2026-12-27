import type { WeekContent } from "../types";
import { concepts } from "./concepts";
import { gaIdeas } from "./ga-ideas";
import { gaPractice } from "./ga-practice";
import { gaQuestions } from "./ga-questions";
import { practice } from "./practice";
import { lenses } from "./lens";

const W = "https://tds.s-anand.net/2026-09/week-1";

export const ga1: WeekContent = {
  slug: "ga1",
  intro: [
    "Week 1 is about your **everyday tools**: the editor you write in, how Python projects stay tidy, small shell scripts, data files, and a few ways to share or inspect your work.",
    "Start with the five **must-know** ideas. The rest are short extras, including three ideas that the graded assignment adds.",
  ],
  outcomes: [
    { title: "Find your way around VS Code", detail: "Open a project folder, use the Command Palette, and spot which Python it's using." },
    { title: "Keep a Python project shareable", detail: "Know what `pyproject.toml` and `uv.lock` are, and why `.venv/` stays out of Git." },
    { title: "Snap commands together", detail: "Read a pipe like `cat | grep | wc -l`, and quote your variables." },
    { title: "Read and fix data files", detail: "Spot broken JSON, and know Base64 isn't a lock." },
    { title: "Handle a leaked secret", detail: "Know that Git history remembers, and that the first fix is a new key." },
    { title: "Tell encoding, hashing and signing apart", detail: "And know which one keeps a secret, and which one proves nothing was changed." },
  ],
  concepts: [...concepts, ...gaIdeas],
  gaQuestions,
  practice: [...practice, ...gaPractice],
  lenses,
  links: [
    {
      group: "Official course pages",
      items: [
        { label: "VS Code: basics", url: `${W}/01-vscode-1-basics/` },
        { label: "VS Code: advanced", url: `${W}/01-vscode-2-advanced/` },
        { label: "uv: basics", url: `${W}/02-uv-1-basics/` },
        { label: "uv: advanced", url: `${W}/02-uv-2-advanced/` },
        { label: "Bash scripting", url: `${W}/03-bash-scripting/` },
        { label: "Git & GitHub", url: `${W}/04-git-github/` },
        { label: "SQLite", url: `${W}/05-sqlite/` },
        { label: "HTTP clients", url: `${W}/06-http-clients/` },
        { label: "Requestly", url: `${W}/07-requestly/` },
        { label: "Data formats", url: `${W}/08-data-formats/` },
        { label: "GitHub Pages", url: `${W}/09-github-pages/` },
        { label: "LaTeX", url: `${W}/10-latex/` },
        { label: "GA1 (the graded assignment)", url: "https://exam.sanand.workers.dev/tds-2026-09-ga1" },
      ],
    },
    {
      group: "Gentle extras",
      items: [
        { label: "ExplainShell", url: "https://explainshell.com/", note: "paste a command, see what each part means" },
        { label: "JSONLint", url: "https://jsonlint.com/", note: "paste JSON, see the first error" },
        { label: "SQL Murder Mystery", url: "https://mystery.knightlab.com/", note: "learn SQL by solving a case" },
      ],
    },
  ],
};
