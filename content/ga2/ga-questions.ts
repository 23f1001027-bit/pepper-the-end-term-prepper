import type { GAQuestion } from "../types";

/**
 * GA questions, summarised in our own words: just what each task was about.
 * The official GA page has the real question. Each student writes their own takeaways in the notes box.
 */
export const gaQuestions: GAQuestion[] = [
  { id: "termlog-httpbin", title: "HTTP practice in a recorded terminal", marks: 2, ask: ["Record a terminal session that works through a set of HTTP requests with curl against an echo service."] },
  { id: "model-disagree", title: "Make two models disagree", marks: 2, ask: ["Write one prompt that a smaller and a larger model answer differently."] },
  { id: "stats-cors", title: "Statistics API with strict CORS", marks: 1.5, ask: ["Deploy an API that computes simple statistics and lets only one chosen website call it from a browser."] },
  { id: "token-verify", title: "Check sign-in tokens", marks: 2, ask: ["Build an endpoint that decides whether a sign-in token is genuine, still valid and meant for your app."] },
  { id: "config-layers", title: "Layered settings, resolved", marks: 1, ask: ["Build a service that merges settings from several layers in priority order and reports the result."] },
  { id: "compose-redis", title: "Two containers and a tunnel", marks: 2, ask: ["Run an API and a Redis store together with a compose file, and share the API through a tunnel."] },
  { id: "analytics-endpoint", title: "Key-protected analytics endpoint", marks: 1.5, ask: ["Deploy an endpoint that checks an API key and summarises a batch of events sent to it."] },
  { id: "observability", title: "Counters, health checks and JSON logs", marks: 1.5, ask: ["Add a request counter, a health check and structured logs to an API, and deploy it."] },
  { id: "local-llm-tunnel", title: "A local LLM, reachable online", marks: 1, ask: ["Run a local LLM behind an OpenAI-style endpoint and make it reachable through a tunnel."] },
  { id: "local-llm-extract", title: "Local LLM that returns clean JSON", marks: 2, ask: ["Wrap a local LLM in an endpoint that pulls fixed fields out of messy text and returns validated JSON."] },
  { id: "orders-api", title: "Retries, pages and rate limits", marks: 2, ask: ["Build an orders API where retries don't create duplicates, long lists come in pages, and heavy callers get slowed down."] },
  { id: "middleware-stack", title: "A stack of middleware", marks: 1.5, ask: ["Combine several middleware layers on one API: cross-origin rules, a rate limit and a request ID."] },
  { id: "stream-rebuild", title: "Rebuild a streamed reply", marks: 1.5, ask: ["Piece together a model's streamed reply from raw byte chunks without breaking characters that were split across chunks."] },
  { id: "build-cache", title: "Which build steps rerun?", marks: 1.5, ask: ["Work out which steps of a container build must run again after a change."] },
  { id: "modelfile", title: "A custom local model", marks: 2, ask: ["Record yourself creating a custom local model with fixed settings and its own system prompt."] },
];
