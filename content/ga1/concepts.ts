import type { Concept } from "../types";

/**
 * Week 1 explainer — the everyday tools. Written for someone who is new to all of them.
 * Each idea: a short plain-words explanation, a picture to poke, 2–3 lines to remember,
 * a few words decoded, one easy check. Anything technical lives in "deeper" (optional, folded away).
 */
export const concepts: Concept[] = [
  // ─────────────────────────── MUST KNOW ───────────────────────────
  {
    id: "vscode",
    ga: ["ga1/vs-code-version"],
    title: "VS Code, your workbench",
    kicker: "one window for files, code and the terminal",
    color: "blue",
    visual: "vscode",
    tier: "must",
    minutes: 4,
    simple: [
      "**VS Code** is a free code editor. Think of it as a workbench: your files on the left, the file you're editing in the middle, and a terminal at the bottom — all in one window.",
      "Always open a **folder** (your project), not a single file. Then VS Code knows which files belong together, and the terminal starts in the right place.",
      "When you don't know where a button is, press `Ctrl+Shift+P` (`Cmd+Shift+P` on a Mac) and **type what you want**. That's the Command Palette — the search box for everything.",
    ],
    remember: [
      "Open the project **folder**, not a file.",
      "`Ctrl+Shift+P` = Command Palette (find any action) · `Ctrl+P` = jump to a file · **Ctrl + backtick** (the key left of 1) = open the terminal.",
      "Import errors in VS Code but not in the terminal? VS Code is using a different Python. Pick the right one in the bottom bar.",
    ],
    terms: [
      { term: "Extension", def: "An add-on that teaches VS Code new tricks, like Python support. Install only ones you trust." },
      { term: "Status bar", def: "The thin bar at the bottom. It shows which Python and which Git branch VS Code is using." },
      { term: "Workspace settings", def: "Settings saved inside the project (`.vscode/settings.json`), so everyone on it gets them." },
    ],
    deeper: [
      "**User** settings apply to every project on your computer; **workspace** settings live in `.vscode/settings.json` and win inside that project.",
      "The debugger lets you pause the program on a line (a _breakpoint_) and look at every variable, instead of adding `print()` everywhere.",
      "If VS Code gets slow, start it with `code --disable-extensions` to see whether an extension is the cause.",
    ],
    quiz: [
      {
        id: "vscode-q1",
        q: "You can't find a menu option in VS Code. What's the quickest way to get to it?",
        options: [
          "Reinstall VS Code",
          "Open the Command Palette (`Ctrl+Shift+P`) and type what you want",
          "Search for it in the terminal",
          "Right-click the file and hope",
        ],
        answer: 1,
        why: "The Command Palette searches every action VS Code has. Type a few words, like “format” or “select interpreter”.",
      },
    ],
  },
  {
    id: "uv",
    ga: ["ga1/uv-http-post", "ga1/npx-prettier"],
    title: "Python projects with uv",
    kicker: "a shopping list, a receipt, and a lunchbox",
    color: "teal",
    visual: "uv-files",
    tier: "must",
    minutes: 4,
    simple: [
      "Last week: a project's Python packages live in its own **lunchbox** (`.venv`). This week: how **uv** keeps that lunchbox the same on every computer.",
      "`pyproject.toml` is the **shopping list**: “this project needs `fastapi` and `requests`”. `uv.lock` is the **receipt**: the exact versions that were actually installed.",
      "With those two files, anyone can run `uv sync` (or just `uv run`) and get the **same** lunchbox. So you share the list and receipt — never the lunchbox itself.",
    ],
    remember: [
      "Commit `pyproject.toml` and `uv.lock`. Don't commit `.venv/` (anyone can rebuild it).",
      "`uv add requests` adds a package to the project · `uv run app.py` runs it with the right packages.",
      "`uvx tool` runs a tool **once** without adding it to your project.",
    ],
    terms: [
      { term: "pyproject.toml", def: "The project's settings and its list of needed packages." },
      { term: "uv.lock", def: "The exact version of every package, so everyone gets the identical set." },
      { term: "uvx", def: "Run a tool (like a formatter) once, in a throwaway environment." },
      { term: "npx", def: "The same trick for JavaScript tools: `npx prettier` runs one without installing it for good." },
    ],
    deeper: [
      "Older projects use `requirements.txt`; uv handles those too with `uv pip install -r requirements.txt`.",
      "A single script can list its own packages at the top in a `# /// script` block, and `uv run script.py` installs them on the fly.",
      "`uv tool install ruff` installs a tool once so it's available in every folder.",
    ],
    quiz: [
      {
        id: "uv-q1",
        q: "Which of these should you **not** commit to Git?",
        options: ["`pyproject.toml`", "`uv.lock`", "`.venv/`", "`main.py`"],
        answer: 2,
        why: "`.venv/` is big and specific to your computer, and anyone can rebuild it from `pyproject.toml` + `uv.lock`. Add it to `.gitignore`.",
      },
    ],
  },
  {
    id: "bash",
    ga: ["ga1/rename-files", "ga1/csv-sales"],
    title: "Bash scripts and pipes",
    kicker: "small commands, snapped together",
    color: "green",
    visual: "bash-pipe",
    tier: "must",
    minutes: 5,
    simple: [
      "A **pipe** `|` takes what one command prints and hands it to the next, like a factory line. `cat names.txt | sort | uniq -c` reads, sorts, then counts duplicates.",
      "A **Bash script** is just those commands saved in a file so you can run them again. Put `#!/usr/bin/env bash` on the first line and make it runnable with `chmod +x`.",
      "One habit saves hours: put **quotes** around variables, like `\"$name\"`. Without them, a value with a space (`my folder`) gets split into two words.",
    ],
    remember: [
      "`|` passes output to the next command · `>` saves output to a file (replacing it) · `>>` adds to the end of a file.",
      "Quote your variables: `mkdir \"$name\"`, not `mkdir $name`.",
      "Start scripts with `set -euo pipefail` so they **stop** at the first error instead of carrying on.",
    ],
    terms: [
      { term: "Pipe", def: "The `|` symbol: “send this command's output into the next command”." },
      { term: "grep", def: "Keeps only the lines that contain some text." },
      { term: "Shebang", def: "The first line, `#!/usr/bin/env bash`, saying which program should run the script." },
      { term: "awk", def: "A small tool that reads a file line by line. Handy for adding up one column." },
    ],
    deeper: [
      "`2>&1` sends error messages to the same place as normal output, so `cmd > log.txt 2>&1` captures both.",
      "`sort` order depends on your language settings; `LC_ALL=C sort` gives the same plain byte order on every machine. That's why GA1 asked for it.",
      "`jq` is like `grep` for JSON: `jq '.name' file.json` pulls out one field.",
    ],
    quiz: [
      {
        id: "bash-q1",
        q: "What does the `|` in `cat log.txt | grep ERROR` do?",
        options: [
          "Sends the output of `cat` into `grep` as its input",
          "Runs both commands at the same time, separately",
          "Saves the result into a file called ERROR",
          "Means “or”: run grep only if cat fails",
        ],
        answer: 0,
        why: "A pipe connects two commands: everything `cat` prints becomes `grep`'s input, and grep keeps the lines with ERROR.",
      },
    ],
  },
  {
    id: "formats",
    ga: ["ga1/fix-broken-json"],
    title: "Data formats",
    kicker: "JSON, YAML, CSV — same data, different clothes",
    color: "orange",
    visual: "formats",
    tier: "must",
    minutes: 4,
    simple: [
      "Data gets written down in a few standard **formats**. **JSON** is what APIs speak. **CSV** is a table. **YAML** and **TOML** are for settings files people edit by hand.",
      "JSON is **strict**: double quotes only, no comma after the last item, no comments. One tiny slip and the whole file won't load — which is exactly what GA1's broken-JSON question was about.",
      "**Base64** turns any data into plain letters and numbers so it can travel inside text. It is **not** a lock: anyone can turn it back in a second.",
    ],
    remember: [
      "JSON: double quotes, no trailing comma, no comments. A validator tells you the line of the first error.",
      "Base64 is a **disguise**, not encryption. Never use it to hide a password.",
      "Store things like PIN codes as **text** (`\"600113\"`), or the leading zeros can get lost.",
    ],
    terms: [
      { term: "JSON", def: "Text format for data: `{\"name\": \"Asha\", \"age\": 20}`. Used by almost every API." },
      { term: "YAML", def: "A settings format that uses indentation instead of brackets. Common in GitHub Actions." },
      { term: "Encoding", def: "The rulebook for turning bytes into characters. Use UTF-8." },
    ],
    deeper: [
      "YAML can surprise you: an unquoted `no` or `on` may be read as true/false. Quote anything that should stay text.",
      "Python's `python -m json.tool file.json` checks a JSON file and shows the first error's position.",
      "`pyproject.toml` (TOML) is the standard settings file for Python projects.",
    ],
    quiz: [
      {
        id: "formats-q1",
        q: "Which of these is valid JSON?",
        options: [
          "`{'name': 'Asha'}`",
          "`{name: \"Asha\"}`",
          "`{\"name\": \"Asha\",}`",
          "`{\"name\": \"Asha\"}`",
        ],
        answer: 3,
        why: "JSON needs double quotes around keys and text, and no comma after the last item. Only the last one follows all the rules.",
      },
    ],
  },
  {
    id: "git-history",
    ga: ["ga1/git-forensics"],
    title: "Git remembers everything",
    kicker: "deleting a file doesn't erase the past",
    color: "pink",
    visual: "git-history",
    tier: "must",
    minutes: 4,
    simple: [
      "Each commit is a **snapshot**, and Git keeps every one. So if you commit a password and delete it in the next commit, the password is **still in the history** — anyone can look back and find it.",
      "The real fix is to **change the password** (rotate it) straight away. Cleaning the history comes second.",
      "To stop it happening, list secret files like `.env` in `.gitignore` — Git then ignores them completely.",
    ],
    remember: [
      "Committed a secret? **Rotate it first.** Deleting the file in a new commit doesn't remove it from history.",
      "`.gitignore` keeps files like `.env` and `.venv/` out of Git.",
      "`git fetch` downloads changes without touching your files; `git pull` downloads **and** merges them in.",
    ],
    terms: [
      { term: "Branch", def: "A separate line of work. Make changes there, then merge them back into main." },
      { term: ".gitignore", def: "A list of files and folders Git should never track." },
      { term: "git log -S", def: "Searches the history for the commit where some text appeared or disappeared." },
      { term: "git blame", def: "Shows who last changed each line, and in which commit." },
    ],
    deeper: [
      "`git revert` undoes a commit by adding a new “opposite” commit — safe on shared branches. `git reset --hard` throws work away; use it carefully.",
      "`git stash` puts unfinished changes aside so you can switch branches, and `git stash pop` brings them back.",
      "Rebasing rewrites history; only do it on your own branches that nobody else has pulled.",
    ],
    quiz: [
      {
        id: "git-history-q1",
        q: "You pushed a commit containing an API key, then deleted the key in a new commit. Is it safe now?",
        options: [
          "Yes — the latest version no longer has it",
          "No — it's still in the history. Revoke the key and make a new one.",
          "Yes, as long as nobody visited the repo in between",
          "No, but `git pull` will remove it",
        ],
        answer: 1,
        why: "Every old snapshot is still there, and `git log -p` or `git log -S` will show the key. Assume it's leaked and replace it.",
      },
    ],
  },

  // ─────────────────────────── GOOD TO KNOW ───────────────────────────
  {
    id: "curl",
    ga: ["ga1/http-headers", "ga1/uv-http-post", "ga2/termlog-httpbin"],
    title: "Talking to APIs from the terminal",
    kicker: "curl, and its Python cousins",
    color: "lilac",
    visual: "curl",
    tier: "good",
    minutes: 3,
    simple: [
      "`curl` sends a web request from the terminal and prints the reply. It's the quickest way to check “does this API work?” before writing any code.",
      "A few switches change the request: `-i` also shows the reply's **headers**, `-X POST` changes the method, `-H` adds a header, `-d` attaches data.",
      "In Python, `requests` and `httpx` do the same job. Always set a **timeout**, and call `raise_for_status()` so a `404` or `500` doesn't slip by quietly.",
    ],
    remember: [
      "`curl -i URL` shows the headers too — GA1 hid a code in one.",
      "Get it working in `curl` first, then write the Python.",
    ],
    terms: [
      { term: "Header", def: "A label on a request or reply, like `Content-Type: application/json`." },
      { term: "httpbin.org", def: "A practice server that echoes back whatever you send it." },
    ],
    deeper: [
      "`-L` follows redirects, `-v` shows everything that happened, and `-s` hides the progress bar.",
      "POST creates or does something; PUT replaces a thing completely; PATCH changes only some fields.",
    ],
    quiz: [
      {
        id: "curl-q1",
        q: "Which curl option shows the response headers as well as the body?",
        options: ["`-d`", "`-X`", "`-i`", "`-o`"],
        answer: 2,
        why: "`-i` includes the headers in the output. `-d` sends data, `-X` sets the method, `-o` saves to a file.",
      },
    ],
  },
  {
    id: "sqlite",
    title: "SQLite: a database in one file",
    kicker: "tables you can ask questions",
    color: "yellow",
    visual: "sqlite",
    tier: "good",
    minutes: 3,
    simple: [
      "**SQLite** is a whole database saved as a single file. No server to set up — great for small projects, testing and data analysis.",
      "You ask it questions in **SQL**: `SELECT name FROM students WHERE city = 'Chennai'`.",
      "When a question includes something a user typed, **never** glue it into the SQL text yourself. Use a placeholder (`?`) and pass the value separately, or a sneaky input can rewrite your query.",
    ],
    remember: [
      "Use `?` placeholders for user input: `cur.execute(\"SELECT * FROM users WHERE name = ?\", (name,))`.",
      "SQLite for small and local; a server database like PostgreSQL when many users write at once.",
    ],
    terms: [
      { term: "SQL injection", def: "When typed input gets treated as part of the query, letting someone change what it does." },
      { term: "JOIN", def: "Combine rows from two tables that share a value, like a student id." },
    ],
    deeper: [
      "An **index** makes lookups on a column fast, like a book's index.",
      "`sqlite-utils` can load a CSV or JSON file into a table with one command.",
    ],
    quiz: [
      {
        id: "sqlite-q1",
        q: "Why use a `?` placeholder instead of putting the user's input straight into the SQL text?",
        options: [
          "So the input is treated only as a value and can't change the query",
          "Because SQLite doesn't understand quotes",
          "It makes the database file smaller",
          "It's only a style preference",
        ],
        answer: 0,
        why: "With `?`, the database knows the input is data, never instructions. That blocks SQL injection.",
      },
    ],
  },
  {
    id: "pages",
    ga: ["ga1/github-pages"],
    title: "GitHub Pages",
    kicker: "free hosting for plain web pages",
    color: "red",
    visual: "pages",
    tier: "good",
    minutes: 3,
    simple: [
      "**GitHub Pages** turns files in a GitHub repo into a public website. Push HTML, CSS and pictures, and they're online at `username.github.io/repo/`.",
      "It only serves **static** files — it can't run Python, a database, or keep secrets. For an API you need a real server (like Vercel or Render).",
      "Because the site lives under `/repo/`, a link to `/style.css` points to the wrong place. Use `./style.css` instead.",
    ],
    remember: [
      "Pages = static files only. No Python, no database, no secrets.",
      "Project sites live at `username.github.io/repo/` — use relative links like `./style.css`.",
    ],
    terms: [
      { term: "Static site", def: "Plain files sent as they are, with no code running on the server." },
      { term: ".nojekyll", def: "An empty file that tells Pages not to process your files (it otherwise skips folders starting with `_`)." },
    ],
    deeper: [
      "A repo named exactly `username.github.io` becomes your user site at the root address.",
      "Pages can deploy straight from a branch, or from a GitHub Actions workflow when a build step is needed.",
      "Your change doesn't show up? You may be looking at a saved copy. Add something like `?v=2` to the address to ask for a fresh one.",
    ],
    quiz: [
      {
        id: "pages-q1",
        q: "Which of these can GitHub Pages host?",
        options: [
          "A FastAPI app",
          "A site that reads from a database",
          "A page that keeps an API key secret",
          "A portfolio made of HTML, CSS and images",
        ],
        answer: 3,
        why: "Pages just hands out files. Anything needing code on a server — APIs, databases, secrets — needs a different host.",
      },
    ],
  },
  {
    id: "proxy",
    title: "Watching and changing requests",
    kicker: "Requestly, proxies, and the hosts file",
    color: "blue",
    visual: "proxy",
    tier: "good",
    minutes: 3,
    simple: [
      "Sometimes you want to **see** (or tweak) every request your browser sends. Tools like **Requestly** and **Burp Suite** sit in the middle and do exactly that.",
      "A **proxy** is a middleman: your browser sends requests to it, and it passes them on. That's how these tools watch traffic.",
      "The **hosts file** is a tiny address book on your computer. Add `127.0.0.1 app.test.local` and that name points to your own machine.",
    ],
    remember: [
      "Proxy = a middleman for requests. Turn it **off** when you're done, or your browser stops working.",
      "Use a separate browser profile for these tools — don't capture your banking or email.",
    ],
    terms: [
      { term: "DNS", def: "The internet's phone book: turns a name like `example.com` into a computer's address." },
      { term: "Hosts file", def: "Your computer's own small DNS list, checked before asking the internet." },
    ],
    deeper: [
      "To watch HTTPS traffic, the proxy needs your browser to trust its certificate — that's why Burp asks you to install one.",
      "Requestly works inside the browser with rules (redirect, change headers, mock a reply); Burp sits outside and can catch everything.",
    ],
    quiz: [
      {
        id: "proxy-q1",
        q: "You set your browser to use a proxy for debugging, then closed the proxy tool. Now no website loads. Why?",
        options: [
          "Your internet plan ran out",
          "The browser is still sending everything to a middleman that isn't running",
          "Websites block people who used Burp",
          "The hosts file got deleted",
        ],
        answer: 1,
        why: "The browser still sends every request to the proxy address. Turn the proxy setting off and pages load again.",
      },
    ],
  },
  {
    id: "latex",
    title: "LaTeX for neat documents",
    kicker: "typesetting with plain text",
    color: "green",
    visual: "latex",
    tier: "good",
    minutes: 2,
    simple: [
      "**LaTeX** turns a plain text file into a beautifully typeset PDF. It shines for maths: `$E = mc^2$` comes out like a textbook.",
      "Some characters have special jobs in LaTeX — `%` starts a comment, `_` makes a subscript, `&` lines up tables. To print them as normal text, put a backslash in front: `\\%`, `\\_`, `\\&`.",
    ],
    remember: [
      "Special characters need a backslash: `\\%`, `\\_`, `\\&`, `\\#`, `\\$`.",
      "For simple notes, Markdown is enough. Use LaTeX for maths-heavy or formal PDFs.",
    ],
    terms: [
      { term: "Math mode", def: "Text between `$…$` is typeset as maths." },
      { term: "Pandoc", def: "A converter that can turn Markdown into a PDF (via LaTeX)." },
    ],
    deeper: [
      "Citations and cross-references need the file compiled more than once; `latexmk -pdf main.tex` does that for you.",
    ],
    quiz: [
      {
        id: "latex-q1",
        q: "You write `Scored 95% in the test` in LaTeX, and everything after `95` disappears. Why?",
        options: [
          "LaTeX can't print numbers",
          "The line is too long",
          "`%` starts a comment, so the rest of the line is ignored — write `95\\%`",
          "You need to compile twice",
        ],
        answer: 2,
        why: "In LaTeX, `%` means “comment from here to the end of the line”. Escape it as `\\%` to print a percent sign.",
      },
    ],
  },
];
