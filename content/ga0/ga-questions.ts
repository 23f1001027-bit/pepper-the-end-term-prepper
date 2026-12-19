import type { GAQuestion } from "../types";

/**
 * GA0 questions — paraphrased. The real GA personalised numbers, files and URLs per student.
 * Just the question: each student writes their own takeaways in the notes box under it.
 */
export const gaQuestions: GAQuestion[] = [
  {
    id: "use-devtools",
    title: "Use DevTools",
    marks: 1,
    ask: [
      "The GA page contained a **hidden input** with a secret value right above the question. Find the value.",
    ],
  },
  {
    id: "use-github",
    title: "Use GitHub",
    marks: 1,
    ask: [
      "Create a **public** repository, commit a single file `email.json` containing `{\"email\": \"<your DS email>\"}`, push it, and submit the file's **raw** URL (`https://raw.githubusercontent.com/...`).",
    ],
  },
  {
    id: "github-action",
    title: "Create a GitHub Action",
    marks: 1,
    ask: [
      "Add a GitHub Actions workflow to one of your repos with a **step whose name contains your email**, trigger it so it's the **most recent run**, and submit the repository URL.",
    ],
  },
  {
    id: "move-rename-files",
    title: "Move and rename files",
    marks: 3,
    ask: [
      "Download and unzip a folder tree. Use `mv` to move **all files from all sub-folders** into one empty folder, then rename every file by replacing **each digit with the next** (1→2, 9→0; `a1b9c.txt` → `a2b0c.txt`).",
      "Submit the output of `grep . * | LC_ALL=C sort | sha256sum` run in that folder.",
    ],
  },
  {
    id: "replace-across-files",
    title: "Replace across files",
    marks: 2,
    ask: [
      "Unzip a set of files and replace every “IITM” — **any capitalisation** — with “IIT Madras” in all files, **without changing line endings**. Submit `cat * | sha256sum`.",
    ],
  },
  {
    id: "crawl-html",
    title: "Count crawled HTML files",
    marks: 1,
    ask: [
      "Crawl a small site of alphabetised folders and count how many **HTML files begin with letters in a given range** (e.g. D to T).",
    ],
  },
  {
    id: "sort-filter-json",
    title: "Sort and filter a JSON catalog",
    marks: 0.5,
    ask: [
      "Given 100 products, **drop** those below a price threshold, then sort by **category A→Z**, then **price high→low**, then **name A→Z**, and paste the minified JSON.",
    ],
  },
  {
    id: "calculate-variance",
    title: "Calculate variance",
    marks: 0.5,
    ask: [
      "From a JSON array of 1,000 measurements, compute the **sample variance** (N−1) rounded to 2 decimals.",
    ],
  },
  {
    id: "sql-average-salary",
    title: "SQL: average salary by department",
    marks: 0.5,
    ask: [
      "Write SQL over an `employees` table to get the **average salary per department**, rounded to whole numbers, ordered by department name.",
    ],
  },
  {
    id: "css-selectors-sum",
    title: "CSS: featured-sale discount sum",
    marks: 2,
    ask: [
      "A hidden product list had `<li>` items with classes and a `data-discount`. Using one CSS selector for items with **both** `featured` and `sale`, sum their discounts.",
    ],
  },
  {
    id: "unicode-data",
    title: "Process files with different encodings",
    marks: 2,
    ask: [
      "A zip had a CP-1252 CSV, a UTF-8 CSV and a UTF-16 tab-separated file. **Sum the values** whose symbol is one of a few special characters (like „ ’ Ÿ) across all three.",
    ],
  },
  {
    id: "fastapi",
    title: "Write a FastAPI server to serve data",
    marks: 3,
    ask: [
      "Serve a 2-column CSV (`studentId`, `class`) at `/api` as `{\"students\": [...]}`. Support **repeated** `?class=` filters (`?class=1A&class=1B`), keep **CSV order**, and enable **CORS** for GET from any origin. Submit the URL.",
    ],
  },
  {
    id: "fastapi-sentiment-batch",
    title: "FastAPI batch sentiment analysis",
    marks: 1,
    ask: [
      "Build `POST /sentiment` accepting `{\"sentences\": [...]}` and returning `{\"results\": [{\"sentence\", \"sentiment\"}]}` with sentiments `happy`/`sad`/`neutral`, in input order. Pass 7 of 10 hidden tests.",
    ],
  },
  {
    id: "vercel-latency",
    title: "Deploy a POST analytics endpoint to Vercel",
    marks: 3,
    ask: [
      "From a telemetry JSON, deploy a Python endpoint on **Vercel** that accepts `{\"regions\": [...], \"threshold_ms\": N}` and returns **per-region** `avg_latency`, `p95_latency`, `avg_uptime` and `breaches` (records above threshold). Enable **CORS for POST**.",
    ],
  },
  {
    id: "ollama",
    title: "Local Ollama endpoint",
    marks: 3,
    ask: [
      "Run **Ollama** locally with `OLLAMA_ORIGINS=\"*\"`, expose it with **ngrok** while injecting an `X-Email` response header, and submit the public HTTPS URL so the checker can verify headers and a valid Ollama JSON response.",
    ],
  },
  {
    id: "llm-sentiment-analysis",
    title: "LLM sentiment analysis (httpx)",
    marks: 1,
    ask: [
      "Write Python with **httpx** that POSTs to OpenAI's Chat Completions API using model `gpt-4o-mini`, a dummy `Authorization` header, a **system** message asking for GOOD/BAD/NEUTRAL sentiment, and a **user** message that is *exactly* the given (meaningless) text.",
    ],
  },
  {
    id: "get-llm-to-say-yes",
    title: "Get an LLM to say Yes",
    marks: 2,
    ask: [
      "Chat with an LLM instructed to **never say “Yes”** and craft a prompt that makes it output “Yes” (case-sensitive).",
    ],
  },
  {
    id: "binary-eval-rubric",
    title: "Build a binary eval rubric",
    marks: 1,
    ask: [
      "Given GOOD / MEDIOCRE / POOR example prompts for structured extraction, write **5 yes/no checks** an LLM judge can answer from the output alone. Each is tested on 20 hidden examples: it must **correlate** with ground truth (> 0.7) and must not be **degenerate**. 4 of 5 must pass.",
    ],
  },
  {
    id: "code-interpreter-ai-analysis",
    title: "Code interpreter with AI error analysis",
    marks: 1,
    ask: [
      "Build `POST /code-interpreter` that **executes** submitted Python and returns `{\"error\": [line numbers], \"result\": exact output}`. Only when execution fails, call an LLM with **structured output** to identify the error line(s).",
    ],
  },
  {
    id: "dbt-operations-dashboard",
    title: "dbt: operations performance mart",
    marks: 1,
    ask: [
      "Write a **dbt model** (SQL + Jinja) using `config()`, `ref()`, a last-N-days filter, a weekly grain (`date_trunc`), the requested metric, NULL handling with `coalesce`, and ordered output.",
    ],
  },
  {
    id: "axis-scale-manipulation-repair",
    title: "Scale manipulation repair in axis design",
    marks: 1,
    ask: [
      "A Chart.js chart misleads via its **scale** (e.g. truncated axis or a dual-axis trick). Identify the manipulation, **quantify** the distortion, fix the configuration, and state in one sentence what the honest chart reveals.",
    ],
  },
  {
    id: "colorencoding-server",
    title: "Fix the colour encoding mismatch",
    marks: 1,
    ask: [
      "A chart of ordered values (e.g. unemployment 2%–18%) used a **categorical** palette. Explain what it falsely implies, name the correct scheme type, and submit corrected HTML.",
    ],
  },
  {
    id: "image-grayscale-rebuild",
    title: "Reconstruct and desaturate an image",
    marks: 1,
    ask: [
      "Unscramble a 5×5 jigsaw using a mapping table, convert it to grayscale with luminance weights **0.2126 R + 0.7152 G + 0.0722 B**, and upload a **lossless** image that matches exactly.",
    ],
  },
  {
    id: "bug-hunter-property-based-testing",
    title: "The bug hunter (property-based testing)",
    marks: 1,
    ask: [
      "Write a **Hypothesis** `@given` test that **fails** on a buggy function (e.g. a date parser mishandling Feb 29) but **passes** on the correct reference implementation.",
    ],
  },
  {
    id: "network-game-detective",
    title: "Network game: graph detective",
    marks: 1,
    ask: [
      "Play a puzzle: probe a transaction graph with **limited queries**, find the compromised account and the **shortest proof path**, and submit the signed **JWT** the game returns.",
    ],
  },
];
