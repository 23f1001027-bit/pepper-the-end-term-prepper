import type { WeekContent } from "../types";
import { concepts } from "./concepts";
import { gaIdeas } from "./ga-ideas";
import { gaPractice } from "./ga-practice";
import { gaQuestions } from "./ga-questions";
import { practice } from "./practice";
import { lenses } from "./lens";

const W = "https://tds.s-anand.net/2026-09/week-3";

export const ga3: WeekContent = {
  slug: "ga3",
  intro: [
    "Week 3 is about **working with LLMs as a developer**: writing prompts that work, getting clean JSON back, searching by meaning, keeping costs down, and building agents that can't be talked into mistakes.",
    "Start with the five **must-know** ideas. The rest are short extras, including three ideas that the graded assignment adds.",
  ],
  outcomes: [
    { title: "Write a clear prompt", detail: "Give the task, context, format and an example, with pasted text wrapped in delimiters." },
    { title: "Get JSON your code can rely on", detail: "Describe a schema, use enums, and validate every reply." },
    { title: "Search by meaning", detail: "Know what embeddings and cosine similarity do, and why one model must serve both sides." },
    { title: "Estimate and cut LLM costs", detail: "Count tokens, see why agents get expensive, and order prompts so caching helps." },
    { title: "Keep agents safe", detail: "Treat outside text as data, and enforce permissions and approvals in code." },
    { title: "Decide when an agent may act", detail: "Match an approval to the exact action, and look for evidence before you fix anything." },
  ],
  concepts: [...concepts, ...gaIdeas],
  gaQuestions,
  practice: [...practice, ...gaPractice],
  lenses,
  links: [
    {
      group: "Official course pages",
      items: [
        { label: "Prompt engineering 1: foundations", url: `${W}/01-prompt-engineering-1-foundations/` },
        { label: "Prompt engineering 2: reasoning & output control", url: `${W}/01-prompt-engineering-2-reliable-reasoning-output-control/` },
        { label: "Prompt engineering 3: production practice", url: `${W}/01-prompt-engineering-3-prompted-applications-production-practice/` },
        { label: "LLM architecture survey", url: `${W}/llm-architecture-survey/` },
        { label: "Context engineering", url: `${W}/context-engineering/` },
        { label: "Structured output", url: `${W}/structured-output/` },
        { label: "Multimodal inputs", url: `${W}/multimodal-inputs/` },
        { label: "Prompt caching", url: `${W}/prompt-caching/` },
        { label: "Vector embeddings", url: `${W}/vector-embeddings/` },
        { label: "Similarity search", url: `${W}/similarity-search/` },
        { label: "LLM & agent costs", url: `${W}/llm-agent-costs/` },
        { label: "LLM CLI tools", url: `${W}/llm-cli-tools/` },
        { label: "AI coding assistants", url: `${W}/ai-coding-assistants/` },
        { label: "LangSmith & LiteLLM", url: `${W}/langsmith-litellm/` },
        { label: "WebMCP", url: `${W}/webmcp/` },
        { label: "GA3 (the graded assignment)", url: "https://exam.sanand.workers.dev/tds-2026-09-ga3" },
      ],
    },
    {
      group: "Gentle extras",
      items: [
        { label: "Tokenizer playground", url: "https://platform.openai.com/tokenizer", note: "see how text splits into tokens" },
        { label: "OWASP Top 10 for LLM apps", url: "https://genai.owasp.org/llm-top-10/", note: "the common ways LLM apps go wrong" },
        { label: "Pydantic docs", url: "https://docs.pydantic.dev/latest/", note: "schemas and validation in Python" },
      ],
    },
  ],
};
