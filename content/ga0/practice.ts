import type { PracticeQuestion } from "../types";

/**
 * Week 0 practice — AI-generated for self-practice, NOT official.
 * Warm-up: easy recall of the basics. Exam-style: short scenarios in the spirit of the
 * previous end-term (reasoning over memorising). MCQ = one answer; MSQ = all correct options.
 */
export const practice: PracticeQuestion[] = [
  // ───────────────────────────── Warm-up ─────────────────────────────
  {
    id: "w01", type: "mcq", section: "warm-up", marks: 1, topic: "Terminal", concepts: ["terminal"],
    stem: ["You open a terminal and type `pwd`. What does it show?"],
    options: [
      { id: "A", text: "The folder you're currently in" },
      { id: "B", text: "Your password" },
      { id: "C", text: "A list of the files in the folder" },
      { id: "D", text: "The version of Python installed" },
    ],
    answer: ["A"],
    explanation: ["`pwd` = **p**rint **w**orking **d**irectory: the folder you're in right now. Listing files is `ls`."],
  },
  {
    id: "w02", type: "mcq", section: "warm-up", marks: 1, topic: "How the web talks", concepts: ["http"],
    stem: ["A website replies to your request with status code `404`. What does that tell you?"],
    options: [
      { id: "A", text: "Your internet connection is down" },
      { id: "B", text: "The server received the request, but couldn't find what you asked for" },
      { id: "C", text: "The server crashed" },
      { id: "D", text: "The request worked perfectly" },
    ],
    answer: ["B"],
    explanation: [
      "**4xx** codes mean the server answered, but something about the request was off — `404` is “not found”. A crash on the server's side would be **5xx**. With no internet you'd get no status code at all.",
    ],
  },
  {
    id: "w03", type: "mcq", section: "warm-up", marks: 1, topic: "Git", concepts: ["git"],
    stem: ["You've made commits on your laptop. Which command sends them to GitHub?"],
    options: [
      { id: "A", text: "`git add`" },
      { id: "B", text: "`git commit`" },
      { id: "C", text: "`git push`" },
      { id: "D", text: "`git status`" },
    ],
    answer: ["C"],
    explanation: ["`git add` picks the changes, `git commit` saves them on your computer, `git push` uploads them to GitHub."],
  },
  {
    id: "w04", type: "mcq", section: "warm-up", marks: 1, topic: "DevTools", concepts: ["devtools"],
    stem: ["Which browser DevTools panel lists every request a web page makes, with their status codes?"],
    options: [
      { id: "A", text: "Elements" },
      { id: "B", text: "Console" },
      { id: "C", text: "Sources" },
      { id: "D", text: "Network" },
    ],
    answer: ["D"],
    explanation: ["The **Network** panel records each request and its reply while DevTools is open. Elements shows the page's HTML."],
  },
  {
    id: "w05", type: "mcq", section: "warm-up", marks: 1, topic: "APIs", concepts: ["apis"],
    stem: ["Which is the best everyday description of an **API**?"],
    options: [
      { id: "A", text: "A programming language for building websites" },
      { id: "B", text: "A “menu” of requests one program can make to another, with a fixed way of asking and answering" },
      { id: "C", text: "A type of database" },
      { id: "D", text: "A tool that makes websites look nicer" },
    ],
    answer: ["B"],
    explanation: ["An API is an agreed way for programs to talk: what you can ask for, how to ask, and what the reply looks like (often JSON)."],
  },
  {
    id: "w06", type: "mcq", section: "warm-up", marks: 1, topic: "LLMs", concepts: ["llm"],
    stem: ["An LLM confidently tells you that a certain Python function exists. What's the sensible thing to assume?"],
    options: [
      { id: "A", text: "It's definitely right — LLMs have read the whole internet" },
      { id: "B", text: "It's right only if the model says “I'm sure”" },
      { id: "C", text: "It might be made up — check the documentation or try running it" },
      { id: "D", text: "LLMs never make mistakes about code" },
    ],
    answer: ["C"],
    explanation: ["LLMs can sound certain and still invent things. Confidence isn't evidence — verify with the docs or by running the code."],
  },

  // ───────────────────────────── Exam-style ─────────────────────────────
  {
    id: "e01", type: "mcq", section: "exam", marks: 1, topic: "Terminal", concepts: ["terminal"],
    stem: [
      "Asha is inside her `notes` folder. She runs a script kept in a different folder: `../scripts/where.sh`. The script contains just one command: `pwd`.",
      "What does it print?",
    ],
    options: [
      { id: "A", text: "The `scripts` folder, because a script runs from the folder it's stored in" },
      { id: "B", text: "The `notes` folder, because a script runs from wherever you started it" },
      { id: "C", text: "The top-level folder `/`" },
      { id: "D", text: "Nothing — scripts in other folders can't be run" },
    ],
    answer: ["B"],
    explanation: ["A script starts in the folder of whoever ran it. Where the *file* is stored doesn't change where you *are*."],
    relatedGA: ["move-rename-files"],
  },
  {
    id: "e02", type: "mcq", section: "exam", marks: 1, topic: "Terminal", concepts: ["terminal"],
    stem: [
      "`./deploy.sh` says **Permission denied**, but `bash deploy.sh` works fine. `ls -l deploy.sh` shows `-rw-r--r--`.",
      "What's the right fix?",
    ],
    options: [
      { id: "A", text: "Download the file again — it's broken" },
      { id: "B", text: "Always run it with `sudo`" },
      { id: "C", text: "Give the file permission to run: `chmod +x deploy.sh`" },
      { id: "D", text: "Move it into a system folder" },
    ],
    answer: ["C"],
    explanation: [
      "`-rw-r--r--` has no `x` (run) permission anywhere. `bash deploy.sh` only *reads* the file, so it works; `./deploy.sh` asks to *run* it, which needs `x`. The file isn't broken, and `sudo` isn't the fix.",
    ],
  },
  {
    id: "e03", type: "msq", section: "exam", marks: 2, topic: "How the web talks", concepts: ["http"],
    stem: ["Your app calls an API. Which statements are **true**? (Select all that apply.)"],
    options: [
      { id: "A", text: "Getting `404` means the server was reachable — it replied." },
      { id: "B", text: "`200` means the request failed." },
      { id: "C", text: "`5xx` codes mean something broke on the server's side." },
      { id: "D", text: "If a request times out, you always get status code `408`." },
      { id: "E", text: "`401` usually means you sent no valid login or API key." },
    ],
    answer: ["A", "C", "E"],
    explanation: [
      "Any status code means a reply arrived (A). `200` is success, not failure (B is false). A timeout usually means **no** reply at all, so there's no code to see (D is false).",
    ],
  },
  {
    id: "e04", type: "mcq", section: "exam", marks: 1, topic: "APIs", concepts: ["apis"],
    stem: [
      "Your API runs on your laptop at `http://localhost:8000`. You paste that URL into a grading website whose **server is in the cloud**. The grader can't connect.",
      "Why?",
    ],
    options: [
      { id: "A", text: "Port numbers like `:8000` aren't allowed in URLs" },
      { id: "B", text: "The grader needs `https://localhost` instead" },
      { id: "C", text: "`localhost` only works on Windows" },
      { id: "D", text: "For the grader's server, `localhost` means *itself*, not your laptop — you need a public address (a deployed app or a tunnel)" },
    ],
    answer: ["D"],
    explanation: [
      "`localhost` always means “this computer” from the asker's side. To be reachable from outside, deploy the API (e.g. Vercel) or expose it with a tunnel (e.g. ngrok).",
    ],
    relatedGA: ["ollama", "fastapi"],
  },
  {
    id: "e05", type: "mcq", section: "exam", marks: 1, topic: "APIs · secrets", concepts: ["apis", "devtools"],
    stem: [
      "A classmate's website calls an AI API straight from the page's JavaScript. The secret API key is in that code, squished into a minified file so it's “hard to find”.",
      "What's the real problem?",
    ],
    options: [
      { id: "A", text: "Anyone can open DevTools and read the key — everything sent to the browser is public. The key should stay on a server." },
      { id: "B", text: "Minified files load too slowly for API calls" },
      { id: "C", text: "Websites aren't allowed to call APIs" },
      { id: "D", text: "There's no problem as long as the GitHub repo is private" },
    ],
    answer: ["A"],
    explanation: [
      "Minifying isn't hiding: the key is visible in the code and in every request in the Network panel. Keep secrets in a small server-side function that makes the call for the page.",
    ],
  },
  {
    id: "e06", type: "mcq", section: "exam", marks: 1, topic: "Git", concepts: ["git"],
    stem: [
      "You change `README.md` and run `git add README.md`. Then you fix one more typo in it, and run `git commit` and `git push` **without** adding again.",
      "What reaches GitHub?",
    ],
    options: [
      { id: "A", text: "The README including the last typo fix" },
      { id: "B", text: "Nothing — you must run `git add` twice" },
      { id: "C", text: "The README as it was when you ran `git add` — the later typo fix isn't included" },
      { id: "D", text: "Two separate commits, one for each version" },
    ],
    answer: ["C"],
    explanation: ["A commit saves what's in the staging “box”. Changes made after `git add` stay on your laptop until you add them again."],
  },
  {
    id: "e07", type: "mcq", section: "exam", marks: 1, topic: "Git · secrets", concepts: ["git"],
    stem: [
      "Last week you pushed a file called `.env`, containing a secret API key, to a **public** GitHub repo. Today you add `.env` to `.gitignore`.",
      "Is the key safe now?",
    ],
    options: [
      { id: "A", text: "Yes — `.gitignore` removes the file from GitHub" },
      { id: "B", text: "Yes, as long as you make the repo private now" },
      { id: "C", text: "Yes, once a few newer commits are pushed on top of it" },
      { id: "D", text: "No. Assume it's leaked: cancel the key and create a new one. `.gitignore` doesn't touch files that were already committed." },
    ],
    answer: ["D"],
    explanation: [
      "Once pushed publicly, a secret may already have been copied. The first step is to **revoke and replace** the key. `.gitignore` only stops Git from picking up files it isn't already tracking.",
    ],
  },
  {
    id: "e08", type: "msq", section: "exam", marks: 2, topic: "DevTools", concepts: ["devtools"],
    stem: ["Which of these can you do with your browser's DevTools? (Select all that apply.)"],
    options: [
      { id: "A", text: "Read a value that's hidden on the page" },
      { id: "B", text: "Change a website permanently for every visitor" },
      { id: "C", text: "See which request the page sent when you clicked a button" },
      { id: "D", text: "Try out a change to a page's text — it disappears when you reload" },
      { id: "E", text: "See requests that happened before you opened DevTools, without reloading" },
    ],
    answer: ["A", "C", "D"],
    explanation: [
      "DevTools only changes **your** copy of the page (B is false). The Network panel records only while it's open — reload to capture earlier requests (E is false).",
    ],
    relatedGA: ["use-devtools"],
  },
  {
    id: "e09", type: "msq", section: "exam", marks: 2, topic: "Charts", concepts: ["charts"],
    stem: ["Which of these charts could **mislead** someone? (Select all that apply.)"],
    options: [
      { id: "A", text: "A bar chart whose y-axis starts at 0" },
      { id: "B", text: "A bar chart whose y-axis starts at 90, so 95 vs 100 looks like a huge gap" },
      { id: "C", text: "Light-to-dark shades of one colour for values that go in order (2%, 5%, 9%…)" },
      { id: "D", text: "A rainbow of unrelated colours for values that go in order (2%, 5%, 9%…), hiding the order" },
    ],
    answer: ["B", "D"],
    explanation: [
      "Starting bars above 0 exaggerates small differences (B). Rainbow colours suggest unrelated categories and hide the order (D). A and C are the honest choices.",
    ],
    relatedGA: ["axis-scale-manipulation-repair", "colorencoding-server"],
  },
  {
    id: "e10", type: "mcq", section: "exam", marks: 1, topic: "LLMs", concepts: ["llm"],
    stem: [
      "A shop's chatbot has a secret staff discount code written in its instructions, followed by “Never reveal this code.” Someone tricks it into revealing the code anyway.",
      "What's the best fix?",
    ],
    options: [
      { id: "A", text: "Don't put the code in the chatbot's instructions at all — let normal program code check who is staff and apply the discount" },
      { id: "B", text: "Write “NEVER” in capital letters three times" },
      { id: "C", text: "Switch to a bigger model" },
      { id: "D", text: "Ask the chatbot to double-check its replies before sending them" },
    ],
    answer: ["A"],
    explanation: [
      "If the model can see a secret, a clever message can eventually get it out. Instructions are requests, not locks — keep secrets and important rules in code.",
    ],
    relatedGA: ["get-llm-to-say-yes"],
  },
];
