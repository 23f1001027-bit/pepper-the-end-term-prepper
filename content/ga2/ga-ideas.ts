import type { Concept } from "../types";

/** Ideas the GA adds to Week 2. The GA has no official list of what it teaches, so this is Claude's reading of it. */
export const gaIdeas: Concept[] = [
  {
    id: "streaming-bytes", title: "Streaming: a reply that arrives in pieces", kicker: "mind the gaps",
    color: "blue", visual: "stream-bytes", tier: "ga", added: true, minutes: 5,
    ga: ["ga2/stream-rebuild"],
    simple: [
      "When a chatbot types its answer word by word, the server is **streaming**: sending pieces (**chunks**) as soon as they're ready, instead of waiting for the end.",
      "The pieces are cut by **size**, not by meaning. One can end in the middle of a word, a line of JSON, or even a **single character**. An emoji takes 4 bytes, so half of it might be in one chunk and half in the next.",
      "The cure is a **buffer**. Add each piece to what's left over, take out everything that's complete, and keep the rest for next time. When the stream ends, deal with whatever is still in the buffer.",
    ],
    remember: ["Chunks are cut anywhere, even inside a character.", "Buffer: add, take out what's complete, keep the rest.", "At the end, empty the buffer."],
    terms: [
      { term: "Chunk", def: "One piece of a streamed reply. Its size means nothing special." },
      { term: "UTF-8", def: "The usual way to store text as bytes: 1 byte for plain English letters, up to 4 for others." },
      { term: "SSE", def: "Server-sent events: a simple format for streaming, with lines that start with `data:`." },
      { term: "�", def: "The replacement character. It means some bytes didn't make sense on their own." },
    ],
    deeper: ["Many bugs here hide in testing, because on a fast local network each chunk happens to hold one neat message. Test with a **tiny chunk size**, like 1 to 3 bytes, and the bug shows up at once."],
    quiz: [{ id: "streaming-bytes-q1", q: "Your code runs `JSON.parse` on every chunk. It works locally and fails now and then in production. Why?", options: ["Production uses a different kind of JSON", "A chunk can hold only part of a message", "JSON can't be streamed", "The chunks arrive in random order"], answer: 1, why: "Chunk edges don't follow message edges. Collect the pieces until a full line has arrived, then parse it." }],
  },
  {
    id: "compose-services", title: "Two containers that talk to each other", kicker: "localhost means me",
    color: "teal", visual: "compose-net", tier: "ga", added: true, minutes: 4,
    ga: ["ga2/compose-redis"],
    simple: [
      "Real apps are often several containers: one runs your code, another runs a database or a store like Redis. **Compose** starts them together from one file and puts them on a **private network**.",
      "On that network each service is reached by its **name**: `redis:6379`. Inside a container, `localhost` means **that container itself**, so your API would be looking for Redis in the wrong room.",
      "Two more things to plan for. **Started isn't ready**: use a health check, so that your app waits until the database can answer. And containers are throwaway, so anything worth keeping goes in a **volume**.",
    ],
    remember: ["Use the service name, not `localhost`.", "Wait for healthy, not just started.", "Keep data in a volume."],
    terms: [
      { term: "Service", def: "One entry in the Compose file: a container and its settings." },
      { term: "Redis", def: "A very fast store that keeps data in memory. Popular for counters and caches." },
      { term: "Health check", def: "A small command that Docker runs regularly to ask “can you do your job yet?”" },
      { term: "Volume", def: "Storage that lives outside the container and survives when it's replaced." },
    ],
    deeper: ["Only publish the ports that people outside need. Your API needs one. Redis doesn't: other containers can already reach it on the private network, and an open database port is an invitation."],
    quiz: [{ id: "compose-services-q1", q: "An API container can't connect to `localhost:5432`, where the `db` service should be. What's the fix?", options: ["Connect to `db:5432`", "Open port 5432 to the internet", "Put both programs in one container", "Restart until it works"], answer: 0, why: "Each container has its own `localhost`. Services find each other by name." }],
  },
  {
    id: "middleware-order", title: "Middleware: layers around your app", kicker: "order changes everything",
    color: "orange", visual: "middleware-onion", tier: "ga", added: true, minutes: 4,
    ga: ["ga2/middleware-stack", "ga2/stats-cors"],
    simple: [
      "Some jobs are the same for every request: give it an ID, check how often someone calls, add CORS headers, write a log line. Instead of repeating them in each route, you wrap the app in **middleware**.",
      "Think of an **onion**. A request passes through the layers from the outside in, reaches your code, and the reply comes back out through the same layers. Any layer can answer early and send the request straight back.",
      "That's why **order matters**. If a rate limiter sits outside CORS, its “429, slow down” leaves without CORS headers. The browser then hides it and shows a CORS error instead, and you go looking in the wrong place.",
    ],
    remember: ["In through every layer, out through the same ones.", "A layer that says no skips everything inside it.", "In FastAPI, the middleware you add **last** is the **outermost**."],
    terms: [
      { term: "Preflight", def: "A small `OPTIONS` request the browser sends first, to ask whether the real one is allowed." },
      { term: "Rate limit", def: "A cap on how many requests one client can make in a period. Over it: status 429." },
      { term: "Request ID", def: "A unique label for one request, so that every log line about it can be found together." },
    ],
    deeper: ["Count a rate limit **per client**, not for everyone together, or one busy visitor locks out all the others. And when you refuse, send `Retry-After`, so polite clients know how long to wait."],
    quiz: [{ id: "middleware-order-q1", q: "A reply of 429 shows up in the browser as a CORS error. What's the likely cause?", options: ["The browser is out of date", "The API key is wrong", "The rate limiter answered before the CORS layer could add its headers", "429 always looks like that"], answer: 2, why: "The limiter sits outside CORS, so its reply never passes through the CORS layer." }],
  },
];
