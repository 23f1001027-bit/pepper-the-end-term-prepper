import type { WeekContent } from "../types";
import { concepts } from "./concepts";
import { gaIdeas } from "./ga-ideas";
import { gaPractice } from "./ga-practice";
import { gaQuestions } from "./ga-questions";
import { practice } from "./practice";
import { lenses } from "./lens";

const W = "https://tds.s-anand.net/2026-09/week-5";

export const ga5: WeekContent = {
  slug: "ga5",
  intro: [
    "Week 5 is about **AI agents**: LLMs that don't just answer, but take actions in a loop with tools. You'll see how they work, how they plug into tools, and, most importantly, how to keep them safe and reliable.",
    "Start with the five **must-know** ideas. Each has a picture you can poke. The rest are short extras, including five ideas from the graded assignment and the projects.",
  ],
  outcomes: [
    { title: "Explain the agent loop", detail: "Decide, act with a tool, observe, repeat, and stop at the right time." },
    { title: "Design a good tool", detail: "Clear names and descriptions, typed inputs, useful errors, careful write actions." },
    { title: "Say what MCP is for", detail: "One standard way for AI apps to plug into tools, and the trust that requires." },
    { title: "Run agent code safely", detail: "Isolate it in a sandbox with no secrets, no network and tight limits." },
    { title: "Expect and contain failures", detail: "Know why errors compound, and the checks that keep agents on track." },
    { title: "Trust a number for the right reasons", detail: "Give forecasts a range, test on people the model has never met, and don't mistake agreement for truth." },
  ],
  concepts: [...concepts, ...gaIdeas],
  gaQuestions,
  practice: [...practice, ...gaPractice],
  lenses,
  links: [
    {
      group: "Official course pages",
      items: [
        { label: "Agent fundamentals", url: `${W}/agent-fundamentals/` },
        { label: "Tool calling", url: `${W}/tool-calling/` },
        { label: "Loop engineering", url: `${W}/loop-engineering/` },
        { label: "Model Context Protocol (MCP)", url: `${W}/mcp/` },
        { label: "Agent memory systems", url: `${W}/agent-memory-systems/` },
        { label: "Multi-agent systems", url: `${W}/multi-agent-systems/` },
        { label: "Specialized agents", url: `${W}/specialized-agents/` },
        { label: "Async & parallelism", url: `${W}/async-parallelism/` },
        { label: "Sandboxing", url: `${W}/sandboxing/` },
        { label: "Agent evaluation & benchmarking", url: `${W}/agent-evaluation-benchmarking/` },
        { label: "Agent failure modes", url: `${W}/agent-failure-modes/` },
        { label: "State machines & hybrid agents", url: `${W}/state-machines-hybrid-agents/` },
        { label: "GA5 (the graded assignment)", url: "https://exam.sanand.workers.dev/tds-2026-09-ga5" },
      ],
    },
    {
      group: "Gentle extras",
      items: [
        { label: "MCP introduction", url: "https://modelcontextprotocol.io/introduction", note: "the official overview" },
        { label: "Python asyncio", url: "https://docs.python.org/3/library/asyncio.html", note: "running waiting tasks concurrently" },
        { label: "Docker run reference", url: "https://docs.docker.com/reference/cli/docker/container/run/", note: "flags for limits and isolation" },
      ],
    },
  ],
};
