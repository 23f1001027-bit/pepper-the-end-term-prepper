import type { ShelfItem, WeekContent } from "./types";
import { ga0 } from "./ga0";
import { ga1 } from "./ga1";
import { ga2 } from "./ga2";
import { ga3 } from "./ga3";

/** Every case on the shelf. "soon" = not stocked in Pepper yet (we add them week by week). */
export const SHELF: ShelfItem[] = [
  {
    slug: "ga0", kind: "ga", spineLabel: "WEEK", spineNumber: "00",
    title: "Bootcamp", subtitle: "Bridge course + GA0",
    tagline: "Terminals, Python, HTTP, Git — and a first taste of everything.",
    art: "bootcamp",
    colors: { bg: "#13201b", fg: "#e9ffe9", accent: "#39ff88", spine: "#1fa463", spineText: "#0b1a12" },
    status: "available", schedule: "Released 16 Sep · Due 11 Oct 2026",
    officialUrl: "https://exam.sanand.workers.dev/tds-2026-09-ga0",
    topics: ["Linux & CLI", "Python & uv", "HTTP & DevTools", "Git & GitHub", "FastAPI", "LLM basics", "Charts"],
  },
  {
    slug: "ga1", kind: "ga", spineLabel: "WEEK", spineNumber: "01",
    title: "Dev Toolkit", subtitle: "Dev environment & tooling",
    tagline: "VS Code, uv, Bash, Git, SQLite, HTTP clients, data formats.",
    art: "toolkit",
    colors: { bg: "#f4c22b", fg: "#161513", accent: "#2f5bea", spine: "#f4c22b", spineText: "#161513" },
    status: "available", schedule: "Released 30 Sep · Due 18 Oct 2026",
    officialUrl: "https://exam.sanand.workers.dev/tds-2026-09-ga1",
    topics: ["VS Code", "uv", "Bash", "Git", "Data formats", "SQLite", "HTTP clients", "GitHub Pages", "LaTeX"],
  },
  {
    slug: "ga2", kind: "ga", spineLabel: "WEEK", spineNumber: "02",
    title: "Deploy Day", subtitle: "Deployment & API engineering",
    tagline: "FastAPI, CORS, OAuth, Docker, observability, local LLMs.",
    art: "deploy",
    colors: { bg: "#2f5bea", fg: "#ffffff", accent: "#f4c22b", spine: "#2f5bea", spineText: "#ffffff" },
    status: "available", schedule: "Released 07 Oct · Due 18 Oct 2026",
    officialUrl: "https://exam.sanand.workers.dev/tds-2026-09-ga2",
    topics: ["FastAPI", "CORS", "OAuth", "Docker", "Observability", "Local LLMs"],
  },
  {
    slug: "p1", kind: "project", spineLabel: "PROJECT", spineNumber: "01",
    title: "Project One", subtitle: "The first build",
    tagline: "Ship a real thing, end to end.",
    art: "project1",
    colors: { bg: "#f26b21", fg: "#161513", accent: "#fff6d8", spine: "#161513", spineText: "#f26b21" },
    status: "soon", schedule: "Released 17 Oct · Due 17 Nov 2026",
    officialUrl: "https://exam.sanand.workers.dev/tds-2026-09-p1",
    topics: ["Project 1"],
  },
  {
    slug: "ga3", kind: "ga", spineLabel: "WEEK", spineNumber: "03",
    title: "Prompt Quest", subtitle: "LLMs & AI agents",
    tagline: "Prompting, structured output, embeddings, context engineering.",
    art: "prompt",
    colors: { bg: "#f05aa5", fg: "#161513", accent: "#fff", spine: "#f05aa5", spineText: "#161513" },
    status: "available", schedule: "Released 21 Oct · Due 31 Oct 2026",
    officialUrl: "https://exam.sanand.workers.dev/tds-2026-09-ga3",
    topics: ["Prompting", "Structured output", "Embeddings", "Agents", "Prompt caching"],
  },
  {
    slug: "ga4", kind: "ga", spineLabel: "WEEK", spineNumber: "04",
    title: "Retrieval Raid", subtitle: "RAG & hybrid RAG",
    tagline: "Chunking, hybrid search, reranking, grounding, evals.",
    art: "rag",
    colors: { bg: "#10a39b", fg: "#fff", accent: "#fff6d8", spine: "#10a39b", spineText: "#fff" },
    status: "soon", schedule: "Released 04 Nov · Due 15 Nov 2026",
    officialUrl: "https://exam.sanand.workers.dev/tds-2026-09-ga4",
    topics: ["Vector DBs", "Chunking", "Hybrid search", "Reranking", "RAGAS"],
  },
  {
    slug: "ga5", kind: "ga", spineLabel: "WEEK", spineNumber: "05",
    title: "Agent Arena", subtitle: "Agentic AI",
    tagline: "Tool calling, MCP, memory, loops, sandboxes, failure modes.",
    art: "agents",
    colors: { bg: "#8b7cf6", fg: "#fff", accent: "#f4c22b", spine: "#8b7cf6", spineText: "#fff" },
    status: "soon", schedule: "Released 16 Nov · Due 27 Nov 2026",
    officialUrl: "https://exam.sanand.workers.dev/tds-2026-09-ga5",
    topics: ["Tool calling", "MCP", "Agent memory", "Sandboxing", "Evals"],
  },
  {
    slug: "roe", kind: "exam", spineLabel: "ROE", spineNumber: "★",
    title: "Remote Online Exam", subtitle: "45 minutes. Good luck.",
    tagline: "The famously impossible one.",
    art: "roe",
    colors: { bg: "#e5484d", fg: "#fff", accent: "#161513", spine: "#e5484d", spineText: "#fff" },
    status: "soon", schedule: "Sun 29 Nov 2026, 1:00 PM",
    officialUrl: "https://exam.sanand.workers.dev/tds-2026-09-roe",
    topics: ["Everything so far"],
  },
  {
    slug: "p2", kind: "project", spineLabel: "PROJECT", spineNumber: "02",
    title: "Project Two", subtitle: "The bigger build",
    tagline: "Agents, deployed. For real.",
    art: "project2",
    colors: { bg: "#161513", fg: "#f4c22b", accent: "#f05aa5", spine: "#f4c22b", spineText: "#161513" },
    status: "soon", schedule: "Released 02 Dec · Due 21 Dec 2026",
    topics: ["Project 2"],
  },
  {
    slug: "ga6", kind: "ga", spineLabel: "WEEK", spineNumber: "06",
    title: "Swarm Theory", subtitle: "Agentic organisation",
    tagline: "Delegation, agent loops, sub-agents, swarms, shared memory.",
    art: "swarm",
    colors: { bg: "#fff6d8", fg: "#161513", accent: "#f26b21", spine: "#fff6d8", spineText: "#161513" },
    status: "soon", schedule: "Released 09 Dec · Due 21 Dec 2026",
    officialUrl: "https://exam.sanand.workers.dev/tds-2026-09-ga6",
    topics: ["Delegation", "Agent loops", "Sub-agents", "Swarms"],
  },
  {
    slug: "ga7", kind: "ga", spineLabel: "WEEK", spineNumber: "07",
    title: "Security Siege", subtitle: "Security, from the web up",
    tagline: "OWASP, injection, IDOR, JWT, TLS, secrets, SBOMs.",
    art: "security",
    colors: { bg: "#1c1c1a", fg: "#39ff88", accent: "#e5484d", spine: "#2a2a27", spineText: "#39ff88" },
    status: "soon", schedule: "Released 09 Dec · Due 21 Dec 2026",
    officialUrl: "https://exam.sanand.workers.dev/tds-2026-09-ga7",
    topics: ["OWASP", "XSS", "IDOR", "JWT", "TLS", "Secrets"],
  },
  {
    slug: "ga8", kind: "ga", spineLabel: "WEEK", spineNumber: "08",
    title: "Trifecta", subtitle: "AI security & agent engineering",
    tagline: "Prompt injection, MCP security, tracing & evals.",
    art: "aisec",
    colors: { bg: "#e9e4ff", fg: "#161513", accent: "#8b7cf6", spine: "#c8bdfc", spineText: "#161513" },
    status: "soon", schedule: "Due 28 Dec 2026",
    topics: ["Prompt injection", "Lethal trifecta", "MCP security", "Tracing"],
  },
  {
    slug: "endterm", kind: "exam", spineLabel: "FINAL", spineNumber: "✦",
    title: "End Term", subtitle: "Sun 10 Jan 2027 · in person",
    tagline: "The final boss. Reasoning, not recall.",
    art: "finalboss",
    colors: { bg: "#0d0d0c", fg: "#fff6d8", accent: "#f4c22b", spine: "#f4c22b", spineText: "#0d0d0c" },
    status: "soon", schedule: "Sun 10 Jan 2027",
    topics: ["All weeks", "Scenario reasoning"],
  },
];

export const CONTENT: Record<string, WeekContent> = { ga0, ga1, ga2, ga3 };

export function shelfItem(slug: string) {
  return SHELF.find((s) => s.slug === slug);
}
export function weekContent(slug: string) {
  return CONTENT[slug];
}
