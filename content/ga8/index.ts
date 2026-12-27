import type { WeekContent } from "../types";
import { concepts } from "./concepts";
import { gaQuestions } from "./ga-questions";
import { lenses } from "./lens";
import { gaPractice } from "./ga-practice";
import { practice } from "./practice";

const W = "https://tds.s-anand.net/2026-09/week-8";

export const ga8: WeekContent = {
  slug: "ga8",
  intro: [
    "Week 8 is about **AI security and agent engineering**: how agents get tricked by the text they read, how to lock down their tools, and how to see and test what they actually do.",
    "Start with the five **must-know** ideas. Each has a picture you can poke. Then come eight short ideas from the **graded assignment**, which goes well beyond security: clear specs, safe retries, tamper-proof logs and tiny models. The rest is optional.",
  ],
  outcomes: [
    { title: "Spot injection", detail: "Tell direct from indirect prompt injection, and why a better prompt isn't the fix." },
    { title: "Break the trifecta", detail: "Find the private-data, untrusted-content and outbound legs, and remove one." },
    { title: "Vet tools", detail: "Read MCP tool descriptions in full, pin versions, and never auto-approve risky tools." },
    { title: "Trace a run", detail: "Read spans to see where the time, tokens and wrong turns were." },
    { title: "Test an agent", detail: "Pick deterministic, trajectory or judge checks, cheapest first." },
    { title: "Pin down a spec", detail: "Ask sharp questions, find the document that decides, and write the rules exactly." },
    { title: "Survive the mess", detail: "Handle repeated messages and crashes, and spot a log that was tampered with." },
  ],
  concepts,
  gaQuestions,
  practice: [...practice, ...gaPractice],
  lenses,
  links: [
    {
      group: "Official course pages",
      items: [
        { label: "Week 8 overview", url: `${W}/` },
        { label: "Prompt injection and the lethal trifecta", url: `${W}/01-prompt-injection-and-lethal-trifecta/` },
        { label: "MCP and tool security", url: `${W}/02-mcp-and-tool-security/` },
        { label: "Agent standards", url: `${W}/03-agent-standards/` },
        { label: "Tracing and evals", url: `${W}/04-tracing-and-evals/` },
        { label: "Long-horizon agents", url: `${W}/05-long-horizon-agents/` },
        { label: "Watch list", url: `${W}/06-watch-list/` },
        { label: "GA8 (the graded assignment)", url: "https://exam.sanand.workers.dev/tds-2026-09-ga8" },
      ],
    },
    {
      group: "Gentle extras",
      items: [
        { label: "OpenTelemetry GenAI conventions", url: "https://opentelemetry.io/docs/specs/semconv/gen-ai/", note: "the current attribute names" },
        { label: "Model Context Protocol", url: "https://modelcontextprotocol.io", note: "the official MCP site" },
      ],
    },
  ],
};
