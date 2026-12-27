import type { WeekContent } from "../types";
import { concepts } from "./concepts";
import { gaIdeas } from "./ga-ideas";
import { gaPractice } from "./ga-practice";
import { gaQuestions } from "./ga-questions";
import { practice } from "./practice";
import { lenses } from "./lens";

const W = "https://tds.s-anand.net/2026-09/week-2";

export const ga2: WeekContent = {
  slug: "ga2",
  intro: [
    "Week 2 is about **putting your code on the internet**: a small API, the browser's rules for calling it, settings and secrets, containers, and how to tell whether it's healthy once it's live.",
    "Start with the five **must-know** ideas. The rest are short extras, including three ideas that the graded assignment adds.",
  ],
  outcomes: [
    { title: "Read a small FastAPI app", detail: "Tell path, query and body apart, and what 404, 405 and 422 mean." },
    { title: "Fix a CORS error", detail: "Know it's the browser's rule, and allow the right origin on the API." },
    { title: "Keep settings and secrets out of code", detail: "Know which settings layer wins, and keep `.env` out of Git." },
    { title: "Build containers that rebuild fast", detail: "Order Dockerfile steps so a code change skips the slow install." },
    { title: "Tell logs, metrics and health checks apart", detail: "Know which one answers which question about a live app." },
    { title: "Handle streams, containers and layers", detail: "Rebuild a reply from pieces, connect two containers, and put middleware in the right order." },
  ],
  concepts: [...concepts, ...gaIdeas],
  gaQuestions,
  practice: [...practice, ...gaPractice],
  lenses,
  links: [
    {
      group: "Official course pages",
      items: [
        { label: "FastAPI", url: `${W}/01-fastapi/` },
        { label: "CORS & middleware", url: `${W}/02-cors-middleware/` },
        { label: "Google OAuth", url: `${W}/03-google-oauth/` },
        { label: "Config management", url: `${W}/05-config-management/` },
        { label: "Docker / Podman Compose", url: `${W}/06-docker-compose/` },
        { label: "Deployment platforms", url: `${W}/07-deployment-platforms/` },
        { label: "Logging & testing", url: `${W}/08-logging-testing/` },
        { label: "Observability", url: `${W}/09-observability/` },
        { label: "Cloudflare tunnels", url: `${W}/10-cloudflare-tunnels/` },
        { label: "Local LLMs: basics", url: `${W}/11-local-llms-1-basics/` },
        { label: "Local LLMs: LM Studio & Ollama", url: `${W}/11-local-llms-2-lmstudio-ollama/` },
        { label: "Local LLMs: llama.cpp & vLLM", url: `${W}/11-local-llms-3-llamacpp-vllm/` },
        { label: "GA2 (the graded assignment)", url: "https://exam.sanand.workers.dev/tds-2026-09-ga2" },
      ],
    },
    {
      group: "Gentle extras",
      items: [
        { label: "FastAPI tutorial", url: "https://fastapi.tiangolo.com/tutorial/", note: "the official step-by-step guide" },
        { label: "MDN: CORS", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS", note: "how browsers decide, with diagrams" },
        { label: "jwt.io", url: "https://www.jwt.io/", note: "paste a token, see its three parts" },
        { label: "Ollama", url: "https://ollama.com/", note: "run open models locally" },
      ],
    },
  ],
};
