import type { WeekContent } from "../types";
import { concepts } from "./concepts";
import { gaIdeas } from "./ga-ideas";
import { gaPractice } from "./ga-practice";
import { gaQuestions } from "./ga-questions";
import { practice } from "./practice";
import { lenses } from "./lens";

const W = "https://tds.s-anand.net/2026-09/week-6";

export const ga6: WeekContent = {
  slug: "ga6",
  intro: [
    "Week 6 moves from running **one** agent to running **many**: loops, sub-agents and whole teams. Your job shifts from doing the work to **briefing, coordinating and checking** it.",
    "Start with the five **must-know** ideas. Each has a picture you can poke. The rest are short extras, including five ideas from the graded assignment, the projects and the ROE.",
  ],
  outcomes: [
    { title: "Pick the right rung", detail: "Choose between a script, one agent, a loop, sub-agents or a team, and say why." },
    { title: "Write a brief that works", detail: "Goal, done, context, constraints, budget and evidence, tested over several runs." },
    { title: "Explain agent loops", detail: "Fresh context each run, progress in files, tests as backpressure." },
    { title: "Spot overfitting", detail: "Why a self-improving loop needs a protected scorer and a hidden test set." },
    { title: "Coordinate many agents", detail: "Sub-agent handoffs, task boards with claims and leases, and shared memory you can trust." },
    { title: "Leave work running, and use time well", detail: "Plan a job that runs overnight, count time once, and pick what to do first when you can't do it all." },
  ],
  concepts: [...concepts, ...gaIdeas],
  gaQuestions,
  practice: [...practice, ...gaPractice],
  lenses,
  links: [
    {
      group: "Official course pages",
      items: [
        { label: "Agentic organization", url: `${W}/agentic-organization/` },
        { label: "Delegating to agents", url: `${W}/delegating-to-agents/` },
        { label: "Agent loops", url: `${W}/agent-loops/` },
        { label: "Self-improving loops", url: `${W}/self-improving-loops/` },
        { label: "Sub-agents", url: `${W}/sub-agents/` },
        { label: "Agent swarms", url: `${W}/agent-swarms/` },
        { label: "Swarm memory", url: `${W}/swarm-memory/` },
        { label: "GA6 (the graded assignment)", url: "https://exam.sanand.workers.dev/tds-2026-09-ga6" },
      ],
    },
    {
      group: "Gentle extras",
      items: [
        { label: "Building effective agents", url: "https://www.anthropic.com/engineering/building-effective-agents", note: "when to use workflows vs agents" },
        { label: "Claude Code sub-agents", url: "https://code.claude.com/docs/en/sub-agents", note: "how custom sub-agents are defined" },
        { label: "Git worktrees", url: "https://git-scm.com/docs/git-worktree", note: "one checkout per agent, so edits don't collide" },
      ],
    },
  ],
};
