import type { GALens } from "../types";
import { L } from "../lens";

/** Claude's guesses at what each GA2 question could be teaching. Not the course team's stated aims. */
export const lenses: Record<string, GALens> = {
  "termlog-httpbin": L(
    "curl lets you speak HTTP directly, without an app getting in the way.",
    "Sending GET, POST and custom headers to an echo service and reading what comes back.",
    "Testing an API by hand is the quickest way to tell whether a bug is in the client or the server.",
    "A developer reproduces a customer's failing request with one curl command.",
  ),
  "model-disagree": L(
    "Bigger models aren't just 'the same but better'; they can behave differently.",
    "A tricky question that the small model gets wrong and the large one gets right.",
    "Picking a model is a trade-off between cost, speed and quality for your task.",
    "A company uses a small model for simple tagging and a large one for complex answers.",
  ),
  "stats-cors": L(
    "CORS lets a server choose which websites' browser code may read its responses.",
    "Allowing exactly one origin and rejecting all the others.",
    "Too-open CORS can let other websites read data meant only for yours.",
    "A bank API that only its own web app can call from a browser.",
  ),
  "token-verify": L(
    "A token must be checked for signature, expiry and audience, not just decoded.",
    "Rejecting a token that is genuine but expired, or meant for another app.",
    "Skipping one check is a classic way that logins get bypassed.",
    "A token issued for app A being accepted by app B, giving access it shouldn't.",
  ),
  "config-layers": L(
    "Merging settings in a fixed priority order gives predictable results.",
    "Defaults, then a file, then environment variables, then command-line flags.",
    "Clear layering lets the same code run safely in dev, test and production.",
    "Staging points at a test database purely through its config layer.",
  ),
  "compose-redis": L(
    "Several containers can be started together and talk to each other by name.",
    "An API container reaching `redis:6379` inside a compose network.",
    "Compose files make multi-service setups repeatable on any machine.",
    "A new team member runs the whole app stack with one command on day one.",
  ),
  "analytics-endpoint": L(
    "An API key is the simplest gate between your endpoint and the world.",
    "Returning 401 when the key is missing, and a summary when it's right.",
    "Even internal endpoints need access control once they're online.",
    "A partner gets its own key, which can be revoked if it leaks.",
  ),
  "observability": L(
    "A service should tell you how it's doing: counts, health and readable logs.",
    "A `/health` route and one JSON log line per request.",
    "You can't fix what you can't see; observability shortens outages.",
    "An on-call engineer finds the failing route in minutes by searching the JSON logs.",
  ),
  "local-llm-tunnel": L(
    "A local model can speak the same API shape as a cloud one.",
    "Pointing an OpenAI-style client at your own machine through a tunnel.",
    "A common API shape makes switching between local and hosted models easy.",
    "A startup prototypes on a local model, then swaps to a hosted one by changing a URL.",
  ),
  "local-llm-extract": L(
    "LLM output must be validated before you trust it as data.",
    "Checking the returned JSON against a schema and retrying if it fails.",
    "Turning messy text into structured fields is one of the most common uses of LLMs.",
    "Extracting name, date and amount from thousands of free-text receipts.",
  ),
  "orders-api": L(
    "Real APIs must cope with retries, long lists and heavy callers.",
    "An idempotency key so the same order isn't created twice.",
    "Duplicate charges and overloaded servers are expensive, so APIs guard against both.",
    "A shop that never double-charges a customer whose payment request was retried.",
  ),
  "middleware-stack": L(
    "Middleware adds the same behaviour to every request in one place.",
    "CORS, a rate limit and a request ID all wrapped around one API.",
    "Shared concerns belong in middleware, not copied into every route.",
    "A request ID that lets support trace one customer's request through every log.",
  ),
  "stream-rebuild": L(
    "Streamed text arrives in byte chunks that can split a character in half.",
    "Buffering bytes so an emoji split across two chunks still decodes correctly.",
    "Streaming feels faster for users, but the decoding has to be careful.",
    "A chat app that shows broken characters in Hindi text until the bug is fixed.",
  ),
  "build-cache": L(
    "Container builds reuse cached steps until something they depend on changes.",
    "Changing one source file reruns only the steps after the copy that includes it.",
    "Ordering build steps well can cut build times from minutes to seconds.",
    "A team installs dependencies before copying code, so daily builds take seconds.",
  ),
  "modelfile": L(
    "You can package a model with fixed settings and its own personality.",
    "A Modelfile with a set temperature and a system prompt.",
    "Teams pin model behaviour so everyone gets the same assistant.",
    "A company ships an internal 'policy helper' model with locked-down settings.",
  ),
};
