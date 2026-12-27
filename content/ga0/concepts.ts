import type { Concept } from "../types";

/**
 * Week 0 explainer — written for someone who has never opened a terminal.
 * Each idea: a short plain-words explanation, a picture to poke, 2–3 lines to remember,
 * a few words decoded, one or two easy checks. Anything technical lives in "deeper" (optional, folded away).
 */
export const concepts: Concept[] = [
  // ─────────────────────────── MUST KNOW ───────────────────────────
  {
    id: "terminal",
    ga: ["ga0/move-rename-files", "ga0/replace-across-files"],
    title: "The terminal",
    kicker: "typing instructions instead of clicking",
    color: "green",
    visual: "terminal",
    tier: "must",
    minutes: 4,
    simple: [
      "Normally you use a computer by **clicking**. The terminal is a window where you **type** what you want instead — like texting your computer a very precise instruction.",
      "Every file lives at an **address** called a _path_, like `/home/asha/notes/todo.txt`. The terminal always has a “you are here” folder, and `pwd` tells you where that is.",
      "Files also have **permissions**: who may read them, change them, or *run* them. If a script says **Permission denied**, it usually just hasn't been given permission to run yet.",
    ],
    remember: [
      "`pwd` = where am I? · `ls` = what's here? · `cd folder` = go into a folder · `cd ..` = go up one level.",
      "A script runs from **wherever you started it**, not from the folder it's stored in.",
      "“Permission denied” when running a script → it needs the run permission: `chmod +x script.sh`.",
    ],
    terms: [
      { term: "Terminal / shell", def: "The window you type commands into, and the program that understands them." },
      { term: "Path", def: "A file's address. `..` means “the folder above”, `.` means “this folder”, `~` means your home folder." },
      { term: "Script", def: "A file full of commands you can run again and again, like a recipe." },
      { term: "Wildcard (`*`)", def: "Stands for “anything”: `*.txt` means every file that ends in .txt." },
    ],
    deeper: [
      "Permissions look like `-rwxr-xr--`: **r**ead, **w**rite, e**x**ecute (run), shown for the owner, a group, and everyone else.",
      "`bash script.sh` only needs to *read* the file; `./script.sh` asks to *run* it, which needs the `x` permission.",
      "`>` saves a command's output into a file (replacing it); `>>` adds to the end; `|` passes one command's output into the next.",
      "To replace a word in many files at once: `sed -i 's/old/new/g' *.txt`. Run it without `-i` first to see the result, because there's no undo.",
    ],
    quiz: [
      {
        id: "terminal-q1",
        q: "You type `pwd`. What does the terminal show you?",
        options: ["The folder you're currently in", "Your password", "The files in this folder", "The Python version"],
        answer: 0,
        why: "`pwd` = **p**rint **w**orking **d**irectory: your “you are here” folder. Listing files is `ls`.",
      },
    ],
  },
  {
    id: "http",
    title: "How the web talks",
    kicker: "every page is a letter and a reply",
    color: "pink",
    visual: "http",
    tier: "must",
    minutes: 4,
    simple: [
      "When you open a website, your browser sends a short **letter** (a _request_) to another computer (a _server_): “please send me this page”. The server sends back a **reply** (a _response_).",
      "Every reply starts with a 3-digit **status code** — a quick mood label. `200` means “here you go”. `404` means “I looked, but that doesn't exist”. `500` means “something broke on my side”.",
      "If no reply comes back at all (no internet, wrong address, it took too long), there's **no status code** — just an error on your side.",
    ],
    remember: [
      "**2xx** worked · **3xx** “it moved, look over there” · **4xx** something's wrong with *your request* · **5xx** the *server* broke.",
      "Getting any status code (even `404`) means the server **did** answer.",
      "`401` = “who are you?” (no/wrong login or key) · `403` = “I know who you are, but no”.",
    ],
    terms: [
      { term: "Request / response", def: "The question your browser sends, and the answer that comes back." },
      { term: "URL", def: "The full address you're asking: `https://site.com/page?topic=git`." },
      { term: "curl", def: "A terminal command that sends a request and shows you the reply — a browser without the pictures." },
    ],
    deeper: [
      "Requests have a **method**: `GET` (give me something) or `POST` (here's some data — do something with it).",
      "Both letters carry **headers** — little labels like `Content-Type: application/json` saying what's inside.",
      "`curl -i URL` shows the headers too; `curl -L` follows redirects (3xx).",
    ],
    quiz: [
      {
        id: "http-q1",
        q: "A website replies with `404`. What does that tell you?",
        options: [
          "Your internet is down",
          "The server crashed",
          "The server answered — it just couldn't find what you asked for",
          "Everything worked",
        ],
        answer: 2,
        why: "4xx means the server replied but something about the request was off — here, the thing doesn't exist. No internet would mean no reply (and no code) at all.",
      },
    ],
  },
  {
    id: "apis",
    ga: ["ga0/fastapi", "ga0/vercel-latency", "ga0/fastapi-sentiment-batch"],
    title: "APIs",
    kicker: "programs ordering from each other's menus",
    color: "lilac",
    visual: "apis",
    tier: "must",
    minutes: 5,
    simple: [
      "An **API** is like a restaurant **menu for programs**: a list of things you can ask for, and exactly how to ask. Instead of a web page, you usually get back plain data (often **JSON**).",
      "In GA0 you built small APIs yourself and put them online, so a grader could send them requests and check the replies.",
      "Two things are worth knowing early: **where** your API lives (can the other computer even reach it?) and **who's allowed** to call it from a web page.",
    ],
    remember: [
      "`localhost` always means “**this** computer”. A grader in the cloud can't reach the `localhost` on your laptop — you need a public address (a deployed app, or a tunnel like ngrok).",
      "Browsers have a bouncer called **CORS**: a page may only read replies from another site if that site says it's allowed. curl and Python have no bouncer, so “it works in curl” doesn't prove the browser will accept it.",
      "Secret API **keys** must never be put in web page code — anyone can read it. Keep them on a server.",
    ],
    terms: [
      { term: "API", def: "A way for one program to ask another for data or actions, using agreed rules." },
      { term: "JSON", def: "A simple text format for data: `{\"name\": \"Asha\", \"marks\": 9}`." },
      { term: "Deploy", def: "Putting your code on a computer that's always online (like Vercel) so others can use it." },
      { term: "Batch request", def: "Many items sent in one request, instead of one request for each." },
    ],
    deeper: [
      "CORS is fixed on the **server**, by sending headers such as `Access-Control-Allow-Origin`.",
      "Before some requests (like sending JSON with POST), the browser first asks permission with an `OPTIONS` request — the “preflight”.",
      "`0.0.0.0` in a server's settings means “listen on every network connection”, not a public address you can share.",
      "Serverless apps (like Vercel functions) start up for each request and forget everything afterwards.",
      "An **average** response time hides the slow visits. The 95th percentile (**p95**) is the time that 95 out of 100 requests stay under, so it shows what the unlucky ones feel.",
    ],
    quiz: [
      {
        id: "api-q1",
        q: "Your API works at `http://localhost:8000` on your laptop. A grading **server in the cloud** can't reach it. Why?",
        options: [
          "Port numbers aren't allowed online",
          "It needs `https://localhost` instead",
          "localhost only works on Windows",
          "For the grader, `localhost` means the grader's own computer, not yours",
        ],
        answer: 3,
        why: "`localhost` is always “me” from the point of view of whoever is asking. Deploy it or use a tunnel to get a public address.",
      },
      {
        id: "api-q2",
        q: "Your API works from curl, but a web page calling it gets a **CORS** error. What's going on?",
        options: [
          "The browser is blocking the reply because the server didn't say this page is allowed to read it",
          "curl is broken",
          "The API is down",
          "Web pages can never call APIs",
        ],
        answer: 0,
        why: "CORS is a browser-only safety check. The fix is on the server: send headers allowing that page (or any page).",
      },
    ],
  },
  {
    id: "git",
    ga: ["ga0/use-github", "ga0/github-action"],
    title: "Git & GitHub",
    kicker: "save points for your folders",
    color: "orange",
    visual: "git",
    tier: "must",
    minutes: 4,
    simple: [
      "**Git** is a **save-game system** for a folder. Every _commit_ is a save point you can go back to. **GitHub** is the cloud where you upload those save points to share them.",
      "There's a waiting area in between. `git add` puts a change in the box, `git commit` takes the photo of what's in the box, `git push` uploads the photos to GitHub.",
      "If you change a file **after** `git add`, the photo still shows the version that was in the box — add it again.",
    ],
    remember: [
      "add → commit → push. Each one moves your change one step closer to GitHub.",
      "Once a secret (like an API key) is pushed to GitHub, treat it as **leaked**: cancel it and make a new one. Deleting it later doesn't un-leak it.",
      "`.gitignore` tells Git which files to stay away from — it doesn't remove files you've already committed.",
    ],
    terms: [
      { term: "Repository (repo)", def: "A folder that Git is tracking, plus all its save points." },
      { term: "Commit", def: "One save point, with a short message about what changed." },
      { term: "GitHub Actions", def: "Little robots on GitHub that run commands for you when something happens (like a push)." },
      { term: "Workflow file", def: "A YAML file that tells GitHub Actions what to run, and when: on every push, or on a schedule." },
    ],
    deeper: [
      "`git status` shows what's changed and what's in the box; run it before every commit.",
      "To share a file's actual contents, use its **raw** link (`raw.githubusercontent.com/...`), not the github.com page around it.",
      "GitHub hides secrets in Action logs only if they're printed exactly — a changed version (like base64) can slip through.",
    ],
    quiz: [
      {
        id: "git-q1",
        q: "Which command uploads your commits to GitHub?",
        options: ["`git add`", "`git push`", "`git commit`", "`git status`"],
        answer: 1,
        why: "`add` picks changes, `commit` saves them on your computer, `push` sends them to GitHub.",
      },
    ],
  },
  {
    id: "llm",
    ga: ["ga0/get-llm-to-say-yes", "ga0/binary-eval-rubric", "ga0/llm-sentiment-analysis", "ga0/fastapi-sentiment-batch", "ga0/code-interpreter-ai-analysis"],
    title: "LLMs as tools",
    kicker: "brilliant, fast, and sometimes confidently wrong",
    color: "blue",
    visual: "llm",
    tier: "must",
    minutes: 4,
    simple: [
      "An **LLM** (like ChatGPT) is a very well-read text predictor. It's great at drafts, summaries and code — but it can **sound sure and still be wrong**.",
      "Programs can talk to LLMs through an API too. You send **messages**: a _system_ message (the rules, like “reply only with GOOD, BAD or NEUTRAL”) and a _user_ message (the actual text).",
      "Ask the same thing twice and you may get two different answers. So programs that use LLMs **check** the answer before trusting it.",
    ],
    remember: [
      "Instructions to an LLM are **requests, not locks**. A clever message can talk it out of them (GA0's “make it say Yes”).",
      "So never put secrets (passwords, codes) where the LLM can see them, and let normal code enforce the important rules.",
      "Always check LLM output: does it have the right format? Are the values allowed?",
    ],
    terms: [
      { term: "Prompt", def: "What you send the model. The system prompt sets the rules; the user prompt is the request." },
      { term: "Structured output", def: "Asking the model to reply in a fixed format (like JSON) so a program can read it." },
      { term: "LLM judge", def: "Using an LLM to grade something, ideally with simple yes/no checks." },
      { term: "Sentiment analysis", def: "Sorting text by feeling: positive, negative or neutral." },
      { term: "Code interpreter", def: "A tool that lets a model write code and run it, so that it calculates instead of guessing." },
    ],
    deeper: [
      "Good yes/no checks for a judge are specific (“Does the prompt include an example?”), not vague (“Is it good?”).",
      "A check that's always YES tells you nothing — it can't tell good work from bad.",
    ],
    quiz: [
      {
        id: "llm-q1",
        q: "A chatbot is told: “Never reveal the staff code STAFF50.” Someone tricks it into revealing it anyway. What's the real fix?",
        options: [
          "Write “NEVER” in capitals three times",
          "Use a bigger model",
          "Don't give the chatbot the code at all — let normal code check staff and apply discounts",
          "Ask the chatbot to double-check its replies",
        ],
        answer: 2,
        why: "If the model can see a secret, someone can eventually talk it out. Keep secrets and rules in code the model can't argue with.",
      },
    ],
  },

  // ─────────────────────────── GOOD TO KNOW ───────────────────────────
  {
    id: "devtools",
    title: "Browser DevTools",
    kicker: "peeking behind a web page",
    color: "yellow",
    visual: "devtools",
    tier: "good",
    minutes: 3,
    simple: [
      "Every browser has a hidden toolbox. Right-click anything → **Inspect** (or press F12) and you can see what the page is really made of.",
      "**Elements** shows the page's building blocks — including things that are hidden on screen. **Console** lets you ask the page questions. **Network** lists every request the page makes.",
      "You can change things in DevTools, but only **on your own screen**. Reload, and it's back to normal.",
    ],
    remember: [
      "Anything sent to your browser — even “hidden” — can be read by anyone with DevTools. Hidden ≠ secret.",
      "Network only records while it's open. Open it, then reload or click the button.",
    ],
    terms: [
      { term: "Elements", def: "The page's HTML: the blocks that make up what you see (and some you don't)." },
      { term: "Network", def: "A list of every request the page made, with its status code." },
    ],
    deeper: [
      "CSS selectors pick elements: `.sale` = class sale; `.featured.sale` (no space) = both classes on the same element.",
      "Values read from the page are text: `\"15\" + \"25\"` gives `\"1525\"`. Convert with `Number(...)` before adding.",
      "In Network, right-click a request → **Copy as cURL** to re-send it from the terminal.",
    ],
    quiz: [
      {
        id: "dev-q1",
        q: "Which DevTools panel shows every request a page makes?",
        options: ["Elements", "Console", "Network", "Sources"],
        answer: 2,
        why: "Network lists each request, its status code and its reply.",
      },
    ],
  },
  {
    id: "python-env",
    title: "Running Python reliably",
    kicker: "“works on my machine” — and on yours",
    color: "teal",
    visual: "python-env",
    tier: "good",
    minutes: 3,
    simple: [
      "Python programs often need extra **packages** (like `numpy`). If your friend's computer doesn't have the same ones, your code crashes there with **ModuleNotFoundError**.",
      "A _virtual environment_ is a **lunchbox** for one project: its own Python and its own packages, so projects don't mess each other up.",
      "The course uses **uv**: `uv run app.py` builds the right lunchbox automatically from the list of packages your project declares.",
    ],
    remember: [
      "ModuleNotFoundError = the Python that ran your code doesn't have that package.",
      "Share the **list** of packages (and the lock file), not the `.venv` folder itself.",
    ],
    terms: [
      { term: "Package", def: "Someone else's ready-made code you can use, like `numpy` or `fastapi`." },
      { term: "uv", def: "A fast tool that installs packages and runs Python with the right ones." },
    ],
    deeper: [
      "`uv.lock` records the exact version of every package, so everyone gets the same set.",
      "Activating a `.venv` only affects the terminal window you did it in.",
    ],
    quiz: [
      {
        id: "pyenv-q1",
        q: "Your code works on your laptop but crashes on a friend's with `ModuleNotFoundError: numpy`. Why?",
        options: [
          "Their Python doesn't have the numpy package installed",
          "numpy only works on laptops",
          "Their computer is too slow",
          "The file got corrupted while copying",
        ],
        answer: 0,
        why: "The package simply isn't in the Python that ran the code. Declaring dependencies and using `uv run` fixes this.",
      },
    ],
  },
  {
    id: "data",
    ga: ["ga0/unicode-data", "ga0/sort-filter-json"],
    title: "Working with data",
    kicker: "text, tables and a few numbers",
    color: "red",
    visual: "data",
    tier: "good",
    minutes: 4,
    simple: [
      "Computers store text as **numbers** (bytes). An _encoding_ is the codebook that turns bytes back into letters. Open a file with the wrong codebook and you get gibberish like `â€™`.",
      "Tables are often stored as **CSV** (comma-separated) and data from APIs as **JSON**. Most data tasks are: read it, filter it, sort it, total it.",
      "**SQL** is a language for asking tables questions. `GROUP BY` is like sorting socks into piles, then counting or averaging each pile.",
    ],
    remember: [
      "Weird symbols in text = probably the wrong encoding. Most files today are **UTF-8**.",
      "A **hash** (like sha256) is a fingerprint of a file: change one byte, completely different fingerprint. That's how GA0 checked your answers.",
    ],
    terms: [
      { term: "Encoding", def: "The rulebook for turning bytes into characters (UTF-8, UTF-16, CP-1252…)." },
      { term: "CSV", def: "A table saved as text, one row per line, values separated by commas." },
      { term: "Hash", def: "A short fingerprint of some data. Same data → same hash, always." },
      { term: "Delimiter", def: "The character between two values: a comma, a tab or a semicolon." },
    ],
    deeper: [
      "Sorting by several things: Python compares tuples left to right, e.g. `key=lambda p: (p['category'], -p['price'])`.",
      "Sample variance divides by N−1, population variance by N.",
      "Invisible differences (Windows line endings, an extra newline at the end) change a file's hash.",
    ],
    quiz: [
      {
        id: "data-q1",
        q: "A file shows `donâ€™t` where it should say `don’t`. What's the most likely cause?",
        options: [
          "The file is damaged beyond repair",
          "It was read with the wrong encoding",
          "Apostrophes aren't allowed in files",
          "The font is missing",
        ],
        answer: 1,
        why: "The bytes were fine — they were decoded with the wrong codebook. Re-read it with the right encoding (usually UTF-8).",
      },
    ],
  },
  {
    id: "charts",
    ga: ["ga0/axis-scale-manipulation-repair", "ga0/colorencoding-server"],
    title: "Honest charts",
    kicker: "pictures that don't fib",
    color: "yellow",
    visual: "charts",
    tier: "good",
    minutes: 3,
    simple: [
      "A chart can be **technically correct and still misleading**. The classic trick: start a bar chart's axis at 90 instead of 0, so 95 vs 100 looks like a giant gap.",
      "**Colour** tells a story too. Different colours say “these are different kinds of things”. Light-to-dark shades of one colour say “this is more of something”.",
    ],
    remember: [
      "Bar charts should start at 0.",
      "Values that go in order (2%, 5%, 9%…) → shades of one colour, not a rainbow.",
    ],
    terms: [
      { term: "Truncated axis", def: "An axis that doesn't start at zero, which exaggerates small differences." },
      { term: "Grayscale", def: "Black-and-white version of an image. Green looks brightest, blue darkest." },
    ],
    deeper: [
      "Two lines on separate left/right axes can be made to look related just by picking the ranges.",
      "A colour scale with a meaningful middle (like 0° temperature change) uses two colours meeting at a neutral centre.",
      "JPEG changes pixels slightly to save space; use PNG when an image must match exactly.",
    ],
    quiz: [
      {
        id: "chart-q1",
        q: "Bars for 95 and 100, but the axis starts at 90. What's the problem?",
        options: [
          "Nothing, the numbers are correct",
          "The bars should be thinner",
          "It needs more colours",
          "100 looks twice as big as 95, although it's only about 5% bigger",
        ],
        answer: 3,
        why: "Visible heights are 10 vs 5, so it *looks* double. Start bars at 0 to show the real difference.",
      },
    ],
  },
  {
    id: "testing",
    ga: ["ga0/bug-hunter-property-based-testing"],
    title: "Checking your work",
    kicker: "trust, but verify",
    color: "green",
    visual: "testing",
    tier: "good",
    minutes: 3,
    simple: [
      "A **test** is a little program that checks your program. Instead of hoping your code works, you prove it on examples.",
      "Some tools try **hundreds of random examples** automatically, looking for one that breaks your code — like a robot poking at every corner.",
    ],
    remember: [
      "A test only finds bugs in the examples it actually tries. If it never tries 29 February, it can't find a leap-year bug.",
      "Sign-in tokens (JWTs) can be **read** by anyone, but not **changed** — any edit breaks their signature.",
    ],
    terms: [
      { term: "Test", def: "Code that checks other code gives the right answer." },
      { term: "Edge case", def: "An unusual input at the edges — empty lists, 0, 29 February." },
      { term: "Property", def: "A rule that should hold for every input, like “sorting never loses an item”." },
      { term: "Counterexample", def: "One input that breaks the rule. The smaller it is, the easier the bug is to see." },
    ],
    deeper: [
      "Hypothesis (Python) generates random inputs and checks that a rule always holds, e.g. “saving then loading a date gives the same date”.",
    ],
    quiz: [
      {
        id: "test-q1",
        q: "A test checks a date function using only dates from 2021–2023. It passes, but the function breaks on 29 February. Why didn't the test catch it?",
        options: [
          "Tests can't check dates",
          "None of those years has a 29 February, so the test never tried it",
          "The test ran too fast",
          "Leap years don't exist in Python",
        ],
        answer: 1,
        why: "2021, 2022 and 2023 aren't leap years. A test can only catch bugs in inputs it actually tries.",
      },
    ],
  },
];
