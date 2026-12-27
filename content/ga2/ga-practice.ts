import { fromTheGA } from "../ga-make";

/** Week 2: the ideas the GA adds. AI-generated for self-practice, NOT official. */
export const gaPractice = fromTheGA(2, [
  ["Streaming", "streaming-bytes", "A streamed reply shows `caf�` followed by `�s` instead of `cafés`. What's the best fix?",
    ["Use one decoder for the whole stream, so that it keeps unfinished bytes for the next chunk"], ["Ask the server not to use accents", "Replace every � with an e", "Decode every chunk twice and keep whichever of the two results has fewer strange characters in it"],
    "The é takes two bytes, and the chunk ended between them. A streaming decoder waits for the second one.", "stream-rebuild"],
  ["Containers together", "compose-services", "In Compose, a `web` service must use a `cache` service that runs Redis on port 6379. Which steps help? Pick all that apply.",
    ["Connect to `cache:6379`", "Make `web` wait until `cache` passes its health check", "Put Redis's data in a volume if it has to survive a rebuild"], ["Connect to `localhost:6379`", "Open port 6379 to the whole internet"],
    "Services reach each other by name on a private network. `localhost` would mean the `web` container itself, and a public database port only adds risk.", "compose-redis"],
  ["Middleware order", "middleware-order", "In a FastAPI app you add the rate limiter **first** and the CORS middleware **last**. What happens to a “429 Too Many Requests” reply?",
    ["It passes through CORS on its way out, so the page can read it"], ["It never leaves the server", "It leaves without CORS headers, so the browser hides it from the page", "It turns into a 200"],
    "The one added last is the outermost. The refusal comes from inside, so CORS can still add its headers.", "middleware-stack"],
]);
