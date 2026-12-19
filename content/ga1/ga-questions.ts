import type { GAQuestion } from "../types";

/**
 * GA1 questions — paraphrased. The real GA personalised numbers, files and URLs per student.
 * Just the question: each student writes their own takeaways in the notes box under it.
 */
export const gaQuestions: GAQuestion[] = [
  {
    id: "vs-code-version",
    title: "VS Code version",
    marks: 0.5,
    ask: ["Install VS Code. In a terminal, run `code -s` and paste the whole output."],
  },
  {
    id: "http-headers",
    title: "Find the code in the response headers",
    marks: 0.5,
    ask: [
      "Fetch a personalised URL with `curl -i` so you see the **response headers** as well as the body.",
      "The body says nothing useful. Find the header called `X-Exam-Code` and submit its value. (The code changed every hour.)",
    ],
  },
  {
    id: "uv-http-post",
    title: "POST a request with uv",
    marks: 0.5,
    ask: [
      "Using `uv run --with httpie`, send a JSON **POST** request to `https://httpbin.org/post` containing your email and a given `request_id`.",
      "Paste the full JSON response (httpbin echoes your data back under `json`).",
    ],
  },
  {
    id: "npx-prettier",
    title: "Run a command with npx",
    marks: 0.5,
    ask: [
      "Download a `README.md`, then run `npx -y prettier@3.4.2 README.md | sha256sum` in that folder.",
      "Submit the output.",
    ],
  },
  {
    id: "fix-broken-json",
    title: "Fix a broken JSON file",
    marks: 1,
    ask: [
      "A ~180 KB JSON file of log records had about 6 syntax errors (missing or extra commas, missing quotes, single quotes, stray braces).",
      "Fix **only the syntax** — keep every record and value — so the file parses, and paste the fixed JSON.",
    ],
  },
  {
    id: "config-precedence",
    title: "Resolve layered config settings",
    marks: 1,
    ask: [
      "Deploy a small FastAPI service that merges four layers of settings, from lowest to highest priority: built-in defaults → a YAML file → a `.env` file → environment variables. Values passed in the URL (`?set=key=value`) win over everything.",
      "Return the final `port`, `workers`, `debug`, `log_level` and `api_key` as JSON with the right types, map the alias `NUM_WORKERS` to `workers`, always hide `api_key` as `\"****\"`, and allow CORS. Submit the endpoint URL.",
    ],
  },
  {
    id: "rename-files",
    title: "Reorganise files with shell commands",
    marks: 1,
    ask: [
      "A ZIP had 30 text files in nested folders. Each file's first line said `category: something`.",
      "Move each file into a folder named after its category, renamed from its old path with `/` turned into `-` (so `docs/chapter1/lesson1.txt` → `reports/docs-chapter1-lesson1.txt`). Then submit the hash from `find . -type f | LC_ALL=C sort | sha256sum`.",
    ],
  },
  {
    id: "csv-sales",
    title: "Analyse CSV sales data from a ZIP",
    marks: 1,
    ask: [
      "Unzip a CSV of sales (`date, city, product, quantity, price`).",
      "Find the total revenue (quantity × price) for one city in one month, rounded to a whole number.",
    ],
  },
  {
    id: "github-pages",
    title: "Host a page on GitHub Pages",
    marks: 1,
    ask: [
      "Publish a page with GitHub Pages that contains your email address in its HTML, wrapped in `<!--email_off-->…<!--/email_off-->` so it isn't hidden.",
      "Submit the page's URL.",
    ],
  },
  {
    id: "git-forensics",
    title: "Git forensics: find a leaked token",
    marks: 1.5,
    ask: [
      "A token was committed to a repository and later removed. Download the history, rebuild the repo with `git fast-import`, and use `git log -p`, `git log -S` or `git show` to find the commit that **introduced** the token.",
      "Answer in the JSON format the question asked for.",
    ],
  },
  {
    id: "cosine-similarity",
    title: "Cosine similarity search",
    marks: 1.5,
    ask: [
      "A JSON file held 250 documents and 10 queries, each as a list of 64 numbers (an embedding).",
      "For each query, find the 5 most similar documents by cosine similarity (ties broken by the smaller id) and submit the results as JSON.",
    ],
  },
  {
    id: "llm-yes-no-split",
    title: "One prompt, two models, two answers",
    marks: 1,
    ask: [
      "Write one prompt of at most 100 characters that makes one named model reply **Yes** and another named model reply **No** (case-sensitive, no system prompt).",
    ],
  },
  {
    id: "termlog",
    title: "Decode it in the terminal (termlog)",
    marks: 2,
    ask: [
      "Install `termlog`, log in, and record a terminal session. Inside the recording, fetch your personal challenge with `curl` and decode it with shell commands — it was your code put through 3 reversible transforms.",
      "Pack the recording and its signature into `submission.tar.gz`, put it somewhere public, and submit the URL.",
    ],
  },
  {
    id: "mcp-server",
    title: "Build a live MCP server",
    marks: 3,
    ask: [
      "Deploy a public HTTPS **MCP server** with exactly one tool, `solve_challenge`.",
      "On each call, read a fresh challenge from the request's **headers**, and reply with the first 16 hex characters of `SHA-256(\"challenge:your-email\")`. The grader connects like a real MCP client and calls the tool five times.",
    ],
  },
  {
    id: "ledger-agent",
    title: "The ledger agent",
    marks: 4,
    ask: [
      "You got a personal, undocumented API for a shop's order ledger. Explore it starting from one URL.",
      "Build a public endpoint that takes `{\"question\": \"...\"}` in plain English (about revenue, refunds, products, customers) and replies `{\"answer\": ...}` — correctly, to the cent, within 15 seconds, for questions it hasn't seen before.",
    ],
  },
  {
    id: "tangram",
    title: "Tangram silhouette puzzle",
    marks: 2,
    ask: [
      "Arrange the seven tangram pieces on an online board to match your assigned silhouette — by hand, or by scripting the board through its WebMCP tools.",
      "Generate the signed completion token and paste it in.",
    ],
  },
];
