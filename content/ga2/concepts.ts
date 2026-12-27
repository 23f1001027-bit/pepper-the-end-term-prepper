import type { Concept } from "../types";

/**
 * Week 2 explainer — putting code on the internet, safely.
 * Each idea: plain words, a picture to poke, 2–3 lines to remember, a few words decoded, one easy check.
 * Anything technical lives in "deeper" (optional, folded away).
 */
export const concepts: Concept[] = [
  // ─────────────────────────── MUST KNOW ───────────────────────────
  {
    id: "fastapi",
    ga: ["ga0/fastapi", "ga2/analytics-endpoint"],
    title: "FastAPI: a tiny web API",
    kicker: "a menu of URLs, each with a function behind it",
    color: "teal",
    visual: "fastapi-routes",
    tier: "must",
    minutes: 5,
    simple: [
      "An **API** is a program that waits for requests and answers with data (usually JSON). **FastAPI** is a Python library for writing one with very little code.",
      "You write ordinary Python functions and put a label on top, like `@app.get(\"/items/{item_id}\")`. That label says: “when someone asks for this URL with this method, run this function”. Each label-plus-function is a **route**.",
      "FastAPI also **checks the input for you**. If a function expects a number and gets “abc”, FastAPI replies with an error (422) before your code even runs.",
    ],
    remember: [
      "Run it with `uvicorn main:app --reload` (file `main.py`, object `app`). Free docs appear at `/docs`.",
      "`/items/{item_id}` → **path** parameter · `?q=red` → **query** parameter · JSON sent in a POST → **body**.",
      "404 = no such URL · 405 = URL exists but not with that method · 422 = the input didn't match what the function expects.",
    ],
    terms: [
      { term: "Route", def: "One URL + method (like GET /items) and the function that answers it." },
      { term: "Uvicorn", def: "The small server program that actually listens for requests and hands them to FastAPI." },
      { term: "Pydantic model", def: "A class that describes the shape of some JSON (which fields, which types). FastAPI uses it to check the body." },
    ],
    deeper: [
      "Write `def` routes for normal code and `async def` routes when you `await` slow things like HTTP calls; FastAPI handles both.",
      "Return a `dict` or a Pydantic model and FastAPI turns it into JSON. Raise `HTTPException(status_code=404)` to send an error on purpose.",
      "`response_model=` on a route trims the output to the fields you promised, which also stops you leaking extra fields by accident.",
    ],
    quiz: [
      {
        id: "fastapi-q1",
        q: "Your route is `@app.get(\"/items/{item_id}\")` with `item_id: int`. Someone requests `/items/abc`. What happens?",
        options: [
          "FastAPI crashes",
          "FastAPI replies 422: the input didn't match the expected type",
          "It returns item number 0",
          "The browser fixes it to a number",
        ],
        answer: 1,
        why: "FastAPI checks types before calling your function. “abc” isn't an integer, so it answers 422 with a message saying which field was wrong.",
      },
    ],
  },
  {
    id: "cors",
    ga: ["ga2/stats-cors"],
    title: "CORS: who may call your API from a browser",
    kicker: "a guest list the browser checks for you",
    color: "orange",
    visual: "cors-check",
    tier: "must",
    minutes: 5,
    simple: [
      "Browsers protect you: JavaScript on one website **can't read** replies from a different website's API, unless that API says it's allowed. This rule is **CORS**.",
      "The API says it by adding a header like `Access-Control-Allow-Origin: https://my-app.com`. Think of it as a **guest list**: the browser checks the list, and only then lets the page's JavaScript see the answer.",
      "CORS is **only a browser rule**. `curl`, Python and Postman ignore it completely. So “it works in curl but not in my web page” almost always means a CORS setting.",
    ],
    remember: [
      "A CORS error is the **browser** blocking the page, not the server refusing. Fix it on the API side by allowing the page's origin.",
      "Origin = scheme + host + port. `http://localhost:3000` and `http://localhost:5173` are **different** origins.",
      "`*` (anyone) is fine for public, read-only data, but browsers refuse `*` when cookies or logins are involved. List exact origins then.",
    ],
    terms: [
      { term: "Origin", def: "Where a page came from: `https://example.com:443`. Change any part and it's a different origin." },
      { term: "Preflight", def: "A quick OPTIONS request the browser sends first, for anything beyond a simple GET, to ask “may I?”" },
      { term: "Middleware", def: "Code that runs around every request, before and after your route. CORS handling is one." },
    ],
    deeper: [
      "In FastAPI: `app.add_middleware(CORSMiddleware, allow_origins=[...], allow_methods=[...], allow_headers=[...])`.",
      "Sending JSON (`Content-Type: application/json`) or an `Authorization` header makes a request “non-simple”, which triggers a preflight. If the OPTIONS reply lacks the right headers, the real request is never sent.",
      "CORS doesn't protect your server from scripts or bots; it protects users' browsers. Real access control still needs authentication.",
    ],
    quiz: [
      {
        id: "cors-q1",
        q: "Your API works from `curl`, but your web page gets a CORS error calling it. What's the usual fix?",
        options: [
          "Rewrite the API in another language",
          "Tell users to switch browsers",
          "Allow the web page's origin in the API's CORS settings",
          "Use `curl` from the web page instead",
        ],
        answer: 2,
        why: "curl ignores CORS; browsers enforce it. Adding the page's exact origin to the API's allowed origins lets the browser hand over the response.",
      },
    ],
  },
  {
    id: "config",
    ga: ["ga1/config-precedence", "ga2/config-layers"],
    title: "Settings and secrets live outside the code",
    kicker: "the same app, different settings in each place",
    color: "green",
    visual: "config-layers",
    tier: "must",
    minutes: 4,
    simple: [
      "Your app needs settings: a port, a debug switch, an API key. **Don't write them into the code.** Put them in environment variables or a `.env` file instead, so the same code runs on your laptop and on a server with different settings.",
      "Settings often come from **layers**: built-in defaults, then a config file, then `.env`, then real environment variables. A **later layer wins**. That's how a server can override just one value.",
      "Secrets (API keys, passwords) go in `.env`, and `.env` goes in `.gitignore`. Share a `.env.example` with fake values so others know what to fill in.",
    ],
    remember: [
      "Never commit `.env`. Commit `.env.example` with placeholder values instead.",
      "Common order, weakest to strongest: defaults → config file → `.env` → environment variables → command-line flags.",
      "If a required setting is missing, the app should **refuse to start** with a clear message, not fail later.",
    ],
    terms: [
      { term: "Environment variable", def: "A named value the operating system gives a program, like `API_KEY=abc`. Read it in Python with `os.environ`." },
      { term: ".env file", def: "A text file of `NAME=value` lines that a library loads into the environment when the app starts." },
      { term: "Fail fast", def: "Check settings at startup and stop immediately if one is wrong, instead of crashing mid-request." },
      { term: "Precedence", def: "Which setting wins when several places set the same thing." },
    ],
    deeper: [
      "`pydantic-settings` reads environment variables and `.env` into a typed class, so a missing or wrongly typed setting stops the app at startup.",
      "`export NAME=value` sets a variable for the current terminal; `NAME=value command` sets it for one command only.",
      "If a secret was ever committed, deleting the file isn't enough (Git history keeps it). Revoke or rotate the key first.",
    ],
    quiz: [
      {
        id: "config-q1",
        q: "Defaults say `port=8000`, `.env` says `port=9000`, and the environment variable says `port=7000`. With the usual order, which port is used?",
        options: ["8000", "9000", "Whichever was written last in the code", "7000"],
        answer: 3,
        why: "Real environment variables usually beat `.env`, which beats defaults. That lets a server override one value without editing files.",
      },
    ],
  },
  {
    id: "docker",
    ga: ["ga2/build-cache"],
    title: "Containers: ship the whole kitchen",
    kicker: "an image is the recipe, a container is the meal",
    color: "blue",
    visual: "docker-cache",
    tier: "must",
    minutes: 5,
    simple: [
      "“Works on my machine” happens because computers differ. A **container** packs your app **with** its Python, packages and settings, so it runs the same everywhere.",
      "A **Dockerfile** is the recipe: start from a base (like `python:3.12-slim`), copy files in, install packages, say how to start. Building it gives an **image**; running an image gives a **container**.",
      "Each step in the Dockerfile is a **layer**, and unchanged layers are reused from cache. Put things that rarely change (installing packages) **before** things that change often (your code), and rebuilds take seconds instead of minutes.",
    ],
    remember: [
      "Image = the packaged recipe. Container = a running copy of it. You can run many containers from one image.",
      "Copy `requirements.txt`, install, **then** copy your code. Changing code then skips the slow install step.",
      "Compose (`compose.yaml`) starts several containers together; they reach each other **by service name**, like `redis:6379`.",
    ],
    terms: [
      { term: "Layer", def: "The saved result of one Dockerfile step. If its inputs didn't change, the cached layer is reused." },
      { term: "Volume", def: "Storage that outlives the container, for things like database files." },
      { term: "Port mapping", def: "`-p 8000:80` connects port 8000 on your computer to port 80 inside the container." },
    ],
    deeper: [
      "Once one layer changes, **every layer after it** is rebuilt too, even if those steps themselves didn't change.",
      "`.dockerignore` keeps files like `.git`, `.venv` and `.env` out of the build, which keeps images small, safe and cache-friendly.",
      "Podman is a drop-in alternative to Docker that doesn't need a background daemon; `podman compose` works with the same files.",
    ],
    quiz: [
      {
        id: "docker-q1",
        q: "Your Dockerfile copies all your code **before** installing packages. You change one line of code. What happens on rebuild?",
        options: [
          "Only the copy step reruns",
          "The package install reruns too, because a step before it changed",
          "Nothing reruns: Docker ignores code changes",
          "The base image is downloaded again",
        ],
        answer: 1,
        why: "A changed layer invalidates every layer after it. Copy only the requirements file first, install, then copy the code.",
      },
    ],
  },
  {
    id: "observe",
    ga: ["ga2/observability"],
    title: "Watching a live app: logs, metrics, health",
    kicker: "a diary, a scoreboard and a pulse check",
    color: "pink",
    visual: "observe",
    tier: "must",
    minutes: 5,
    simple: [
      "Once your app is on a server you can't watch it with `print()`. You need three kinds of evidence. **Logs** are a diary: one line per event, saying what happened.",
      "**Metrics** are a scoreboard: numbers over time, like “requests so far” or “how slow the slowest 5% were”. They're cheap to keep and great for graphs and alerts.",
      "A **health check** (like `GET /healthz`) is a pulse: a tiny endpoint that says “I'm OK” so the platform can restart the app if it stops answering.",
    ],
    remember: [
      "Logs answer “what happened to **this** request?” Metrics answer “how is the app doing **overall**?”",
      "Write logs as JSON with fields (`level`, `path`, `status`, `request_id`), and **never** log passwords or keys.",
      "Watch the **p95** (or p99) latency, not just the average: the average hides the slow requests users complain about.",
    ],
    terms: [
      { term: "Counter", def: "A metric that only goes up, like the number of requests served. Graphs show its rate." },
      { term: "p95 latency", def: "95% of requests were faster than this. A few very slow requests barely move the average but do move p95." },
      { term: "Prometheus", def: "A popular tool that visits your app's `/metrics` page regularly and stores the numbers over time." },
    ],
    deeper: [
      "Traces are the third pillar: they follow one request across several services, step by step, with timings.",
      "Pass a `request_id` through every log line for a request (and back in a response header), so you can find all its lines later.",
      "Tests (`pytest`, FastAPI's `TestClient`) catch problems before deploy; logs and metrics catch the ones that slip through.",
    ],
    quiz: [
      {
        id: "observe-q1",
        q: "You want an alert when the app is getting slow for many users. What should you watch?",
        options: [
          "A latency metric such as p95, over time",
          "Each request's log line, one by one",
          "The number of files in the project",
          "The Git commit history",
        ],
        answer: 0,
        why: "Metrics summarise many requests into numbers you can graph and alert on. Logs are for digging into a specific request afterwards.",
      },
    ],
  },

  // ─────────────────────────── GOOD TO KNOW ───────────────────────────
  {
    id: "oauth",
    ga: ["ga2/token-verify"],
    title: "“Sign in with Google”, explained",
    kicker: "Google vouches for you with a signed note",
    color: "lilac",
    visual: "jwt-verify",
    tier: "good",
    minutes: 4,
    simple: [
      "With **“Sign in with Google”**, your app never sees the user's Google password. Google checks it, then hands your app a signed note (an **ID token**) that says “this is asha@example.com”.",
      "That note is usually a **JWT**: three parts joined by dots. Anyone can **read** it, but only Google can **sign** it. Your app must check the signature and a few fields before trusting it.",
      "After that, your app keeps the user signed in with its own **session cookie** or a short-lived **access token**.",
    ],
    remember: [
      "Before trusting a token, check: the **signature**, who issued it (`iss`), who it's for (`aud`), and that it hasn't expired (`exp`).",
      "OAuth = permission to access something. OpenID Connect (OIDC) = OAuth plus “who is this person”. Sign-in uses OIDC.",
      "Store tokens where page scripts can't read them when you can (an `HttpOnly` cookie).",
    ],
    terms: [
      { term: "JWT", def: "A JSON Web Token: header.payload.signature, each part Base64-encoded. Readable by anyone; trustworthy only if the signature checks out." },
      { term: "Audience (aud)", def: "Which app the token was made for. A token meant for another app must be rejected." },
      { term: "JWKS", def: "A public list of the provider's keys, used to check token signatures." },
    ],
    deeper: [
      "Tokens are Base64, not encrypted. Never put secrets inside a JWT payload.",
      "The `state` value in the sign-in redirect stops attackers from slipping their own login into your user's browser (a CSRF-style trick).",
      "`localStorage` is easy but readable by any script on the page, so a cross-site scripting bug can steal tokens kept there.",
    ],
    quiz: [
      {
        id: "oauth-q1",
        q: "A token has a valid Google signature, but its `aud` names a different app. What should your API do?",
        options: [
          "Accept it: the signature is valid",
          "Accept it, but log a warning",
          "Reject it: it was issued for someone else",
          "Ask Google to change the audience",
        ],
        answer: 2,
        why: "A real token for another app is still not for you. Checking `aud` stops tokens from other sites being reused on yours.",
      },
    ],
  },
  {
    id: "deploy",
    title: "Putting your app online",
    kicker: "someone else's computer, with a few house rules",
    color: "yellow",
    visual: "deploy-ready",
    tier: "good",
    minutes: 4,
    simple: [
      "Platforms like **Render, Railway, Hugging Face Spaces and Vercel** run your app on their computers and give you a public URL. You push code; they build and start it.",
      "They have **house rules**: listen on the port they give you (the `PORT` variable), listen on `0.0.0.0` (not just `127.0.0.1`), and keep secrets in their settings page, not in code.",
      "Many treat your app as **disposable**: it can restart or sleep at any time, and files it saved to its own disk may vanish. Keep real data in a database.",
    ],
    remember: [
      "Read the port from `PORT` and bind to `0.0.0.0`, or the platform can't reach your app.",
      "Put secrets in the platform's environment settings. Never commit them.",
      "Free tiers often “sleep”; the first request after a nap is slow (a **cold start**).",
    ],
    terms: [
      { term: "PaaS", def: "Platform as a Service: you bring the code, they handle servers, HTTPS and restarts." },
      { term: "Serverless", def: "Your code runs only when a request arrives (like Vercel functions). No always-on server; great for small APIs." },
      { term: "Cold start", def: "The extra delay when a sleeping app has to start up before it can answer." },
    ],
    deeper: [
      "Check the build logs first when a deploy fails: most failures are a missing package, a wrong start command or a wrong port.",
      "Hugging Face Spaces runs Docker-based apps as a normal user (not root) on port 7860 by default.",
      "Serverless functions have time limits and no lasting local storage, so long jobs and file uploads need other homes.",
    ],
    quiz: [
      {
        id: "deploy-q1",
        q: "Your app works locally but the platform says “no open port detected”. Your code listens on `127.0.0.1:8000`. Likely fix?",
        options: [
          "Listen on `0.0.0.0` and use the port given in `PORT`",
          "Add more memory",
          "Rename the file to `app.py`",
          "Turn off HTTPS",
        ],
        answer: 0,
        why: "`127.0.0.1` only accepts connections from inside the same machine or container, and platforms choose the port. Bind `0.0.0.0` and read `PORT`.",
      },
    ],
  },
  {
    id: "tunnels",
    ga: ["ga2/local-llm-tunnel", "ga0/ollama"],
    title: "Tunnels: share your laptop's app",
    kicker: "a private doorway from the internet to localhost",
    color: "red",
    visual: "tunnel",
    tier: "good",
    minutes: 3,
    simple: [
      "An app on your laptop at `localhost:8000` is reachable **only from your laptop**. Your home router and firewall keep the internet out, which is good.",
      "A **tunnel** (Cloudflare Tunnel, ngrok, and others) makes an outgoing connection to a public service, which gives you a public HTTPS URL. Requests to that URL travel down the tunnel to your laptop.",
      "Great for quick demos and graders. But **anyone with the URL** can reach your app while it runs, so don't expose anything private.",
    ],
    remember: [
      "`localhost` / `127.0.0.1` = this machine only. `0.0.0.0` = also other devices on your network. A tunnel = the whole internet.",
      "`cloudflared tunnel --url http://localhost:8000` gives a temporary public URL.",
      "Stop the tunnel when you're done. Never tunnel an app with no password that can read or change real data.",
    ],
    terms: [
      { term: "localhost", def: "A name that always means “this same computer”." },
      { term: "LAN IP", def: "Your device's address on your home or college network, like 192.168.1.20." },
      { term: "Reverse tunnel", def: "Your machine dials out to a public server, which then forwards incoming requests back down that line." },
    ],
    deeper: [
      "Because the tunnel connects out from your laptop, it works without opening ports on your router.",
      "Quick tunnels get a random URL each time; a named tunnel on your own domain keeps the same URL.",
      "Some tunnel tools can add or change headers on the way through, which is handy when a grader expects a specific header.",
    ],
    quiz: [
      {
        id: "tunnels-q1",
        q: "Your API runs on your laptop at `localhost:8000`. A grader on the internet must call it. What's the simplest way?",
        options: [
          "Send them your laptop's Wi-Fi password",
          "Use `http://localhost:8000` as the URL",
          "Email them the code",
          "Run a tunnel and give them its public HTTPS URL",
        ],
        answer: 3,
        why: "“localhost” on the grader's side means their own machine. A tunnel gives a public URL that forwards to your laptop.",
      },
    ],
  },
  {
    id: "local-llms",
    ga: ["ga2/modelfile", "ga2/local-llm-tunnel", "ga0/ollama"],
    title: "Running LLMs on your own laptop",
    kicker: "a smaller brain that never leaves your desk",
    color: "teal",
    visual: "llm-memory",
    tier: "good",
    minutes: 5,
    simple: [
      "You can run open-weight models (like Llama, Qwen or Gemma) on your own computer with tools such as **Ollama** or **LM Studio**. No internet, no API bill, and your data stays with you.",
      "The catch is **memory**. A model is billions of numbers. **Quantization** stores each number with fewer bits (say 4 instead of 16), so the model gets about four times smaller, with a little loss in quality.",
      "Most of these tools offer an **OpenAI-compatible API** on localhost, so code written for OpenAI works by just changing the base URL.",
    ],
    remember: [
      "Rough size: billions of parameters × bytes per parameter. An 8B model at 4-bit is about 4–5 GB; at 16-bit about 16 GB.",
      "Longer context needs more memory too (for the **KV cache**).",
      "Ollama: `ollama run <model>` to chat, an API on port 11434, and a **Modelfile** to save custom settings and a system prompt.",
    ],
    terms: [
      { term: "Open weights", def: "A model whose trained numbers you can download and run yourself. Check its license before commercial use." },
      { term: "GGUF", def: "A single-file model format used by llama.cpp, Ollama and LM Studio, often already quantized." },
      { term: "KV cache", def: "Memory the model uses to remember the conversation so far. It grows with the context length." },
      { term: "Modelfile", def: "A short recipe for Ollama: which model to start from, plus its settings and system prompt." },
    ],
    deeper: [
      "llama.cpp gives low-level control (threads, GPU layers, grammar-constrained JSON). vLLM is built for serving many users at once on GPUs.",
      "Streaming replies arrive in chunks. A chunk can end in the middle of a multi-byte character or a JSON line, so buffer until a full line arrives before parsing.",
      "`temperature` controls randomness; a fixed `seed` makes outputs repeatable; `num_ctx` sets the context window in Ollama.",
    ],
    quiz: [
      {
        id: "local-llms-q1",
        q: "Why does quantizing a model from 16-bit to 4-bit help on a laptop?",
        options: [
          "It makes the model smarter",
          "It adds internet access",
          "It makes the model roughly four times smaller in memory",
          "It removes the need for a CPU",
        ],
        answer: 2,
        why: "Each number takes 4 bits instead of 16, so memory drops to about a quarter, at a small cost in quality.",
      },
    ],
  },
  {
    id: "api-patterns",
    ga: ["ga2/orders-api", "ga2/analytics-endpoint"],
    title: "Polite, safe APIs",
    kicker: "no double charges, no floods, no giant replies",
    color: "orange",
    visual: "idempotency",
    tier: "good",
    minutes: 4,
    simple: [
      "Networks drop replies. If a client sends “create order” and never hears back, it will **retry**, and a naive API creates the order **twice**. An **Idempotency-Key** header fixes that: same key, same result, no duplicate.",
      "**Rate limiting** stops one client from flooding you: after N requests in a time window, reply **429 Too Many Requests** until the window resets.",
      "**Pagination** sends long lists a page at a time, with a **cursor** saying where the next page starts, so replies stay small and fast.",
    ],
    remember: [
      "Idempotent = doing it twice has the same effect as doing it once. GET, PUT and DELETE should be; POST needs an idempotency key.",
      "429 means “slow down”. A `Retry-After` header says how long to wait.",
      "Cursor pagination: `?limit=20&cursor=...`, and the reply includes `next_cursor` (empty on the last page).",
    ],
    terms: [
      { term: "Idempotency key", def: "A unique ID the client sends with a request. The server remembers it and returns the saved result if the same key comes again." },
      { term: "429", def: "HTTP status for “too many requests”." },
      { term: "Cursor", def: "A bookmark for where the next page begins. Safer than page numbers when new items keep arriving." },
    ],
    deeper: [
      "Store idempotency keys with the response for a while (say 24 hours), and reject a reused key that comes with a **different** body.",
      "A request ID (from an `X-Request-ID` header, or newly made) passed through middleware ties together all logs for one request.",
      "Middleware order matters: whatever wraps the outside runs first on the way in and last on the way out.",
    ],
    quiz: [
      {
        id: "api-patterns-q1",
        q: "A payment request times out and the app retries it with the **same** Idempotency-Key. What should a well-built API do?",
        options: [
          "Charge again: it's a new request",
          "Return the result of the first attempt without charging again",
          "Return 404",
          "Ban the user",
        ],
        answer: 1,
        why: "The key tells the server it has seen this exact request. It replays the saved result, so the customer is charged once.",
      },
    ],
  },
];
