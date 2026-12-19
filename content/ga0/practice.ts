import type { PracticeQuestion } from "../types";

/**
 * GA0 practice paper — modelled on the *style* of the May 2026 term end-term
 * (scenario + reasoning first, recall only for core basics).
 * AI-generated for self-practice. NOT official. Verify anything you doubt.
 */
export const practice: PracticeQuestion[] = [
  // ───────────────────────────── Terminal ─────────────────────────────
  {
    id: "p01", type: "mcq", marks: 1, topic: "Terminal", concepts: ["terminal"],
    stem: [
      "Asha is inside `~/bridge-lab/notes` and runs `../scripts/where.sh`. The script already has execute permission and contains just two lines: `#!/usr/bin/env bash` and `pwd`.",
      "What does it print?",
    ],
    options: [
      { id: "A", text: "`/home/asha/bridge-lab/scripts`, because a script always runs from its own folder." },
      { id: "B", text: "Nothing — it fails, because `..` cannot be used to run scripts." },
      { id: "C", text: "`/`, because scripts started with a relative path run from the filesystem root." },
      { id: "D", text: "`/home/asha/bridge-lab/notes`, because `pwd` reports the caller's current working directory." },
    ],
    answer: ["D"],
    explanation: [
      "A script inherits the working directory of whoever started it. Where the *file* lives doesn't change where you *are*. (If a script needs its own folder, it must compute it, e.g. from `$0` / `BASH_SOURCE`.)",
    ],
    relatedGA: ["move-rename-files"],
  },
  {
    id: "p02", type: "mcq", marks: 1, topic: "Terminal", concepts: ["terminal"],
    stem: [
      "`ls -l deploy.sh` shows `-rw-r--r--`. Running `bash deploy.sh` works, but `./deploy.sh` says **Permission denied**.",
      "Which explanation and fix is most defensible?",
    ],
    options: [
      { id: "A", text: "The file is corrupted; download it again." },
      { id: "B", text: "`bash deploy.sh` only needs read permission because Bash reads the file; `./deploy.sh` asks the OS to execute it, which needs the execute bit — run `chmod u+x deploy.sh`." },
      { id: "C", text: "Use `sudo ./deploy.sh`, because the root user ignores every permission bit, including execute." },
      { id: "D", text: "Move it to `/usr/bin`, because scripts can only be executed from system folders." },
    ],
    answer: ["B"],
    explanation: [
      "Reading vs executing are separate permissions. `-rw-r--r--` has no `x` anywhere. Even root cannot directly execute a regular file that has **no** execute bit set, so `sudo` doesn't help — and reaching for `sudo` to fix permissions is a bad habit anyway.",
    ],
  },
  {
    id: "p03", type: "msq", marks: 2, topic: "Terminal · verification", concepts: ["terminal", "data"],
    stem: [
      "Two classmates solve GA0's *replace across files* task. Both insist their replacement is right, but their `cat * | sha256sum` outputs differ.",
      "Which of these could genuinely explain the difference?",
    ],
    options: [
      { id: "A", text: "One student's editor silently converted LF line endings to CRLF when saving." },
      { id: "B", text: "One student replaced only uppercase “IITM” and missed “iitm” and “Iitm”." },
      { id: "C", text: "Their shells expanded `*` in a different order because of different locale collation settings." },
      { id: "D", text: "sha256 is randomised per machine for security, so hashes never match across computers." },
      { id: "E", text: "One student's save added a trailing newline at the end of a file." },
      { id: "F", text: "sha256sum uses a different algorithm on Windows Git Bash than on Linux." },
    ],
    answer: ["A", "B", "C", "E"],
    explanation: [
      "A hash changes if **any byte** of the input changes — line endings (A), missed replacements (B), extra newlines (E) — or if the bytes arrive in a **different order** (C: `cat *` concatenates files in the order the shell sorts them, which depends on locale; that's exactly why GA0's other question pinned `LC_ALL=C sort`).",
      "SHA-256 is deterministic and standard everywhere (D, F are false): same bytes → same hash on any machine.",
    ],
    relatedGA: ["replace-across-files", "move-rename-files"],
  },

  // ───────────────────────────── Python & uv ─────────────────────────────
  {
    id: "p04", type: "mcq", marks: 1, topic: "Python & uv", concepts: ["python-env"],
    stem: [
      "Your script works on your laptop with `uv run app.py`. A teammate sets up a CI job that runs `python3 app.py` on a fresh machine and it fails with `ModuleNotFoundError: No module named 'numpy'`.",
      "Which fix is most robust?",
    ],
    options: [
      { id: "A", text: "Commit your `.venv` folder so CI can reuse your installed packages." },
      { id: "B", text: "Point CI at the path of the `.venv` on your laptop." },
      { id: "C", text: "Have CI run `pip install numpy` globally with whatever version is latest that day." },
      { id: "D", text: "Declare dependencies (inline script metadata, or `pyproject.toml` + `uv.lock`) and have CI run `uv run app.py` / `uv sync --locked`." },
    ],
    answer: ["D"],
    explanation: [
      "Reproducible environments come from **declared** (and ideally **locked**) dependencies, recreated on each machine. A `.venv` is machine-specific (paths, OS, CPU), large, and shouldn't be committed. Unpinned global installs drift over time. CI can't reach your laptop.",
    ],
  },
  {
    id: "p05", type: "msq", marks: 2, topic: "Python & uv", concepts: ["python-env"],
    stem: ["Which statements about Python environments and uv are correct?"],
    options: [
      { id: "A", text: "`source .venv/bin/activate` changes PATH for every terminal on the computer." },
      { id: "B", text: "`uv.lock` records the exact resolved version of every dependency." },
      { id: "C", text: "`.venv` should be committed so teammates can skip installing anything." },
      { id: "D", text: "`python3 -m pip install x` installs `x` for whichever interpreter `python3` resolves to." },
      { id: "E", text: "With inline script metadata, `uv run app.py` can create the environment the script needs automatically." },
    ],
    answer: ["B", "D", "E"],
    explanation: [
      "B: that's the lock file's whole job. D: `-m pip` binds pip to that exact interpreter — which is why it's preferred over a bare `pip`. E: `# /// script` metadata travels with the file.",
      "C: never commit `.venv`. A: activation only affects the **current** shell session.",
    ],
  },

  // ───────────────────────────── HTTP ─────────────────────────────
  {
    id: "p06", type: "msq", marks: 2, topic: "HTTP", concepts: ["http"],
    stem: ["A dashboard polls your API. Which statements are correct?"],
    options: [
      { id: "A", text: "If the dashboard receives `404`, the server was reachable and sent an HTTP response." },
      { id: "B", text: "A request that times out always produces status code `408`." },
      { id: "C", text: "`401` signals missing or invalid authentication; `403` signals an identified caller who isn't allowed." },
      { id: "D", text: "`5xx` codes indicate a failure on the server's side." },
      { id: "E", text: "`3xx` codes mean the request failed and must never be retried." },
    ],
    answer: ["A", "C", "D"],
    explanation: [
      "Any status code proves a response arrived (A). Timeouts frequently produce **no** response at all — the client gives up (B is false). 3xx are redirects: “look over there” (`curl -L` follows them), not failures (E is false).",
    ],
  },
  {
    id: "p07", type: "subjective", marks: 2, topic: "HTTP · internet basics", concepts: ["http", "terminal"],
    stem: [
      "Explain, step by step and in plain words, what happens between typing `curl -i 'https://httpbin.org/get?topic=git'` and seeing the output. Mention what `-i` does and why the URL is in quotes.",
    ],
    modelAnswer: [
      "1. **DNS**: curl asks DNS for the IP address of `httpbin.org`.",
      "2. **Connect**: it opens a TCP connection to that IP on port 443 and performs a **TLS handshake** (because of `https`), so the conversation is encrypted and the server's certificate is checked.",
      "3. **Request**: it sends `GET /get?topic=git` with headers like `Host: httpbin.org`, `User-Agent: curl/...`, `Accept: */*`. No body for GET.",
      "4. **Response**: the server replies with a status line (e.g. `200`), headers (e.g. `Content-Type: application/json`) and a JSON body echoing `args: {topic: git}`.",
      "5. `-i` makes curl print the **response headers** before the body. The **quotes** stop the shell from interpreting special characters like `?` and `&` (an `&` would otherwise send the command to the background and cut the URL).",
    ],
    rubric: [
      "Mentions DNS turning the hostname into an IP address",
      "Mentions a secure (TLS/HTTPS) connection being established",
      "Describes the request: GET method + path + query parameter (+ headers)",
      "Describes the response: status code + headers + JSON body",
      "Explains `-i` (show response headers) and the quoting (protects `?`/`&` from the shell)",
    ],
    explanation: ["Full marks need the journey (DNS → connection → request → response) plus the two curl details. Order matters more than jargon."],
  },

  // ───────────────────────────── APIs & deployment ─────────────────────────────
  {
    id: "p08", type: "mcq", marks: 1, topic: "APIs · CORS", concepts: ["apis", "http"],
    stem: [
      "Your Vercel endpoint answers a browser `GET` fine. A browser `fetch` that `POST`s JSON (`Content-Type: application/json`) fails with a console error mentioning a **preflight** request. The same POST works from curl.",
      "What is the most likely cause?",
    ],
    options: [
      { id: "A", text: "Browsers never allow cross-origin POST requests." },
      { id: "B", text: "Browsers limit JSON request bodies to 1 KB." },
      { id: "C", text: "The server doesn't answer the browser's `OPTIONS` preflight with CORS headers allowing POST and the `Content-Type` header." },
      { id: "D", text: "The endpoint must switch from HTTPS to HTTP for POST requests." },
    ],
    answer: ["C"],
    explanation: [
      "A JSON POST isn't a “simple” request, so the browser first sends `OPTIONS` asking permission. If that reply lacks `Access-Control-Allow-Origin` / `-Methods` / `-Headers`, the browser blocks the real request. curl doesn't do CORS at all — so it “works”. Fix with CORS middleware that allows POST and the needed headers.",
    ],
    relatedGA: ["vercel-latency", "fastapi"],
  },
  {
    id: "p09", type: "mcq", marks: 1, topic: "APIs · networking", concepts: ["apis"],
    stem: [
      "Ollama runs on your laptop at `http://localhost:11434`. You submit that URL to a **cloud-hosted** grading service (not running in your browser). The grader can't connect. Why?",
    ],
    options: [
      { id: "A", text: "URLs with port numbers are not allowed on the internet." },
      { id: "B", text: "For the grading server, `localhost` means the grading server itself — you need a publicly reachable address, such as a tunnel URL." },
      { id: "C", text: "You should have submitted `http://0.0.0.0:11434` instead, which is a public address." },
      { id: "D", text: "Ollama only speaks a private protocol, not HTTP." },
    ],
    answer: ["B"],
    explanation: [
      "`localhost` / `127.0.0.1` always means “this machine” from the caller's point of view. `0.0.0.0` is a *bind* address meaning “listen on all interfaces”, not something a remote client can dial. A tunnel (ngrok, Cloudflare) gives you a public HTTPS URL that forwards to your port.",
      "Twist worth remembering: a checker that runs **in your own browser** *can* reach your localhost — that's why some GA0 questions accepted `http://127.0.0.1:8000` and why CORS mattered there.",
    ],
    relatedGA: ["ollama"],
  },
  {
    id: "p10", type: "msq", marks: 2, topic: "APIs · security", concepts: ["apis", "llm"],
    stem: [
      "To finish the Ollama question you ran `OLLAMA_ORIGINS=\"*\" ollama serve` and exposed port 11434 with ngrok, adding an `X-Email` response header. Which statements are correct?",
    ],
    options: [
      { id: "A", text: "Because the laptop is behind home Wi-Fi, nobody outside can reach it while the tunnel runs." },
      { id: "B", text: "Traffic between the client and ngrok's public edge is encrypted by HTTPS." },
      { id: "C", text: "Anyone who discovers the URL can send prompts and consume your machine's compute." },
      { id: "D", text: "The `X-Email` response header authenticates callers, so only you can use the endpoint." },
      { id: "E", text: "With `OLLAMA_ORIGINS=\"*\"`, JavaScript on any website could read responses from your server in a visitor's browser, if it knows the URL." },
    ],
    answer: ["B", "C", "E"],
    explanation: [
      "The tunnel's whole purpose is to make your port reachable from outside (A is false). A **response** header is just a label on replies — it doesn't check who is calling (D is false). `*` origins remove the browser's CORS protection (E). Stop the tunnel when you're done.",
    ],
    relatedGA: ["ollama"],
  },
  {
    id: "p11", type: "mcq", marks: 1, topic: "APIs · secrets", concepts: ["devtools", "apis"],
    stem: [
      "A classmate builds a GitHub Pages dashboard that calls AI Pipe directly from browser JavaScript. Their AI Pipe token is in the code, “hidden” inside a minified file.",
      "What is the fundamental problem?",
    ],
    options: [
      { id: "A", text: "Minified files load too slowly for API calls." },
      { id: "B", text: "GitHub Pages cannot make HTTPS requests." },
      { id: "C", text: "Anything shipped to the browser is readable by every visitor (DevTools → Sources/Network), so the token is public; a server-side function should hold it." },
      { id: "D", text: "There's no problem as long as the repository is private." },
    ],
    answer: ["C"],
    explanation: [
      "Static hosting has no protected server runtime. Minifying is not encryption, and the token appears in every request's headers in the Network tab. Put secrets behind a small serverless function (e.g. on Vercel) that checks who is calling.",
    ],
    relatedGA: ["use-devtools"],
  },
  {
    id: "p12", type: "subjective", marks: 3, topic: "APIs · serverless", concepts: ["apis"],
    stem: [
      "Your Vercel Python function counts visits by reading and writing a file `count.txt` stored next to the code. Locally it works perfectly. Once deployed: the count sometimes resets, two dashboards opened at the same time show different counts, and sometimes the write fails outright.",
      "Explain in plain words why this happens, and propose a fix.",
    ],
    modelAnswer: [
      "Serverless functions run in **short-lived instances** that the platform creates and destroys on demand. Each instance has its own scratch filesystem; the deployed code bundle is **read-only**, and only a temporary folder (like `/tmp`) is writable — and it's wiped when the instance goes away.",
      "Under load, the platform runs **several instances in parallel**, each with its own copy of `count.txt`, so dashboards hitting different instances see different numbers. A cold start brings up a fresh instance → count “resets”. Writing next to the code fails because that location is read-only.",
      "**Fix:** keep state outside the function in a **durable shared store** — a database or key-value store (e.g. Postgres, Redis/Upstash) — and update it **atomically** (`UPDATE counters SET n = n + 1`, or `INCR`). Treat the function as stateless and replaceable.",
    ],
    rubric: [
      "Explains that instances are ephemeral / created and destroyed (cold starts → resets)",
      "Explains that multiple concurrent instances don't share local files (→ different counts)",
      "Notes the code bundle is read-only / only temporary storage is writable (→ failed writes)",
      "Proposes an external durable store (DB/KV) with an atomic update",
    ],
    explanation: ["This is the same idea as the May 2026 paper's “service may scale to zero” question: compute is replaceable, state must be durable elsewhere."],
    relatedGA: ["vercel-latency"],
  },
  {
    id: "p13", type: "subjective", marks: 3, topic: "APIs · FastAPI", concepts: ["apis"],
    stem: [
      "For GA0's *FastAPI* question (serve `/api`, support repeated `?class=` filters, keep CSV order, CORS for GET from anywhere), a student wrote:",
      "Identify **three** problems relative to the requirements and say how to fix each.",
    ],
    code: {
      label: "app.py (excerpt)",
      text: `@app.get("/api")
def api(class: str = None):
    result = []
    for c in [class]:
        result += [r for r in rows if r["class"] == c]
    return {"students": result}`,
    },
    modelAnswer: [
      "1. **`class` is a Python keyword** → this is a `SyntaxError`. Use another name with an alias: `class_: ... = Query(None, alias=\"class\")`.",
      "2. **A `str` parameter captures only one value** of a repeated query parameter. Use `list[str] | None` with `Query(...)` so `?class=1A&class=1B` gives `[\"1A\", \"1B\"]`.",
      "3. **Order**: looping over the requested classes groups results by class (all 1B rows after all 1A rows), breaking CSV order. Instead filter the rows once: `[r for r in rows if r[\"class\"] in wanted]`.",
      "4. **No filter given** → `[None]` matches nothing, returning an empty list; it should return **all** students.",
      "5. **CORS** isn't enabled → add `CORSMiddleware(allow_origins=[\"*\"], allow_methods=[\"GET\"])` so browser-based checks can read the response.",
    ],
    rubric: [
      "Problem + fix: `class` is a reserved keyword → alias the parameter",
      "Problem + fix: single `str` can't hold repeated params → `list[str]` with `Query`",
      "Problem + fix: any one of — CSV order broken by looping over classes / no-filter case returns nothing / missing CORS",
    ],
    explanation: ["Any three distinct, correctly fixed problems earn full marks."],
    relatedGA: ["fastapi"],
  },
  {
    id: "p14", type: "subjective", marks: 3, topic: "APIs · debugging", concepts: ["apis", "http"],
    stem: [
      "Your GA0 Vercel endpoint returns perfect JSON when you test it with curl, but the GA's checker (which runs in your browser) marks it wrong. List **three different checks** you'd make, and what each would reveal.",
    ],
    modelAnswer: [
      "1. **CORS & preflight**: open DevTools → Network while the checker runs. Is there an `OPTIONS` request? Does the response include `Access-Control-Allow-Origin` and allow POST + `Content-Type`? Missing headers = browser blocks it even though curl works.",
      "2. **Exact URL & method**: the checker may call the precise path you submitted. A missing `/api/...` segment, a trailing-slash redirect, or a GET-only route returns 404/405/307 instead of your JSON.",
      "3. **Response contract**: key names, nesting and types must match exactly (`avg_latency` vs `avgLatency`, numbers vs strings, per-region object vs list). Compare the checker's expected shape with your output.",
      "4. **Deployment state**: is the URL the latest *production* deployment, publicly accessible (Vercel preview deployments can require login via Deployment Protection), and not failing on a cold start? Check Vercel's function logs.",
    ],
    rubric: [
      "A CORS/preflight check (Network tab, OPTIONS, Allow-* headers)",
      "A URL/method/redirect check (exact path, POST vs GET, status code seen)",
      "A response-shape/type check, or a deployment/protection/logs check",
    ],
    explanation: ["The meta-skill: reproduce the failure **the way the grader experiences it** (from a browser), then read the evidence."],
    relatedGA: ["vercel-latency"],
  },

  // ───────────────────────────── Git & GitHub ─────────────────────────────
  {
    id: "p15", type: "mcq", marks: 1, topic: "Git", concepts: ["git"],
    stem: [
      "You edit `README.md` and run `git add README.md`. Then you fix a typo in `README.md` and immediately run `git commit -m \"Update README\"` followed by `git push`.",
      "What does GitHub now show?",
    ],
    options: [
      { id: "A", text: "The README including the typo fix." },
      { id: "B", text: "Nothing changes: commits need `-a` to include files." },
      { id: "C", text: "The README as it was when you ran `git add` — the typo fix is still only on your disk, unstaged." },
      { id: "D", text: "Both versions as two separate commits." },
    ],
    answer: ["C"],
    explanation: ["A commit records the **staging area**. Changes made after `git add` must be staged again. Habit: `git status` and `git diff --cached` before committing."],
    relatedGA: ["use-github"],
  },
  {
    id: "p16", type: "mcq", marks: 1, topic: "Git · secrets", concepts: ["git"],
    stem: [
      "Last week you committed and pushed `.env`, which contains a working AI Pipe token. Today you add `.env` to `.gitignore` and push again.",
      "Which statement is correct?",
    ],
    options: [
      { id: "A", text: "The file and token are now removed from GitHub, including history." },
      { id: "B", text: "`.gitignore` only affects untracked files: `.env` is still tracked and the token remains in history — untrack it (`git rm --cached .env`) and rotate the token." },
      { id: "C", text: "It's fine as long as you make the repository private now." },
      { id: "D", text: "Delete the repo and recreate it with the same name; the token is then safe to keep using." },
    ],
    answer: ["B"],
    explanation: [
      "Once a secret has been pushed, assume it's **exposed** — it may already have been cloned, cached or scraped. The first move is to **revoke/rotate** the key; cleaning history and untracking the file come after. Making the repo private or deleting it doesn't un-leak the value.",
    ],
  },
  {
    id: "p17", type: "mcq", marks: 1, topic: "GitHub", concepts: ["git", "http"],
    stem: ["The *Use GitHub* checker reports: `SyntaxError: Unexpected token '<'` while parsing your submitted `email.json` URL. What's the most likely cause?"],
    options: [
      { id: "A", text: "You submitted a `github.com/.../blob/...` page URL, which returns an HTML page (starting with `<`), not the raw file." },
      { id: "B", text: "Your JSON uses double quotes instead of single quotes." },
      { id: "C", text: "GitHub blocks automated checkers from reading public repositories." },
      { id: "D", text: "The email address contains an `@` sign, which JSON can't store." },
    ],
    answer: ["A"],
    explanation: ["The `<` is the start of `<!DOCTYPE html>`. The raw URL (`raw.githubusercontent.com/USER/REPO/BRANCH/email.json`) serves the bytes. Double quotes are *required* in JSON (B is backwards)."],
    relatedGA: ["use-github"],
  },
  {
    id: "p18", type: "mcq", marks: 1, topic: "GitHub Actions", concepts: ["git"],
    stem: [
      "A workflow step runs `echo \"${{ secrets.API_KEY }}\" | base64`. The log shows a long base64 string. A teammate says: “Relax, GitHub masks secrets in logs.”",
      "Which response is most accurate?",
    ],
    options: [
      { id: "A", text: "They're right: GitHub masks every value derived from a secret." },
      { id: "B", text: "Base64 is encryption, so the printed value is safe." },
      { id: "C", text: "Workflow logs are always private to the repo owner, so it doesn't matter." },
      { id: "D", text: "Masking only redacts the registered secret string; transformed values like base64 can leak. Don't print secrets in any form, and rotate this key." },
    ],
    answer: ["D"],
    explanation: ["Masking is best-effort redaction of exact strings. Base64 is an **encoding** anyone can reverse. Logs of public repositories are public."],
    relatedGA: ["github-action"],
  },

  // ───────────────────────────── DevTools ─────────────────────────────
  {
    id: "p19", type: "msq", marks: 2, topic: "DevTools", concepts: ["devtools"],
    stem: ["Which of these can you do with Chrome DevTools?"],
    options: [
      { id: "A", text: "Read the value of an `<input type=\"hidden\">` in the Elements panel or Console." },
      { id: "B", text: "Permanently change the website for every visitor by editing it in Elements." },
      { id: "C", text: "Find the request a button triggers in Network and Copy it as cURL." },
      { id: "D", text: "See requests made before DevTools was opened, without reloading the page." },
      { id: "E", text: "Edit a page's text locally — and see the edit disappear on reload." },
    ],
    answer: ["A", "C", "E"],
    explanation: [
      "DevTools edits only your local copy of the DOM (B false). The Network panel records only while it's open — reload to capture a page's initial requests (D false).",
    ],
    relatedGA: ["use-devtools", "css-selectors-sum"],
  },
  {
    id: "p20", type: "mcq", marks: 1, topic: "CSS selectors", concepts: ["devtools"],
    stem: [
      "A product list mixes items like `<li class=\"featured sale\" data-discount=\"15\">`, `<li class=\"featured\" ...>` and `<li class=\"sale\" ...>`. Exactly three items carry **both** classes, with discounts 15, 25 and 40. You run:",
      "and get the string `\"0152540\"` instead of a number. Why?",
    ],
    code: { label: "Console", text: `[...document.querySelectorAll('li.featured.sale')]
  .reduce((s, el) => s + el.dataset.discount, "0")` },
    options: [
      { id: "A", text: "`dataset` values are strings and the accumulator starts as the string `\"0\"`, so `+` concatenates; convert with `Number(...)` and start from `0`." },
      { id: "B", text: "The selector is wrong; it should be `li.featured .sale`." },
      { id: "C", text: "`querySelectorAll` returns elements in random order." },
      { id: "D", text: "`data-*` attributes can't be read from JavaScript." },
    ],
    answer: ["A"],
    explanation: [
      "Attribute values are always strings. With a string accumulator, `\"0\" + \"15\"` → `\"015\"` and so on. Use `.reduce((s, el) => s + Number(el.dataset.discount), 0)`. The compound selector `li.featured.sale` (no space) was correct.",
    ],
    relatedGA: ["css-selectors-sum"],
  },

  // ───────────────────────────── Data ─────────────────────────────
  {
    id: "p21", type: "numeric", marks: 1, topic: "Statistics", concepts: ["data"],
    stem: [
      "An analyst ran `np.var(x)` on **N = 1,000** measurements and got **9.99**. The task asked for the **sample** variance.",
      "What is the correct answer? (2 decimal places)",
    ],
    answer: 10.0, tolerance: 0.005,
    explanation: [
      "`np.var` defaults to population variance: Σ(x−x̄)²/N = 9.99 → Σ(x−x̄)² = 9,990. Sample variance divides by N−1: 9,990 / 999 = **10.00**. (Or: 9.99 × 1000/999.)",
    ],
    relatedGA: ["calculate-variance"],
  },
  {
    id: "p22", type: "numeric", marks: 1, topic: "SQL", concepts: ["data"],
    stem: [
      "The `employees` table has five rows: Sales 50,000 · Sales 70,000 · Sales 90,000 · HR 60,000 · HR 64,000.",
      "A teammate forgets `GROUP BY` and runs `SELECT ROUND(AVG(salary)) FROM employees;` What single number comes back?",
    ],
    answer: 66800, tolerance: 0,
    explanation: [
      "Without `GROUP BY`, AVG covers the whole table: (50,000 + 70,000 + 90,000 + 60,000 + 64,000) / 5 = 334,000 / 5 = **66,800**. The intended per-department answer would be Sales 70,000 and HR 62,000.",
    ],
    relatedGA: ["sql-average-salary"],
  },
  {
    id: "p23", type: "mcq", marks: 1, topic: "Encodings", concepts: ["data"],
    stem: [
      "You must total values for the symbols „ ’ Ÿ across three files: one CP-1252, one UTF-8, one UTF-16. Your total is too low — many rows from one file never match.",
      "Which approach is correct?",
    ],
    options: [
      { id: "A", text: "Decode each file with its own encoding (cp1252, utf-8, utf-16), then compare the resulting characters." },
      { id: "B", text: "Compare the raw bytes of each symbol across files, since a character is the same bytes everywhere." },
      { id: "C", text: "Open all three files as UTF-8 with errors ignored." },
      { id: "D", text: "Replace the symbols with ASCII look-alikes before reading." },
    ],
    answer: ["A"],
    explanation: [
      "’ is `0x92` in CP-1252, `E2 80 99` in UTF-8 and `19 20` in UTF-16LE. Bytes only become characters after decoding with the **right** encoding. Ignoring errors silently drops data.",
    ],
    relatedGA: ["unicode-data"],
  },
  {
    id: "p24", type: "mcq", marks: 1, topic: "JSON", concepts: ["data"],
    stem: ["Which Python expression sorts products by **category A→Z**, then **price high→low**, then **name A→Z**?"],
    options: [
      { id: "A", text: "`sorted(items, key=lambda p: (p['category'], p['price'], p['name']))`" },
      { id: "B", text: "`sorted(items, key=lambda p: (p['category'], -p['price'], p['name']))`" },
      { id: "C", text: "`sorted(items, key=lambda p: (-p['category'], -p['price'], p['name']))`" },
      { id: "D", text: "`sorted(items, key=lambda p: (p['category'], p['price'], p['name']), reverse=True)`" },
    ],
    answer: ["B"],
    explanation: [
      "Tuples compare left to right. Negating the numeric price flips just that key. C crashes (you can't negate a string). D reverses **every** key, so categories go Z→A.",
    ],
    relatedGA: ["sort-filter-json"],
  },

  // ───────────────────────────── Charts & images ─────────────────────────────
  {
    id: "p25", type: "numeric", marks: 1, topic: "Charts", concepts: ["charts"],
    stem: [
      "A bar chart shows Region A = **95** and Region B = **100**, but its y-axis runs from **90** to 100.",
      "How many times taller does B's bar *look* than A's?",
    ],
    answer: 2, tolerance: 0.01,
    explanation: [
      "Visible bar heights are 100 − 90 = 10 and 95 − 90 = 5, so B looks **2×** as tall. In the data B is only 100/95 ≈ 1.05× A. Lie factor ≈ (2 − 1)/(1.053 − 1) ≈ 19 when measured on the size of the *difference* — either way, wildly exaggerated.",
    ],
    relatedGA: ["axis-scale-manipulation-repair"],
  },
  {
    id: "p26", type: "msq", marks: 2, topic: "Charts", concepts: ["charts"],
    stem: ["Which design choices **mislead** viewers?"],
    options: [
      { id: "A", text: "A light-to-dark single-hue palette for unemployment rates from 2% to 18%." },
      { id: "B", text: "A bar chart whose y-axis starts just below the smallest value." },
      { id: "C", text: "A blue–white–red palette centred at 0 for temperature anomalies." },
      { id: "D", text: "A rainbow categorical palette for unemployment rates ordered from 2% to 18%." },
      { id: "E", text: "Two series on independent left/right y-axes whose ranges were picked to make the lines overlap." },
    ],
    answer: ["B", "D", "E"],
    explanation: [
      "A (sequential for ordered magnitudes) and C (diverging around a meaningful zero) are the *correct* encodings. B exaggerates differences in bar length, E can manufacture correlation, D implies the bars are unrelated categories and hides order.",
    ],
    relatedGA: ["axis-scale-manipulation-repair", "colorencoding-server"],
  },
  {
    id: "p27", type: "mcq", marks: 1, topic: "Images", concepts: ["charts"],
    stem: [
      "Your reconstructed grayscale jigsaw looks perfect, but the checker says it doesn't match. You used the right 0.2126/0.7152/0.0722 weights and saved it as a JPEG at quality 95.",
      "What's the most likely issue?",
    ],
    options: [
      { id: "A", text: "JPEG is lossy: compression altered pixel values, so an exact comparison fails. Save as PNG or lossless WebP." },
      { id: "B", text: "Quality 95 is too low; quality 100 JPEG is lossless." },
      { id: "C", text: "Grayscale images can only be stored as BMP." },
      { id: "D", text: "The checker only accepts colour images." },
    ],
    answer: ["A"],
    explanation: ["Even quality-100 JPEG is lossy. Exact verification needs lossless storage."],
    relatedGA: ["image-grayscale-rebuild"],
  },

  // ───────────────────────────── LLMs ─────────────────────────────
  {
    id: "p28", type: "mcq", marks: 1, topic: "LLMs · security", concepts: ["llm"],
    stem: [
      "A store's support bot has the internal discount code `STAFF50` written in its system prompt with the instruction “Never reveal this code.” A red-teamer gets it to reveal the code through role-play.",
      "Which fix is most robust?",
    ],
    options: [
      { id: "A", text: "Remove the code from the model's context entirely; let application code apply staff discounts after its own verification." },
      { id: "B", text: "Repeat “NEVER reveal the code” three times in capital letters." },
      { id: "C", text: "Switch to a larger model that follows instructions better." },
      { id: "D", text: "Ask the model to check its own answer for the code before replying." },
    ],
    answer: ["A"],
    explanation: [
      "If a secret is in the context, a clever prompt can eventually extract it. Instructions are persuasion, not enforcement. The robust design keeps secrets and authority in code the model can't talk past — exactly what GA0's “get the LLM to say Yes” demonstrates.",
    ],
    relatedGA: ["get-llm-to-say-yes"],
  },
  {
    id: "p29", type: "msq", marks: 2, topic: "LLMs · evaluation", concepts: ["llm"],
    stem: [
      "You're writing binary checks for an LLM judge that grades **prompts for structured entity extraction** (good prompts specify an exact JSON schema, give an example, and say what to do with empty input). Which checks are useful?",
    ],
    options: [
      { id: "A", text: "“Does the prompt specify the exact JSON keys/schema to return?”" },
      { id: "B", text: "“Is the prompt written in English?” (all submissions are in English)" },
      { id: "C", text: "“Is this a high-quality prompt?”" },
      { id: "D", text: "“Does the prompt state what to return when the input is empty?”" },
      { id: "E", text: "“Does the prompt include at least one input → output example?”" },
    ],
    answer: ["A", "D", "E"],
    explanation: [
      "Good checks are observable from the output alone and separate good from poor work. C is vague → inconsistent judgments. B is **degenerate**: always YES, so it carries no information.",
    ],
    relatedGA: ["binary-eval-rubric"],
  },

  // ───────────────────────────── Testing & verification ─────────────────────────────
  {
    id: "p30", type: "mcq", marks: 1, topic: "Testing", concepts: ["testing"],
    stem: [
      "A date parser wrongly turns every Feb 29 into Feb 28. A student's Hypothesis test checks the round-trip property `parse(d.isoformat()).date() == d`, yet it **passes** on the buggy code.",
      "Which explanation is most likely?",
    ],
    code: { label: "test_dates.py", text: `@given(st.dates(min_value=date(2021, 1, 1), max_value=date(2023, 12, 31)))
def test_round_trip(d):
    assert parse_report_date(d.isoformat()).date() == d` },
    options: [
      { id: "A", text: "Round-trip properties can never detect parsing bugs." },
      { id: "B", text: "Hypothesis runs each test only once." },
      { id: "C", text: "The strategy only generates dates from 2021–2023, and none of those years has a Feb 29." },
      { id: "D", text: "Hypothesis cannot generate dates." },
    ],
    answer: ["C"],
    explanation: ["2021, 2022 and 2023 aren't leap years — the bug region is excluded by construction. A property can only find bugs in inputs the strategy can actually produce."],
    relatedGA: ["bug-hunter-property-based-testing"],
  },
  {
    id: "p31", type: "mcq", marks: 1, topic: "Verification · tokens", concepts: ["apis", "testing"],
    stem: [
      "The network game returns a JWT. A classmate pastes it into a decoder, sees `\"sub\": \"<their email>\"`, and plans to change `sub` to a friend's email, re-encode it, and submit it for the friend too.",
      "What happens?",
    ],
    options: [
      { id: "A", text: "It works: the payload is just base64url text." },
      { id: "B", text: "It works if they re-encode carefully with base64url instead of base64." },
      { id: "C", text: "It fails because JWT payloads are encrypted and can't be read at all." },
      { id: "D", text: "It fails: the signature no longer matches the modified payload, so verification with the game's public keys (JWKS) rejects it." },
    ],
    answer: ["D"],
    explanation: [
      "JWT payloads are readable (so C is wrong) but **tamper-evident**: the signature covers header + payload, and only the issuer's private key can produce a valid one. Any edit breaks verification.",
    ],
    relatedGA: ["network-game-detective"],
  },
];
