import type { PracticeQuestion } from "../types";

/**
 * Week 2 practice — AI-generated for self-practice, NOT official.
 * Warm-up: easy recall of the basics. Exam-style: short scenarios (reasoning over memorising).
 * MCQ = one answer; MSQ = all correct options.
 */
export const practice: PracticeQuestion[] = [
  // ───────────────────────────── Warm-up ─────────────────────────────
  {
    id: "w01", type: "mcq", section: "warm-up", marks: 1, topic: "FastAPI", concepts: ["fastapi"],
    stem: ["In FastAPI, a request to `/search?q=pizza` reaches `def search(q: str)`. What kind of parameter is `q`?"],
    options: [
      { id: "A", text: "A path parameter" },
      { id: "B", text: "A query parameter" },
      { id: "C", text: "A request body" },
      { id: "D", text: "A header" },
    ],
    answer: ["B"],
    explanation: ["Anything after `?` in the URL is a **query** parameter. Path parameters sit inside the path itself, like `/items/{item_id}`."],
  },
  {
    id: "w02", type: "mcq", section: "warm-up", marks: 1, topic: "Config", concepts: ["config"],
    stem: ["Which file should **not** be committed to Git?"],
    options: [
      { id: "A", text: "`.env.example`, with placeholder values" },
      { id: "B", text: "`pyproject.toml`" },
      { id: "C", text: "`Dockerfile`" },
      { id: "D", text: "`.env`, with your real API key" },
    ],
    answer: ["D"],
    explanation: ["`.env` holds real secrets, so it belongs in `.gitignore`. `.env.example` is safe to share because its values are fake."],
  },
  {
    id: "w03", type: "mcq", section: "warm-up", marks: 1, topic: "Docker", concepts: ["docker"],
    stem: ["What is the difference between a Docker **image** and a **container**?"],
    options: [
      { id: "A", text: "An image is the packaged recipe; a container is a running copy of it" },
      { id: "B", text: "They are two names for the same thing" },
      { id: "C", text: "A container is a picture of your screen" },
      { id: "D", text: "An image runs Python; a container runs JavaScript" },
    ],
    answer: ["A"],
    explanation: ["You build an **image** once from a Dockerfile, then start as many **containers** (running copies) from it as you like."],
  },
  {
    id: "w04", type: "mcq", section: "warm-up", marks: 1, topic: "CORS", concepts: ["cors"],
    stem: ["Who enforces CORS?"],
    options: [
      { id: "A", text: "The database" },
      { id: "B", text: "`curl` and Python's `requests`" },
      { id: "C", text: "The web browser" },
      { id: "D", text: "Your internet provider" },
    ],
    answer: ["C"],
    explanation: ["CORS is a **browser** rule. The API only sends headers saying who's allowed; the browser decides whether the page may read the reply. Command-line tools ignore it."],
  },
  {
    id: "w05", type: "mcq", section: "warm-up", marks: 1, topic: "Tunnels", concepts: ["tunnels"],
    stem: ["What does a tool like Cloudflare Tunnel or ngrok give you?"],
    options: [
      { id: "A", text: "A faster laptop" },
      { id: "B", text: "A public URL that forwards requests to an app running on your machine" },
      { id: "C", text: "A free database" },
      { id: "D", text: "A copy of your app on GitHub" },
    ],
    answer: ["B"],
    explanation: ["The tunnel connects out from your machine to a public service, which hands you a URL. Requests to it travel back down to your local app."],
  },
  {
    id: "w06", type: "mcq", section: "warm-up", marks: 1, topic: "Observability", concepts: ["observe"],
    stem: ["Which of these is a **metric** rather than a log?"],
    options: [
      { id: "A", text: "Total requests served, as a number that keeps counting up" },
      { id: "B", text: "“User 42 uploaded report.pdf at 10:31”" },
      { id: "C", text: "The full text of one error message" },
      { id: "D", text: "The README file" },
    ],
    answer: ["A"],
    explanation: ["A metric is a number tracked over time (here, a counter). Logs are individual event lines with details about one thing that happened."],
  },

  // ───────────────────────────── Exam-style ─────────────────────────────
  {
    id: "e01", type: "mcq", section: "exam", marks: 1, topic: "FastAPI", concepts: ["fastapi"],
    stem: [
      "Your app has only `@app.get(\"/orders\")`. A teammate sends `POST /orders` and gets an error.",
      "Which status code do they most likely see?",
    ],
    options: [
      { id: "A", text: "404 Not Found" },
      { id: "B", text: "422 Unprocessable Content" },
      { id: "C", text: "405 Method Not Allowed" },
      { id: "D", text: "500 Internal Server Error" },
    ],
    answer: ["C"],
    explanation: ["The URL exists, but not for POST. That's exactly what **405** means. 404 would mean no route at that URL at all."],
    relatedGA: ["stats-cors"],
  },
  {
    id: "e02", type: "mcq", section: "exam", marks: 1, topic: "CORS", concepts: ["cors"],
    stem: [
      "A dashboard at `http://localhost:5173` calls your API. The API allows only `http://localhost:3000`.",
      "What happens in the browser?",
    ],
    options: [
      { id: "A", text: "It works: both are localhost" },
      { id: "B", text: "The API crashes" },
      { id: "C", text: "The browser silently uses port 3000 instead" },
      { id: "D", text: "The browser blocks the page from reading the response, because the port makes it a different origin" },
    ],
    answer: ["D"],
    explanation: ["An origin is scheme + host + **port**. Different ports mean different origins, so `5173` has to be added to the allowed list."],
    relatedGA: ["stats-cors", "middleware-stack"],
  },
  {
    id: "e03", type: "msq", section: "exam", marks: 2, topic: "Config", concepts: ["config"],
    stem: ["You find a real API key written directly in `main.py`, and it's already been pushed to a public repo. Which steps make sense? (Select all that apply.)"],
    options: [
      { id: "A", text: "Revoke or rotate the key with the provider" },
      { id: "B", text: "Just delete the line in a new commit; that removes it from Git history" },
      { id: "C", text: "Read the key from an environment variable or `.env` from now on" },
      { id: "D", text: "Add `.env` to `.gitignore`" },
      { id: "E", text: "Rename the variable so attackers can't find it" },
    ],
    answer: ["A", "C", "D"],
    explanation: [
      "Once pushed, assume the key is stolen: **rotate it first** (A). Then move it out of code (C) and keep `.env` out of Git (D).",
      "A new commit doesn't remove the key from history (B), and renaming a variable hides nothing (E).",
    ],
    relatedGA: ["config-layers"],
  },
  {
    id: "e04", type: "mcq", section: "exam", marks: 1, topic: "Docker", concepts: ["docker"],
    stem: [
      "A Dockerfile does: `COPY requirements.txt .` → `RUN pip install -r requirements.txt` → `COPY src/ ./src/`.",
      "You change only `src/main.py` and rebuild. Which steps run again?",
    ],
    options: [
      { id: "A", text: "Only `COPY src/ ./src/` and anything after it" },
      { id: "B", text: "All three steps" },
      { id: "C", text: "Only `pip install`" },
      { id: "D", text: "None: Docker can't see code changes" },
    ],
    answer: ["A"],
    explanation: ["The requirements file didn't change, so its copy and the install come from cache. The first changed input is `src/`, so that step and later ones rerun."],
    relatedGA: ["build-cache"],
  },
  {
    id: "e05", type: "mcq", section: "exam", marks: 1, topic: "Deploying", concepts: ["deploy"],
    stem: [
      "Your app saves uploaded files to its own folder on a free hosting plan. A day later, the files are gone.",
      "What is the most likely reason?",
    ],
    options: [
      { id: "A", text: "A user deleted them" },
      { id: "B", text: "The files were too small" },
      { id: "C", text: "The platform restarted the app, and its local disk isn't kept between restarts" },
      { id: "D", text: "Git removed them" },
    ],
    answer: ["C"],
    explanation: ["Many platforms treat the app's disk as temporary. Anything that must last belongs in a database or object storage."],
    relatedGA: ["analytics-endpoint"],
  },
  {
    id: "e06", type: "mcq", section: "exam", marks: 1, topic: "OAuth", concepts: ["oauth"],
    stem: [
      "Your API receives a sign-in token. It decodes nicely and shows `\"email\": \"asha@example.com\"`.",
      "Is that enough to trust it?",
    ],
    options: [
      { id: "A", text: "Yes: if it decodes, it's genuine" },
      { id: "B", text: "No: you must also check the signature, issuer, audience and expiry" },
      { id: "C", text: "Yes, as long as it's long enough" },
      { id: "D", text: "No: tokens can never be trusted" },
    ],
    answer: ["B"],
    explanation: ["Anyone can create a token that **decodes**. Only checking the signature (and `iss`, `aud`, `exp`) proves the right provider issued it, for your app, and that it's still valid."],
    relatedGA: ["token-verify"],
  },
  {
    id: "e07", type: "msq", section: "exam", marks: 2, topic: "Observability", concepts: ["observe"],
    stem: ["Which of these are good logging habits for a live API? (Select all that apply.)"],
    options: [
      { id: "A", text: "Write each log line as JSON with fields like `level`, `path` and `status`" },
      { id: "B", text: "Include the user's password so you can debug failed logins" },
      { id: "C", text: "Add a request ID to every line about the same request" },
      { id: "D", text: "Use `print()` everywhere and remove it before deploying" },
      { id: "E", text: "Log errors with enough context to find the cause later" },
    ],
    answer: ["A", "C", "E"],
    explanation: [
      "Structured fields (A), a shared request ID (C) and useful context (E) make logs searchable and helpful.",
      "Never log secrets (B). Stray `print()` calls (D) are hard to filter and easy to forget.",
    ],
    relatedGA: ["observability"],
  },
  {
    id: "e08", type: "mcq", section: "exam", marks: 1, topic: "Local LLMs", concepts: ["local-llms"],
    stem: [
      "Your laptop has 8 GB of RAM. Which model is most likely to run comfortably?",
    ],
    options: [
      { id: "A", text: "A 70-billion-parameter model at 16-bit" },
      { id: "B", text: "A 14-billion-parameter model at 16-bit" },
      { id: "C", text: "An 8-billion-parameter model at 16-bit" },
      { id: "D", text: "A 3-billion-parameter model at 4-bit" },
    ],
    answer: ["D"],
    explanation: ["Roughly, memory ≈ parameters × bytes each. 3B at 4-bit (half a byte) is about 1.5–2 GB. 8B at 16-bit is already about 16 GB, too big for 8 GB of RAM."],
    relatedGA: ["local-llm-tunnel"],
  },
  {
    id: "e09", type: "mcq", section: "exam", marks: 1, topic: "API patterns", concepts: ["api-patterns"],
    stem: [
      "A client keeps calling your API many times a second. After the limit, your API should reply…",
    ],
    options: [
      { id: "A", text: "200 OK with an empty body" },
      { id: "B", text: "404 Not Found" },
      { id: "C", text: "429 Too Many Requests, ideally with a `Retry-After` header" },
      { id: "D", text: "301 Moved Permanently" },
    ],
    answer: ["C"],
    explanation: ["**429** is the standard “slow down” reply. `Retry-After` tells well-behaved clients how long to wait."],
    relatedGA: ["orders-api", "middleware-stack"],
  },
  {
    id: "e10", type: "msq", section: "exam", marks: 2, topic: "Tunnels & deploying", concepts: ["tunnels", "deploy"],
    stem: ["You're about to share an app with a grader. Which statements are true? (Select all that apply.)"],
    options: [
      { id: "A", text: "`http://localhost:8000` works for the grader, as long as your app is running" },
      { id: "B", text: "A tunnel's public URL can be opened by anyone who has it" },
      { id: "C", text: "On a hosting platform, the app should listen on the port in the `PORT` variable" },
      { id: "D", text: "Binding to `127.0.0.1` inside a container lets the platform reach it" },
      { id: "E", text: "Secrets should go in the platform's environment settings, not in the code" },
    ],
    answer: ["B", "C", "E"],
    explanation: [
      "Tunnel URLs are public (B). Platforms choose the port (C), and secrets belong in their settings (E).",
      "“localhost” always means the grader's own machine (A), and `127.0.0.1` blocks connections from outside the container (D).",
    ],
    relatedGA: ["local-llm-tunnel", "compose-redis"],
  },
];
