import type { WeekContent } from "../types";
import { concepts } from "./concepts";
import { gaQuestions } from "./ga-questions";
import { practice } from "./practice";

export const ga0: WeekContent = {
  slug: "ga0",
  intro: [
    "GA0 was the **entrance exam** of TDS: a sampler of nearly everything the course touches — the terminal, Python environments, HTTP, DevTools, Git, building and deploying small APIs, working with data, using LLMs, and reading charts critically.",
    "The bridge course (Modules 1–4) laid the foundation: **Linux & CLI → Python & uv → HTTP & DevTools → Git & GitHub**. This page re-teaches those ideas from zero, then connects them to every GA0 question.",
  ],
  outcomes: [
    { title: "Drive a computer by typing", detail: "Navigate with absolute/relative paths, move and rename files in bulk, read permissions, and chain commands with pipes." },
    { title: "Make Python reproducible", detail: "Explain what a virtual environment is, why `ModuleNotFoundError` happens, and how uv's inline metadata / `pyproject.toml` + `uv.lock` fix “works on my machine”." },
    { title: "Read any HTTP conversation", detail: "Name the parts of a request and response, predict status codes, and use curl to test an API like a grader would." },
    { title: "See behind a web page", detail: "Use Elements, Console and Network to find hidden values, the requests behind a button, and why client-side “secrets” aren't." },
    { title: "Version and share work", detail: "Stage, commit, push, clone; know what `.gitignore` can and cannot do; use raw URLs and trigger GitHub Actions." },
    { title: "Ship a tiny API", detail: "Build FastAPI endpoints with validated inputs, enable CORS correctly, and reason about localhost vs tunnels vs serverless." },
    { title: "Wrangle data without fooling yourself", detail: "Multi-key sorts, GROUP BY, sample vs population variance, text encodings, and hashes as proof." },
    { title: "Use LLMs with healthy suspicion", detail: "Structure API calls, demand structured output, design binary judge checks, and know that prompts are not security." },
    { title: "Spot a lying chart", detail: "Detect truncated and dual axes, quantify distortion, and pick sequential / diverging / categorical colour correctly." },
    { title: "Verify, don't trust", detail: "Write properties that find bugs, and treat hashes, signatures and tests as evidence." },
  ],
  concepts,
  gaQuestions,
  practice,
  links: [
    {
      group: "Official course material",
      items: [
        { label: "TDS Sep 2026 — course home", url: "https://tds.s-anand.net/2026-09/", note: "Schedule, policies, all weeks" },
        { label: "Module 1: Linux setup & CLI", url: "https://tds.s-anand.net/2026-09/bridge-course/01-linux-and-cli/" },
        { label: "Module 2: Python & uv", url: "https://tds.s-anand.net/2026-09/bridge-course/02-python-and-uv/" },
        { label: "Module 3: HTTP & Chrome DevTools", url: "https://tds.s-anand.net/2026-09/bridge-course/03-http-and-devtools/" },
        { label: "Module 4: Git & GitHub", url: "https://tds.s-anand.net/2026-09/bridge-course/04-git-and-github/" },
        { label: "GA0 (the graded assignment)", url: "https://exam.sanand.workers.dev/tds-2026-09-ga0" },
        { label: "Course source on GitHub", url: "https://github.com/sanand0/tools-in-data-science-public", note: "Watch it for updates" },
      ],
    },
    {
      group: "Practice games (from the bridge course)",
      items: [
        { label: "CMD Challenge", url: "https://cmdchallenge.com/", note: "Shell puzzles in the browser" },
        { label: "ExplainShell", url: "https://explainshell.com/", note: "Paste a command, see every flag explained" },
        { label: "OverTheWire: Bandit", url: "https://overthewire.org/wargames/bandit/", note: "SSH + Linux levels" },
        { label: "OverTheWire: Natas", url: "https://overthewire.org/wargames/natas/", note: "Web/DevTools levels" },
        { label: "Learn Git Branching", url: "https://learngitbranching.js.org/", note: "Visual Git simulator" },
        { label: "Oh My Git!", url: "https://ohmygit.org/", note: "Git as a card game" },
        { label: "API Challenges", url: "https://apichallenges.com/gui/challenges", note: "Practise HTTP with curl" },
        { label: "CodeCombat — Kithgard Dungeon", url: "https://codecombat.com/play/dungeon", note: "Python warm-up" },
      ],
    },
    {
      group: "Reference docs",
      items: [
        { label: "MDN: An overview of HTTP", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview" },
        { label: "MDN: HTTP response status codes", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status" },
        { label: "MDN: CORS", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS" },
        { label: "MDN: CSS selectors", url: "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_selectors" },
        { label: "Chrome DevTools: Network panel", url: "https://developer.chrome.com/docs/devtools/network" },
        { label: "uv: running scripts", url: "https://docs.astral.sh/uv/guides/scripts/" },
        { label: "uv: working on projects", url: "https://docs.astral.sh/uv/guides/projects/" },
        { label: "FastAPI tutorial", url: "https://fastapi.tiangolo.com/tutorial/" },
        { label: "FastAPI: CORS", url: "https://fastapi.tiangolo.com/tutorial/cors/" },
        { label: "Vercel: Python runtime", url: "https://vercel.com/docs/functions/runtimes/python" },
        { label: "GitHub Actions: workflow syntax", url: "https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax" },
        { label: "Hypothesis: quickstart", url: "https://hypothesis.readthedocs.io/en/latest/quickstart.html" },
        { label: "ColorBrewer (palette types)", url: "https://colorbrewer2.org/" },
        { label: "Joel Spolsky: The Absolute Minimum About Unicode", url: "https://www.joelonsoftware.com/2003/10/08/the-absolute-minimum-every-software-developer-absolutely-positively-must-know-about-unicode-and-character-sets-no-excuses/" },
      ],
    },
  ],
};
