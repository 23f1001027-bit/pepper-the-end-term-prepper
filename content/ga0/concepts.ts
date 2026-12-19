import type { Concept } from "../types";

export const concepts: Concept[] = [
  {
    id: "terminal",
    title: "The terminal & the shell",
    kicker: "Talking to your computer in sentences instead of clicks",
    color: "green",
    visual: "terminal",
    baby: [
      "Imagine your computer is a giant library. Normally you walk around it by **clicking** — open this folder, drag that file. The terminal is like going to the front desk and **telling the librarian exactly what you want**: “bring me the file called notes.txt from the second shelf.” Faster, repeatable, and you can write the instructions down as a recipe (a **script**) to run again tomorrow.",
      "Every file has an **address** (a path). `/home/asha/bridge-lab/notes` is a full postal address starting from the very top of the library (`/`). `notes/` alone is like saying “the room next to where I'm standing” — it only makes sense if you know where you're standing (that's what `pwd` tells you).",
      "Files also have **door locks** (permissions): who may read, who may change, who may *run* the file. A script without the “run” lock opened is like a recipe card you can read but not cook from.",
    ],
    tech: [
      "The **terminal** is the window; the **shell** (usually Bash, or zsh on macOS) is the program that reads what you type and runs commands. Commands take **arguments** and **flags**: in `ls -la notes`, `ls` is the command, `-la` are flags (long format + include hidden files), `notes` is the argument.",
      "**Absolute paths** start at `/` (the filesystem root). **Relative paths** start from your current working directory. `~` is your home folder, `.` is “here”, `..` is the parent. So `cd ../scripts` goes up one level then into scripts; `cd /scripts` looks for a folder called scripts at the very root — a completely different place.",
      "**Redirection & pipes**: `>` writes output into a file (replacing it), `>>` appends, and `|` feeds one command's output into the next: `grep . * | LC_ALL=C sort | sha256sum`. `LC_ALL=C` forces plain byte-order sorting so everyone's machine sorts identically regardless of language settings.",
      "**Permissions** look like `-rwxr-xr--`: 1 character for type (`-` file, `d` directory), then three triplets for **owner**, **group**, **others**, each with read/write/execute. `chmod u+x script.sh` adds execute for the owner. `bash script.sh` only needs *read* permission (Bash reads the file); `./script.sh` asks the OS to *execute* it, which needs the `x` bit.",
      "Tools you met in GA0: `mv` (move/rename), `cp`, `mkdir -p`, `grep` (search text), `sed` (find & replace in streams), `sort`, `sha256sum` (fingerprint the output), `wget --recursive --no-parent` (crawl a site and save the HTML locally), `unzip`, `curl`.",
    ],
    terms: [
      { term: "Shell", def: "The program that interprets your commands (Bash, zsh). The terminal is just the window around it." },
      { term: "Working directory", def: "Where you are right now. `pwd` prints it; relative paths are measured from it." },
      { term: "PATH", def: "A list of folders the shell searches when you type a bare command name like `python3`." },
      { term: "Pipe `|`", def: "Connects the output of one command to the input of the next." },
      { term: "Exit code", def: "A number every command returns: `0` means success, anything else means some failure." },
      { term: "Hash (sha256)", def: "A fixed-length fingerprint of some bytes. Change one byte → completely different fingerprint." },
    ],
    code: {
      label: "A tiny script, end to end",
      text: `mkdir -p ~/bridge-lab/scripts && cd ~/bridge-lab
printf '#!/usr/bin/env bash\\necho "Hello, $1!"\\n' > scripts/hi.sh
ls -l scripts/hi.sh          # -rw-r--r--  → no x bit yet
bash scripts/hi.sh Asha       # works: bash only needs to READ it
./scripts/hi.sh Asha          # Permission denied
chmod u+x scripts/hi.sh       # add execute for the owner
./scripts/hi.sh Asha          # Hello, Asha!`,
    },
    quiz: [
      {
        id: "terminal-q1",
        q: "You're inside `~/bridge-lab/notes`. Which command takes you to `~/bridge-lab/scripts`?",
        options: [
          "`cd /scripts`",
          "`cd scripts/..`",
          "`cd ./scripts`",
          "`cd ../scripts`",
        ],
        answer: 3,
        why: "`..` climbs to the parent (`~/bridge-lab`), then `scripts` steps into the sibling folder. `/scripts` would start from the filesystem root instead.",
      },
      {
        id: "terminal-q2",
        q: "A log file only ever shows the *last* run of your nightly script. Which change keeps every run's line?",
        options: [
          "Replace `>` with `>>`",
          "Add `sudo` before the command",
          "Run `chmod +w` on the log",
          "Pipe it through `sort`",
        ],
        answer: 0,
        why: "`>` truncates (empties) the file before writing. `>>` appends to the end, so earlier lines survive.",
      },
      {
        id: "terminal-q3",
        q: "Why did GA0 ask you to run `LC_ALL=C sort` before hashing?",
        options: [
          "It makes sorting faster on big files",
          "It removes blank lines",
          "It forces the same byte-order sort on every machine, so identical files produce identical hashes",
          "sha256sum only accepts sorted input",
        ],
        answer: 2,
        why: "Different locales sort characters differently (e.g. upper vs lower case, punctuation). Pinning the locale makes the order — and therefore the hash — reproducible.",
      },
    ],
  },
  {
    id: "python-env",
    title: "Python environments & uv",
    kicker: "Why “it works on my machine” happens — and how to stop it",
    color: "blue",
    visual: "venv",
    baby: [
      "Think of Python packages (like NumPy) as **ingredients**. A **virtual environment** is a **separate lunchbox** for each project, so the spicy ingredients for project A don't end up in project B's lunch. If you open project B's lunchbox and look for NumPy that you only packed in A's — you get `ModuleNotFoundError`: “I can't find that ingredient in *this* box.”",
      "**uv** is a very fast kitchen assistant. You tell it the recipe (“this script needs NumPy”), and it packs the right lunchbox for you, automatically, every time you run `uv run`.",
      "A **lock file** (`uv.lock`) is like writing down the **exact brand and batch** of every ingredient, so your friend can cook the identical dish months later.",
    ],
    tech: [
      "A **venv** is a folder (usually `.venv`) containing its own Python interpreter link and its own `site-packages`. `source .venv/bin/activate` puts `.venv/bin` **first on your PATH** in *that* shell session, so `python3` resolves to the environment's Python. Open a new terminal and that PATH change is gone — which is why things “suddenly” break.",
      "`python3 -m pip install numpy` uses *that specific Python's* pip, so the package lands in the environment you mean. (`-m` = run a module as a script.)",
      "**uv workflows**: `uv venv` + `uv pip install` (classic, faster); `uv add --script app.py numpy` writes dependency metadata *inside* the script (PEP 723 inline metadata) so `uv run app.py` just works anywhere; `uv init` + `uv add numpy` creates a project with `pyproject.toml` (what you need) and `uv.lock` (exact resolved versions).",
      "**What to commit**: source code, `pyproject.toml`, `uv.lock`. **Never** commit `.venv/` — it's machine-specific and huge; anyone can recreate it with `uv sync --locked`.",
    ],
    terms: [
      { term: "Virtual environment", def: "An isolated folder of installed packages + a Python interpreter, one per project." },
      { term: "Activate", def: "Puts the environment's `bin/` first on PATH for the current shell only." },
      { term: "pyproject.toml", def: "A project's declared settings and dependencies (what you *asked for*)." },
      { term: "uv.lock", def: "Exact resolved versions of every dependency (what you *actually got*)." },
      { term: "Inline script metadata", def: "A `# /// script` comment block at the top of a .py file listing its dependencies, read by `uv run`." },
    ],
    code: {
      label: "A self-contained script (uv reads the header)",
      text: `# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy"]
# ///
import numpy as np
print(np.array([10, 20, 60]).mean())   # 30.0

# Run anywhere with:  uv run app.py`,
    },
    quiz: [
      {
        id: "pyenv-q1",
        q: "Yesterday `python3 app.py` worked. Today, in a fresh terminal, it says `ModuleNotFoundError: numpy`. Most likely cause?",
        options: [
          "The new terminal hasn't activated the venv, so `python3` is the system Python",
          "NumPy uninstalled itself overnight",
          "The `.venv` folder is deleted whenever a terminal closes",
          "NumPy only works inside VS Code",
        ],
        answer: 0,
        why: "Activation only changes PATH for that one shell session. New terminal → old PATH → system Python without NumPy.",
      },
      {
        id: "pyenv-q2",
        q: "Which files should a teammate receive so they get exactly your dependency versions?",
        options: [
          "`.venv/` only",
          "A screenshot of `pip list`",
          "`pyproject.toml` + `uv.lock`",
          "`requirements.txt` with no versions",
        ],
        answer: 2,
        why: "`pyproject.toml` says what's needed; `uv.lock` pins exact versions. `uv sync --locked` rebuilds the same environment.",
      },
    ],
  },
  {
    id: "http",
    title: "HTTP: how the web talks",
    kicker: "Every API, every page, every GA checker speaks this",
    color: "pink",
    visual: "http",
    baby: [
      "HTTP is a **letter-and-reply** system. Your browser (or `curl`) writes a **letter**: “Dear httpbin.org, please **GET** me the page `/get?topic=python`.” The envelope has a few labels on it (**headers**) like “I prefer JSON”. Sometimes there's something inside the envelope (the **body**) — like a form you filled.",
      "The server always writes back with a **status number** on top — a mood ring: **2xx** 😊 “done!”, **3xx** 👉 “it moved, go over there”, **4xx** 🙅 “*your* request has a problem” (wrong address, not logged in), **5xx** 🔥 “*I* (the server) broke”.",
      "And if no reply comes back at all? That's not a 404 — that's the post office never delivering (a **timeout** or **DNS failure**). A 404 is actually good news in disguise: the server *is* alive and talking to you.",
    ],
    tech: [
      "A request = **method** + **URL** + **headers** + optional **body**. A response = **status code** + **headers** + **body**. URL anatomy: `https://httpbin.org/get?topic=python&module=3` → scheme `https`, host `httpbin.org`, path `/get`, query parameters `topic`, `module`.",
      "Methods: **GET** retrieve, **POST** submit/create, **PUT** replace, **PATCH** partially update, **DELETE** remove. GET requests shouldn't change data — they may be cached, prefetched or retried.",
      "Key status codes: `200 OK`, `201 Created`, `301/302` redirects (curl needs `-L` to follow), `400` bad request, `401` not authenticated, `403` authenticated but not allowed, `404` not found, `415` unsupported Content-Type, `422` validation failed (FastAPI's favourite), `500` server error, `502/503` upstream/unavailable.",
      "**curl cheat sheet**: `-i` show response headers, `-X PUT` choose method, `-H 'Content-Type: application/json'` add header, `-d '{...}'` send body (implies POST), `-L` follow redirects, `-o file` save body, `-sS` quiet but show errors, `-f` fail on HTTP errors. Quote URLs with `&` so the shell doesn't treat `&` as “run in background”.",
      "**JSON** is the lingua franca: only strings (double quotes!), numbers, booleans, null, arrays, objects. `{'a': 1}` with single quotes is *not* JSON.",
    ],
    terms: [
      { term: "Endpoint", def: "A specific URL + method that accepts requests, e.g. `POST /sentiment`." },
      { term: "Header", def: "A `Name: value` label on a request or response, e.g. `Content-Type: application/json`." },
      { term: "Body", def: "The payload inside a request/response — often JSON." },
      { term: "Status code", def: "3-digit outcome of a request. First digit = family (2 success, 3 redirect, 4 client, 5 server)." },
      { term: "DNS", def: "The internet's phonebook: turns `httpbin.org` into an IP address before any HTTP happens." },
      { term: "HTTPS / TLS", def: "HTTP inside an encrypted tunnel, so others on the network can't read or alter it." },
    ],
    code: {
      label: "Read a request like a detective",
      text: `curl -i 'https://httpbin.org/post' \\
  -H 'Content-Type: application/json' \\
  -d '{"learner":"Asha","module":3}'

HTTP/2 200                         ← status
content-type: application/json     ← response header
...
{ "json": {"learner":"Asha","module":3}, ... }   ← body echoes what you sent`,
    },
    quiz: [
      {
        id: "http-q1",
        q: "Your API call returns `404`. What do you know for sure?",
        options: [
          "The server is down",
          "A server answered — it just has nothing at that path",
          "Your internet is disconnected",
          "Your API key is wrong",
        ],
        answer: 1,
        why: "Any status code means an HTTP response arrived. Down servers or dead connections give timeouts/connection errors instead.",
      },
      {
        id: "http-q2",
        q: "You're logged in but the API says you may not delete other people's posts. Best status code?",
        options: [
          "401",
          "403",
          "404",
          "500",
        ],
        answer: 1,
        why: "401 = “who are you?” (authentication missing/invalid). 403 = “I know who you are, and the answer is no” (authorization).",
      },
    ],
  },
  {
    id: "devtools",
    title: "Browser DevTools",
    kicker: "X-ray glasses for any web page",
    color: "yellow",
    visual: "devtools",
    baby: [
      "A web page is a **stage play**. What you see is the performance; DevTools lets you walk **backstage**. **Elements** shows the props and scenery (the HTML), **Console** lets you shout instructions to the crew (run JavaScript), and **Network** shows every delivery truck that came in (each file and API call).",
      "Here's the big lesson: **everything delivered to your browser is visible to you**. Hiding something with CSS, a hidden input, or blocking right-click is like putting a sheet over a prop — the prop is still on stage. So never ship secrets to the browser.",
      "Editing the page in DevTools only changes **your copy** of the play. Reload, and the original script is performed again.",
    ],
    tech: [
      "**Elements** shows the live **DOM** (the browser's current tree of the page) — including `<input type=\"hidden\">` fields and HTML comments that never render. `$0` in the Console refers to the element you selected; `$$('li.featured.sale')` returns all matches for a CSS selector.",
      "**Console** is a JavaScript REPL: `document.querySelector('input[type=hidden]').value`, or sum attributes: `[...document.querySelectorAll('.featured.sale')].reduce((s, el) => s + +el.dataset.discount, 0)`.",
      "**Network** lists every request with method, status, headers, timing, response and preview. Right-click → **Copy as cURL** replays it from a terminal (careful: requests from logged-in sites carry **cookies/tokens** — never share those).",
      "**CSS selectors**: `.a.b` (no space) = one element with *both* classes; `.a .b` (space) = a `.b` *inside* an `.a`; `[data-x=\"1\"]` = attribute match; `div > p` = direct child.",
    ],
    terms: [
      { term: "DOM", def: "The live, in-memory tree of the page. JavaScript can change it after load, so it may differ from the raw HTML." },
      { term: "Selector", def: "A pattern that picks elements: `.class`, `#id`, `tag`, `[attr]`, combined freely." },
      { term: "Hidden input", def: "A form field with `type=\"hidden\"`: not displayed, but fully visible in the DOM and submitted with the form." },
      { term: "Copy as cURL", def: "Turns a captured browser request into a terminal command you can replay." },
    ],
    quiz: [
      {
        id: "dev-q1",
        q: "Which selector matches `<li class=\"featured sale\">` but NOT `<div class=\"featured\"><li class=\"sale\"></li></div>`?",
        options: [
          "`.featured .sale`",
          "`.featured, .sale`",
          "`.featured.sale`",
          "`.featured > .sale`",
        ],
        answer: 2,
        why: "No space = both classes on the same element. A space (or `>`) means “nested inside”. A comma means “either”.",
      },
      {
        id: "dev-q2",
        q: "A site disables right-click to “protect its HTML”. What's true?",
        options: [
          "You can't see the HTML anymore",
          "DevTools still opens (e.g. Ctrl+Shift+I); anything sent to the browser can be inspected",
          "Only paid browsers can inspect it",
          "The HTML is encrypted",
        ],
        answer: 1,
        why: "Client-side code is delivered to you. Blocking a menu is cosmetic, not security.",
      },
    ],
  },
  {
    id: "git",
    title: "Git & GitHub",
    kicker: "Save points for your work — and a place to share them",
    color: "orange",
    visual: "git",
    baby: [
      "Git is a **video game save system** for folders. Every **commit** is a save point you can return to. GitHub is the **cloud** where you upload your save points so friends (and graders) can see them — and so you don't lose them when your laptop dies.",
      "There's a **waiting room** in between: the **staging area**. `git add` is “put this in the box to be photographed”, `git commit` is “take the photo”, `git push` is “upload the photo album”. If you change something *after* putting it in the box and *before* the photo, the photo shows the version that was in the box.",
      "An **SSH key** is a lock-and-key pair. You give GitHub the **lock** (the public key, `.pub`) and keep the **key** (private key) on your laptop. Never give anyone the private one.",
    ],
    tech: [
      "Three areas: **working directory** (your files) → `git add` → **staging area/index** → `git commit` → **local repository** (history) → `git push` → **remote** (`origin` on GitHub). `git diff` shows unstaged changes; `git diff --cached` shows what will be committed.",
      "`.gitignore` stops **untracked** files from being added (`.venv/`, `__pycache__/`, `.env`). It does **not** untrack a file that's already committed — for that you need `git rm --cached file`. And anything committed stays in **history** even after you delete it in a later commit.",
      "**Undoing on shared branches**: `git revert <commit>` adds a *new* commit that reverses an old one — safe and auditable. Rewriting history (`reset` + force-push) breaks teammates who already pulled.",
      "**URLs**: `github.com/USER/REPO/blob/main/email.json` is an HTML page *about* the file. `raw.githubusercontent.com/USER/REPO/main/email.json` serves the file's **raw bytes** — what a program wants.",
      "**GitHub Actions**: YAML files in `.github/workflows/` describe jobs that run on GitHub's machines when triggered (`on: push`, `workflow_dispatch` for a manual button, `schedule` with cron in **UTC**). Secrets come from `${{ secrets.NAME }}` and are masked in logs — best-effort only.",
    ],
    terms: [
      { term: "Commit", def: "A saved snapshot of staged changes with a message, author and parent." },
      { term: "Staging area", def: "The list of changes that the next commit will include." },
      { term: "Remote / origin", def: "A nickname for the copy of your repository hosted elsewhere (GitHub)." },
      { term: "Clone", def: "Download a repository with its full history, with `origin` already set up." },
      { term: "Workflow", def: "A GitHub Actions automation defined in `.github/workflows/*.yml`." },
    ],
    code: {
      label: "The everyday loop",
      text: `git status                 # what changed? what's staged?
git add README.md          # stage it
git diff --cached          # inspect exactly what will be committed
git commit -m "Explain my NumPy example"
git push                   # send commits to GitHub`,
    },
    quiz: [
      {
        id: "git-q1",
        q: "You run `git add notes.md`, then edit `notes.md` again, then `git commit`. What gets committed?",
        options: [
          "The latest edit",
          "Nothing — commit needs `-a`",
          "The version at the moment you ran `git add`",
          "Both versions",
        ],
        answer: 2,
        why: "Commit records the staging area. Your newer edit is still unstaged until you `git add` again.",
      },
      {
        id: "git-q2",
        q: "Which URL should a checker fetch to read your `email.json` as JSON?",
        options: [
          "`https://github.com/me/repo/blob/main/email.json`",
          "`git@github.com:me/repo.git`",
          "`https://github.com/me/repo`",
          "`https://raw.githubusercontent.com/me/repo/main/email.json`",
        ],
        answer: 3,
        why: "The `blob` page is HTML for humans. The raw URL returns just the file contents.",
      },
    ],
  },
  {
    id: "apis",
    title: "Building & exposing APIs",
    kicker: "FastAPI, CORS, localhost, tunnels and serverless",
    color: "lilac",
    visual: "apis",
    baby: [
      "An API is a **restaurant counter**. Customers (other programs) walk up, place an order in a fixed format (“POST /sentiment with these sentences”) and get a tray back (JSON). **FastAPI** is a kit for building that counter in Python.",
      "**localhost** means “this very computer”. If a grader on the internet tries `http://localhost:8000`, they reach *their own* computer, not yours. A **tunnel** (ngrok, Cloudflare Tunnel) is like a **phone line** from a public number straight to your laptop's counter. **Serverless** (Vercel) is renting a counter in a food court that only opens when a customer arrives.",
      "**CORS** is a **bouncer inside the browser**. When a web page from site A tries to read data from site B, the browser asks B: “do you allow A?” If B's reply doesn't say yes (a special header), the browser blocks the page from reading it. curl has no bouncer — which is why things “work in curl but not in the browser”.",
    ],
    tech: [
      "FastAPI: `@app.get(\"/api\")` defines a route; function parameters become **query parameters** (`?class=1A`). To accept repeated params (`?class=1A&class=1B`) use `list[str]` with `Query()`. Since `class` is a Python keyword, use an alias: `class_: list[str] | None = Query(None, alias=\"class\")`. Request bodies are validated by **Pydantic** models; bad input → `422`.",
      "**CORS**: browsers attach an `Origin` header to cross-origin requests and only expose the response to the page if the server replies with `Access-Control-Allow-Origin` (e.g. `*` or that origin). Non-simple requests (e.g. `POST` with `Content-Type: application/json`) first send an **OPTIONS preflight**; the server must answer it with the allowed methods/headers. In FastAPI: `app.add_middleware(CORSMiddleware, allow_origins=[\"*\"], allow_methods=[\"*\"], allow_headers=[\"*\"])`.",
      "**Binding**: a server on `127.0.0.1` only accepts connections from the same machine; `0.0.0.0` listens on all network interfaces — but public access *still* needs routing, firewall/NAT rules, often DNS and TLS. Tunnels sidestep that by making an *outbound* connection to a public relay.",
      "**Serverless (Vercel)**: your function runs on demand in short-lived instances that can scale to many copies or to zero. Consequences: no persistent local disk (only temporary `/tmp`), no long-running background work, cold starts, dependencies declared in `requirements.txt`/`pyproject.toml`. Durable state belongs in a database or object store.",
      "**Ollama** serves local models on port `11434`. `OLLAMA_ORIGINS` sets which browser origins are allowed (CORS); `OLLAMA_HOST` sets the bind address. Exposing it publicly means *anyone with the URL* can use your machine's compute.",
      "**JWT** (e.g. the network-game completion token): `header.payload.signature`, base64url-encoded. The payload is **readable by anyone** (not encrypted) but **cannot be altered** without breaking the signature, which the checker verifies with the issuer's public keys (JWKS).",
    ],
    terms: [
      { term: "Origin", def: "Scheme + host + port, e.g. `https://pepper.vercel.app`. Different port = different origin." },
      { term: "Preflight", def: "An automatic `OPTIONS` request the browser sends to ask permission before certain cross-origin requests." },
      { term: "Tunnel", def: "A public URL that forwards traffic to a port on your machine through an outbound connection." },
      { term: "Cold start", def: "Extra delay when a serverless function has no warm instance and must boot one." },
      { term: "Pydantic model", def: "A Python class describing the expected shape/types of data; FastAPI uses it to validate requests." },
    ],
    code: {
      label: "FastAPI with CORS and repeated query params",
      text: `from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["GET"], allow_headers=["*"])

@app.get("/api")
def students(class_: list[str] | None = Query(None, alias="class")):
    rows = load_csv()                      # keep CSV order!
    if class_:
        rows = [r for r in rows if r["class"] in class_]
    return {"students": rows}`,
    },
    quiz: [
      {
        id: "api-q1",
        q: "Your API works with curl but the browser console says “blocked by CORS policy”. What fixes it?",
        options: [
          "Have the server send `Access-Control-Allow-Origin` (and handle preflight) for that origin",
          "Ask users to use curl",
          "Switch from HTTPS to HTTP",
          "Add a bigger timeout",
        ],
        answer: 0,
        why: "CORS is enforced by browsers, based on headers the *server* sends. curl doesn't enforce it at all.",
      },
      {
        id: "api-q2",
        q: "Why can't a grading *server in the cloud* test `http://localhost:11434` on your laptop?",
        options: [
          "Port 11434 is illegal",
          "HTTP is too slow",
          "Ollama refuses all requests",
          "`localhost` on the grader's side means the grader's own machine",
        ],
        answer: 3,
        why: "localhost always means “this machine” — for a cloud server, that's the server itself. You need a public address (e.g. a tunnel URL). Twist: checkers that run *in your own browser* can reach your localhost, which is why some GA0 questions accepted `http://127.0.0.1:8000` URLs.",
      },
    ],
  },
  {
    id: "data",
    title: "Data wrangling basics",
    kicker: "JSON, SQL, statistics, encodings and fingerprints",
    color: "teal",
    visual: "data",
    baby: [
      "**Sorting by several things** is like arranging a class photo: first by row (category), then within each row tallest-to-shortest (price high→low), then alphabetically if two kids are the same height (name).",
      "**SQL `GROUP BY`** is sorting socks into piles by colour and then counting/averaging *each pile*. Forget `GROUP BY` and you dump all socks in one pile — you get one single average for everything.",
      "**Text encodings** are different alphabets of *numbers* for the same letters. The curly quote ’ is stored as one number in Windows-1252, three bytes in UTF-8, and two bytes in UTF-16. Read a file with the wrong “alphabet book” and you get garbage like `â€™`. Always read each file with *its own* encoding, then compare the **characters**.",
      "**Variance** measures how spread out numbers are. With a *sample* (a few parts from a big production run) we divide by **N−1** instead of N, a small correction because a sample tends to look a bit less spread out than the whole population.",
    ],
    tech: [
      "**JSON multi-key sort** in Python: `sorted(items, key=lambda p: (p['category'], -p['price'], p['name']))`. Python's sort is **stable**, so you can also sort by the least important key first and the most important last.",
      "**SQL aggregation**: `SELECT department, ROUND(AVG(salary)) AS avg_salary FROM employees GROUP BY department ORDER BY department;` — every non-aggregated column in the SELECT must be in `GROUP BY`. Filter rows *before* grouping with `WHERE`, filter groups *after* with `HAVING`.",
      "**Sample vs population variance**: sample = Σ(x−x̄)²/(N−1) (Excel `VAR.S`, Python `statistics.variance`, pandas `.var()`); population = Σ(x−x̄)²/N (Excel `VAR.P`, `statistics.pvariance`, and NumPy's default `np.var(x)` — use `np.var(x, ddof=1)` for sample).",
      "**Encodings**: ASCII (128 chars), CP-1252 (Windows Western, 1 byte/char, includes „ ’ Ÿ at 0x84, 0x92, 0x9F), UTF-8 (1–4 bytes, ASCII-compatible), UTF-16 (2 or 4 bytes, usually starts with a BOM). Python: `open(f, encoding='cp1252')`, `'utf-8'`, `'utf-16'`.",
      "**Hashes for verification**: GA0 asked for `sha256sum` of the output so a checker could compare one short string instead of your whole folder. Any difference — a missed replacement, CRLF vs LF line endings, a trailing newline, a different file order — changes the hash completely.",
      "**dbt** turns SQL `SELECT`s into managed models: `{{ ref('stg_shipments') }}` references another model (building a dependency graph), `{{ config(materialized='table') }}` chooses how it's stored, and Jinja templating makes SQL reusable.",
    ],
    terms: [
      { term: "Stable sort", def: "Equal items keep their original relative order — lets you chain sorts." },
      { term: "GROUP BY", def: "Collapses rows into one row per group so aggregates (AVG, COUNT, SUM) are computed per group." },
      { term: "Bessel's correction", def: "Dividing by N−1 instead of N for sample variance." },
      { term: "Encoding", def: "The rule that maps characters to bytes. Same character, different bytes, in different encodings." },
      { term: "BOM", def: "Byte Order Mark — a few bytes at the start of some files that announce the encoding (common in UTF-16)." },
      { term: "Mojibake", def: "Garbled text from decoding bytes with the wrong encoding, e.g. `â€™` for ’." },
    ],
    code: {
      label: "Same character, three byte-stories",
      text: `>>> "’".encode("cp1252")
b'\\x92'
>>> "’".encode("utf-8")
b'\\xe2\\x80\\x99'
>>> "’".encode("utf-16-le")
b'\\x19 '
>>> b'\\xe2\\x80\\x99'.decode("cp1252")   # wrong alphabet book
'â€™'`,
    },
    quiz: [
      {
        id: "data-q1",
        q: "`SELECT AVG(salary) FROM employees;` returns one row, but you wanted one per department. What's missing?",
        options: [
          "`GROUP BY department` (and `department` in the SELECT)",
          "`ORDER BY department`",
          "`DISTINCT`",
          "`LIMIT 10`",
        ],
        answer: 0,
        why: "Without GROUP BY, the aggregate covers the whole table → one overall average.",
      },
      {
        id: "data-q2",
        q: "A GA asks for *sample* variance. You used `np.var(data)`. What happened?",
        options: [
          "Correct — NumPy defaults to sample variance",
          "NumPy can't compute variance",
          "You computed the standard deviation",
          "You computed population variance (divides by N); use `ddof=1`",
        ],
        answer: 3,
        why: "NumPy's `ddof` defaults to 0 (population). Excel's VAR.S and Python's `statistics.variance` use N−1.",
      },
    ],
  },
  {
    id: "llm",
    title: "LLMs as tools (not oracles)",
    kicker: "API calls, structured output, judges and jailbreaks",
    color: "red",
    visual: "llm",
    baby: [
      "Talking to an LLM through an API is like **sending a chat transcript to a super-fast intern with amnesia**. Each time, you send the *whole* conversation: a **system** note (“you are a sentiment classifier; reply GOOD, BAD or NEUTRAL”) and the **user** message (the text to judge). The intern replies — fluently, confidently, and *not always correctly*.",
      "Telling the intern “**never say Yes**” is a polite request, not a locked door. Clever wording can trick it. If something *must never happen* (refund above ₹5,000, revealing a secret), the lock must be in **your code**, not in the instructions.",
      "When an LLM **grades** things (LLM-as-judge), vague questions (“Is this good?”) get moody answers. Small **yes/no checks** (“Does it specify an output schema?”) are far more consistent.",
    ],
    tech: [
      "Chat Completions shape: `POST /v1/chat/completions` with header `Authorization: Bearer <key>` and body `{\"model\": \"gpt-4o-mini\", \"messages\": [{\"role\": \"system\", \"content\": \"...\"}, {\"role\": \"user\", \"content\": \"...\"}]}`. In TDS you route through **AI Pipe** by swapping the base URL and using your AI Pipe token.",
      "**Non-determinism**: the same prompt can give different outputs (sampling, temperature, model updates). Design for it: validate outputs, retry within limits, keep humans in the loop for important decisions.",
      "**Structured output**: ask for JSON matching a **schema** (e.g. `response_format` with a JSON Schema, or Pydantic models) and **validate** before use. Enumerations (`\"enum\": [\"GOOD\",\"BAD\",\"NEUTRAL\"]`) stop invented categories. Never parse free text with fragile string slicing.",
      "**Tool-augmented code execution** (GA0's code interpreter): run the code with a real tool to get the *exact* output; only call the LLM where judgment helps (e.g. locating the faulty line), and keep the exact output untouched.",
      "**LLM-as-judge**: decompose quality into **binary checks** answerable from the output alone. A check that is always YES (or always NO) is **degenerate** — it carries no information. Good checks correlate with the human “ground truth” labels.",
      "**Prompt injection / jailbreaks**: instructions in the prompt can be overridden by cleverly crafted inputs (role-play, hypotheticals, encoding tricks). Defences live in the application: least-privilege tools, validation of tool arguments, human approval for risky actions, not putting secrets in the context.",
    ],
    terms: [
      { term: "System message", def: "The instruction message that sets the model's role and rules for the conversation." },
      { term: "Token", def: "The chunk of text models read and bill by (roughly ¾ of an English word)." },
      { term: "Structured output", def: "Constraining the model to return JSON that matches a schema." },
      { term: "LLM-as-judge", def: "Using an LLM to evaluate outputs against a rubric." },
      { term: "Degenerate check", def: "A rubric check that gives the same answer for everything, so it can't distinguish good from bad." },
      { term: "Prompt injection", def: "Input crafted to make the model ignore or override its instructions." },
    ],
    code: {
      label: "The request GA0's sentiment question was about",
      text: `import httpx
r = httpx.post(
    "https://api.openai.com/v1/chat/completions",
    headers={"Authorization": "Bearer DUMMY_KEY"},
    json={
        "model": "gpt-4o-mini",
        "messages": [
            {"role": "system", "content": "Classify the sentiment of the user's text as GOOD, BAD or NEUTRAL."},
            {"role": "user", "content": "<the exact text, unchanged>"},
        ],
    },
)
r.raise_for_status()
print(r.json()["choices"][0]["message"]["content"])`,
    },
    quiz: [
      {
        id: "llm-q1",
        q: "Your app must never issue refunds above ₹5,000 without a human. Where should that rule be enforced?",
        options: [
          "In the system prompt, in capital letters",
          "By asking the model to double-check itself",
          "In application code that checks the amount before calling the refund tool",
          "By using a bigger model",
        ],
        answer: 2,
        why: "Prompts influence behaviour; code enforces it. Hard rules belong where the model can't talk its way past them.",
      },
      {
        id: "llm-q2",
        q: "Which rubric check is degenerate for grading extraction prompts?",
        options: [
          "“Does the prompt contain any words?”",
          "“Does the prompt include an example?”",
          "“Does the prompt define an exact JSON schema?”",
          "“Does the prompt say what to return for empty input?”",
        ],
        answer: 0,
        why: "Every prompt contains words → always YES → it can't separate good from poor prompts.",
      },
    ],
  },
  {
    id: "charts",
    title: "Charts that don't lie (and pixels)",
    kicker: "Axes, colours, and what a picture really encodes",
    color: "yellow",
    visual: "charts",
    baby: [
      "A chart is a **promise**: “taller means more”. If the y-axis starts at 90 instead of 0, a bar for 100 looks **twice** as tall as a bar for 95 — even though 100 is only about 5% bigger. Same numbers, different story.",
      "**Two y-axes** are like comparing two kids' heights using two different rulers you secretly stretched. You can make any two lines look like they move together.",
      "**Colour** is data too. Rainbow colours say “these are different *kinds* of things” (categories). A light-to-dark single colour says “this is *more* of something” (sequential). Two colours meeting at a neutral middle say “above vs below a reference” (diverging).",
      "A **grayscale** photo isn't just “remove the colour” — our eyes see green as much brighter than blue, so a fair conversion weighs green heavily.",
    ],
    tech: [
      "**Truncated axis**: for bar charts, length encodes value, so the axis should start at 0. Distortion can be quantified by a **lie factor** = (size of effect shown) ÷ (size of effect in data). E.g. bars 95 vs 100 on an axis starting at 90: visually B is 2× A (a +100% difference), in the data it's +5.3% — a lie factor of about 19.",
      "**Dual axes** (`yAxisID: 'y'` and `'y2'` in Chart.js) with independently chosen ranges can manufacture or hide correlation. Fixes: a shared scale, normalising both series (e.g. index to 100 or z-scores), or separate panels.",
      "**Other scale tricks**: inverted axes, log scales applied silently, cropped time windows. Always check the axis labels and ranges against the data table.",
      "**Colour schemes**: *categorical* for unordered groups (distinct hues), *sequential* for ordered magnitudes (one hue, light→dark), *diverging* for deviations around a meaningful midpoint like 0 or a target (two hues, neutral centre) — e.g. budget variance, temperature anomaly, NPS around 0.",
      "**Luminance grayscale**: Y = 0.2126·R + 0.7152·G + 0.0722·B (Rec. 709 coefficients). Save as a **lossless** format (PNG, lossless WebP); JPEG's lossy compression changes pixel values, so an exact-match checker will fail.",
    ],
    terms: [
      { term: "Lie factor", def: "How much bigger an effect looks in the graphic than it is in the data (ideal: 1)." },
      { term: "Sequential palette", def: "Light→dark in one hue, for ordered quantities." },
      { term: "Diverging palette", def: "Two hues around a neutral midpoint, for above/below a reference." },
      { term: "Categorical palette", def: "Distinct hues for unordered groups." },
      { term: "Lossless", def: "Compression that preserves every pixel exactly (PNG, lossless WebP)." },
    ],
    quiz: [
      {
        id: "chart-q1",
        q: "“Profit change vs last year” ranges from −12% to +15% across regions. Best colour scheme?",
        options: [
          "Categorical rainbow",
          "Diverging with neutral at 0",
          "Sequential light→dark",
          "All bars the same colour, no legend",
        ],
        answer: 1,
        why: "There's a meaningful midpoint (0 = no change). Diverging shows direction and size of deviation.",
      },
      {
        id: "chart-q2",
        q: "Why export the grayscale jigsaw as PNG rather than JPEG?",
        options: [
          "PNG is smaller",
          "JPEG is lossy and alters pixel values, so an exact comparison fails",
          "JPEG can't store gray",
          "Browsers can't show JPEG",
        ],
        answer: 1,
        why: "The checker compared exact luminance values; lossy compression nudges them.",
      },
    ],
  },
  {
    id: "testing",
    title: "Testing & verifying (trust, but check)",
    kicker: "Property-based tests, graph puzzles and evidence",
    color: "green",
    visual: "testing",
    baby: [
      "A normal **unit test** is checking a recipe by tasting 3 dishes you chose. A **property-based test** is hiring a mischievous robot that cooks **hundreds of random dishes** — weird ones included — and checks a rule that must *always* hold (“the cake is never burnt”). It's brilliant at finding that one February-29th bug you'd never think to try.",
      "The deeper TDS lesson: **don't trust, verify**. Whether it's an LLM's answer, a hash, a token or your own API — check it with evidence.",
    ],
    tech: [
      "**Hypothesis** generates inputs from *strategies* (`st.dates()`, `st.integers()`, `st.text()`) and runs your `@given` test many times, then **shrinks** a failure to the simplest counterexample. Good properties: **round-trip** (`parse(format(x)) == x`), invariants (output length ≥ 0, sorted output stays sorted), comparison with a simple reference implementation.",
      "A weak property never fails (e.g. “result is a datetime”); an over-strict one fails even on correct code. You want: **fails on the buggy version, passes on the correct one**.",
      "**Graph puzzles** (Network Game): transactions form a graph of nodes and edges. With a limited query budget, prefer systematic exploration (**BFS** finds the shortest path in an unweighted graph) and record what each query told you.",
      "**Verification habits**: re-compute a number two ways, test an endpoint exactly as the grader will (same method, headers, JSON shape, from a browser if CORS matters), and keep evidence (commands, outputs) in your notes.",
    ],
    terms: [
      { term: "Property", def: "A statement that should hold for every valid input." },
      { term: "Strategy", def: "Hypothesis's recipe for generating random inputs of a type." },
      { term: "Shrinking", def: "Hypothesis simplifying a failing input to a minimal example." },
      { term: "BFS", def: "Breadth-first search: explores neighbours level by level; finds shortest paths in unweighted graphs." },
    ],
    code: {
      label: "A property that catches the leap-day bug",
      text: `from hypothesis import given, strategies as st

@given(st.dates())
def test_round_trip(d):
    parsed = parse_report_date(d.isoformat())   # "YYYY-MM-DD"
    assert parsed.date() == d                     # fails for 2024-02-29 on the buggy version`,
    },
    quiz: [
      {
        id: "test-q1",
        q: "Which property best exposes a date parser that turns Feb 29 into Feb 28?",
        options: [
          "The result is a datetime object",
          "Parsing never raises an exception",
          "The parsed year is ≥ 1",
          "Parsing `d.isoformat()` gives back the same date `d`",
        ],
        answer: 3,
        why: "Round-trip equality must hold for every date — Hypothesis will eventually try a leap day and catch the mismatch.",
      },
    ],
  },
];
