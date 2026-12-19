import type { PracticeQuestion } from "../types";

/**
 * Week 1 practice — AI-generated for self-practice, NOT official.
 * Warm-up: easy recall of the basics. Exam-style: short scenarios (reasoning over memorising).
 * MCQ = one answer; MSQ = all correct options.
 */
export const practice: PracticeQuestion[] = [
  // ───────────────────────────── Warm-up ─────────────────────────────
  {
    id: "w01", type: "mcq", section: "warm-up", marks: 1, topic: "uv", concepts: ["uv"],
    stem: ["Your uv project needs the `requests` package. Which command adds it to the project?"],
    options: [
      { id: "A", text: "`pip download requests`" },
      { id: "B", text: "`uv add requests`" },
      { id: "C", text: "`git add requests`" },
      { id: "D", text: "`uvx requests`" },
    ],
    answer: ["B"],
    explanation: ["`uv add` installs the package **and** records it in `pyproject.toml` and `uv.lock`. `uvx` runs a tool once without adding it; `git add` is for Git."],
  },
  {
    id: "w02", type: "mcq", section: "warm-up", marks: 1, topic: "Bash", concepts: ["bash"],
    stem: ["`notes.txt` already has some lines in it. You run `echo hello >> notes.txt`. What happens?"],
    options: [
      { id: "A", text: "`notes.txt` is replaced with just “hello”" },
      { id: "B", text: "Nothing — `>>` only works on empty files" },
      { id: "C", text: "“hello” is added to the end of `notes.txt`" },
      { id: "D", text: "“hello” is printed on screen and the file is untouched" },
    ],
    answer: ["C"],
    explanation: ["`>>` **appends** to the end of a file. A single `>` would replace the whole file."],
  },
  {
    id: "w03", type: "mcq", section: "warm-up", marks: 1, topic: "Data formats", concepts: ["formats"],
    stem: ["A teammate “protects” a password by storing it Base64-encoded. What's wrong with that?"],
    options: [
      { id: "A", text: "Base64 is just an encoding — anyone can decode it back in seconds" },
      { id: "B", text: "Base64 makes the password too long to store" },
      { id: "C", text: "Base64 only works on images" },
      { id: "D", text: "Nothing — Base64 is a kind of encryption" },
    ],
    answer: ["A"],
    explanation: ["Base64 has no key and no secret: `base64 -d` reverses it. It's for carrying data inside text, not for hiding it."],
  },
  {
    id: "w04", type: "mcq", section: "warm-up", marks: 1, topic: "VS Code", concepts: ["vscode"],
    stem: ["In VS Code, what does `Ctrl+Shift+P` (`Cmd+Shift+P` on Mac) open?"],
    options: [
      { id: "A", text: "The terminal" },
      { id: "B", text: "The settings file" },
      { id: "C", text: "A new window" },
      { id: "D", text: "The Command Palette, where you can search for any action" },
    ],
    answer: ["D"],
    explanation: ["The Command Palette lets you type what you want (“format document”, “select interpreter”) instead of hunting through menus."],
  },
  {
    id: "w05", type: "mcq", section: "warm-up", marks: 1, topic: "Git", concepts: ["git-history"],
    stem: ["What is a `.gitignore` file for?"],
    options: [
      { id: "A", text: "It deletes files from your computer" },
      { id: "B", text: "It lists files and folders Git should never track, like `.env` and `.venv/`" },
      { id: "C", text: "It hides the repository from other GitHub users" },
      { id: "D", text: "It undoes the last commit" },
    ],
    answer: ["B"],
    explanation: ["Files listed in `.gitignore` are left alone by `git add`, so secrets and bulky folders don't end up in commits."],
  },
  {
    id: "w06", type: "mcq", section: "warm-up", marks: 1, topic: "SQLite", concepts: ["sqlite"],
    stem: ["What is SQLite?"],
    options: [
      { id: "A", text: "A complete database stored in a single file, with no server to run" },
      { id: "B", text: "A smaller version of Python" },
      { id: "C", text: "A website for sharing SQL questions" },
      { id: "D", text: "A tool that turns CSV into JSON" },
    ],
    answer: ["A"],
    explanation: ["SQLite keeps tables, data and indexes in one file you can copy around. You query it with SQL."],
  },

  // ─────────────────────────── Exam-style ───────────────────────────
  {
    id: "e01", type: "mcq", section: "exam", marks: 1, topic: "uv", concepts: ["uv"],
    stem: [
      "A teammate clones your repo. It has `pyproject.toml` and `uv.lock`, but no `.venv/` folder. They run `python main.py` and get `ModuleNotFoundError: No module named 'fastapi'`.",
      "What's the simplest fix?",
    ],
    options: [
      { id: "A", text: "Commit your `.venv/` folder so they get yours" },
      { id: "B", text: "Ask them to reinstall Python" },
      { id: "C", text: "Run `uv run main.py` (or `uv sync` first), which builds the environment from the lock file" },
      { id: "D", text: "Delete `uv.lock` so uv can start fresh" },
    ],
    answer: ["C"],
    explanation: [
      "Their plain `python` has no project packages. `uv run` (or `uv sync`) reads `pyproject.toml` + `uv.lock` and builds the exact same environment. Committing `.venv/` doesn't work across computers.",
    ],
    relatedGA: ["uv-http-post"],
  },
  {
    id: "e02", type: "mcq", section: "exam", marks: 1, topic: "Bash", concepts: ["bash"],
    stem: [
      "A script contains:",
      "`name=\"my notes\"` and then `mkdir $name`",
      "What does it create?",
    ],
    options: [
      { id: "A", text: "One folder called `my notes`" },
      { id: "B", text: "One folder called `$name`" },
      { id: "C", text: "Nothing — it's an error" },
      { id: "D", text: "Two folders: `my` and `notes`" },
    ],
    answer: ["D"],
    explanation: [
      "Without quotes, Bash splits the value at the space and `mkdir` gets two names. `mkdir \"$name\"` would make one folder called `my notes`.",
    ],
    relatedGA: ["rename-files"],
  },
  {
    id: "e03", type: "msq", section: "exam", marks: 2, topic: "Data formats", concepts: ["formats"],
    stem: ["Your JSON file won't load. Which of these snippets are **not** valid JSON? (Select all that apply.)"],
    options: [
      { id: "A", text: "`{\"a\": 1, \"b\": 2,}`" },
      { id: "B", text: "`{\"a\": [1, 2, 3]}`" },
      { id: "C", text: "`{'a': 1}`" },
      { id: "D", text: "`{\"a\": true, \"b\": null}`" },
      { id: "E", text: "`{\"a\": 1 // the count}`" },
    ],
    answer: ["A", "C", "E"],
    explanation: [
      "A has a comma after the last item, C uses single quotes, and E has a comment — JSON allows none of those. B and D are fine: lists, `true` and `null` are all valid JSON.",
    ],
    relatedGA: ["fix-broken-json"],
  },
  {
    id: "e04", type: "mcq", section: "exam", marks: 1, topic: "Git", concepts: ["git-history"],
    stem: [
      "You realise you pushed a `.env` file with a real API key to a public GitHub repo an hour ago.",
      "What should you do **first**?",
    ],
    options: [
      { id: "A", text: "Revoke the key and create a new one" },
      { id: "B", text: "Delete `.env` and push a new commit" },
      { id: "C", text: "Make the repo private and carry on" },
      { id: "D", text: "Add `.env` to `.gitignore`" },
    ],
    answer: ["A"],
    explanation: [
      "Once it was public, assume someone copied it. Deleting or hiding it now doesn't un-leak it, and the old commit still holds it. Replace the key first; then add `.env` to `.gitignore` and clean the history.",
    ],
    relatedGA: ["git-forensics"],
  },
  {
    id: "e05", type: "mcq", section: "exam", marks: 1, topic: "GitHub Pages", concepts: ["pages"],
    stem: [
      "Your portfolio is at `https://asha.github.io/portfolio/`. Its `index.html` has `<link rel=\"stylesheet\" href=\"/style.css\">`, and `style.css` sits right next to it. The page shows up with no styling.",
      "Why?",
    ],
    options: [
      { id: "A", text: "GitHub Pages doesn't support CSS" },
      { id: "B", text: "`/style.css` points to `asha.github.io/style.css`, which doesn't exist — use `./style.css`" },
      { id: "C", text: "The CSS file must be called `index.css`" },
      { id: "D", text: "Pages needs a few days before CSS starts working" },
    ],
    answer: ["B"],
    explanation: [
      "A link starting with `/` goes to the root of the domain, skipping `/portfolio/`. `./style.css` means “next to this page”.",
    ],
    relatedGA: ["github-pages"],
  },
  {
    id: "e06", type: "mcq", section: "exam", marks: 1, topic: "HTTP clients", concepts: ["curl"],
    stem: [
      "Your Python script does `r = requests.get(url)` and then `data = r.json()`. Today the server is down and returns a `500` error page, and your script crashes with a confusing JSON error.",
      "What would make the real problem obvious?",
    ],
    options: [
      { id: "A", text: "Use `curl` inside Python instead" },
      { id: "B", text: "Wrap `r.json()` so errors are ignored" },
      { id: "C", text: "Call `r.raise_for_status()` right after the request (and set a timeout)" },
      { id: "D", text: "Change `get` to `post`" },
    ],
    answer: ["C"],
    explanation: [
      "`requests` doesn't fail on a 4xx/5xx by itself. `raise_for_status()` stops right there with “500 Server Error”, which tells you exactly what went wrong.",
    ],
    relatedGA: ["http-headers"],
  },
  {
    id: "e07", type: "mcq", section: "exam", marks: 1, topic: "SQLite", concepts: ["sqlite"],
    stem: [
      "A login page builds its query like this: `f\"SELECT * FROM users WHERE name = '{name}'\"`. Someone types `' OR '1'='1` as their name.",
      "What happens?",
    ],
    options: [
      { id: "A", text: "SQLite rejects names containing quotes" },
      { id: "B", text: "It searches for a user literally named `' OR '1'='1`" },
      { id: "C", text: "The database file gets corrupted" },
      { id: "D", text: "The query returns every user, because the input changed the query's logic" },
    ],
    answer: ["D"],
    explanation: [
      "The input becomes part of the SQL: `WHERE name = '' OR '1'='1'`, which is always true. Using `?` placeholders keeps input as plain data.",
    ],
  },
  {
    id: "e08", type: "msq", section: "exam", marks: 2, topic: "Bash", concepts: ["bash"],
    stem: ["About the command `cat access.log | grep 404 | wc -l` — which statements are true? (Select all that apply.)"],
    options: [
      { id: "A", text: "`grep 404` keeps only the lines that contain `404`" },
      { id: "B", text: "`wc -l` counts the lines it receives" },
      { id: "C", text: "The result is saved into a new file" },
      { id: "D", text: "`grep 404 access.log | wc -l` gives the same number" },
      { id: "E", text: "It removes the 404 lines from `access.log`" },
    ],
    answer: ["A", "B", "D"],
    explanation: [
      "Each `|` hands output to the next command, and the final count is printed on screen — nothing is saved or changed. `grep` can read the file itself, so the `cat` is optional.",
    ],
    relatedGA: ["rename-files"],
  },
  {
    id: "e09", type: "msq", section: "exam", marks: 2, topic: "uv · Git", concepts: ["uv", "git-history"],
    stem: ["For a uv project with an API key in `.env`, which of these belong in the Git repo? (Select all that apply.)"],
    options: [
      { id: "A", text: "`.venv/`" },
      { id: "B", text: "`pyproject.toml`" },
      { id: "C", text: "`.env`" },
      { id: "D", text: "`uv.lock`" },
      { id: "E", text: "`main.py`" },
    ],
    answer: ["B", "D", "E"],
    explanation: [
      "Commit the code (`main.py`), the shopping list (`pyproject.toml`) and the receipt (`uv.lock`). Leave out `.venv/` (rebuildable) and `.env` (secrets) — put both in `.gitignore`.",
    ],
  },
  {
    id: "e10", type: "mcq", section: "exam", marks: 1, topic: "Data formats", concepts: ["formats"],
    stem: [
      "You save employee IDs like `00123` and `04567` as plain numbers in a JSON file. Later the IDs no longer match the HR system.",
      "What went wrong?",
    ],
    options: [
      { id: "A", text: "Numbers can't keep leading zeros — IDs like these should be stored as text, e.g. `\"00123\"`" },
      { id: "B", text: "JSON can't store more than 1,000 numbers" },
      { id: "C", text: "The file wasn't saved as UTF-8" },
      { id: "D", text: "IDs must be stored in CSV, never JSON" },
    ],
    answer: ["A"],
    explanation: [
      "`00123` as a number is just 123 (and JSON doesn't even allow a leading zero). Anything that's a label rather than an amount — IDs, PIN codes, phone numbers — belongs in quotes.",
    ],
    relatedGA: ["fix-broken-json"],
  },
];
