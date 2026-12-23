import type { GALens } from "../types";
import { L } from "../lens";

/** Claude's guesses at what each GA1 question could be teaching. Not the course team's stated aims. */
export const lenses: Record<string, GALens> = {
  "vs-code-version": L(
    "Your editor has a command line too, and it can report its own health.",
    "Running `code --status` to see versions and extensions.",
    "When something breaks, version and environment details are the first thing anyone asks for.",
    "A bug report that includes the exact editor version gets fixed far faster.",
  ),
  "http-headers": L(
    "Responses carry useful information in headers, not only in the body.",
    "Reading a value from a custom header with `curl -i`.",
    "Headers control caching, security and rate limits on every website.",
    "An engineer checks a `Cache-Control` header to see why users get stale pages.",
  ),
  "uv-http-post": L(
    "You can run a tool once without permanently installing it.",
    "`uvx httpie` to POST some JSON without a setup step.",
    "Throwaway, isolated tools keep machines clean and setups reproducible.",
    "A teammate can run the exact same command on their laptop with no install guide.",
  ),
  "npx-prettier": L(
    "Formatting tools give everyone the same output, so a checksum can prove it.",
    "`npx prettier` on a file, then hashing the result.",
    "Auto-formatting ends style arguments in code review.",
    "A team's CI fails any pull request that isn't formatted, so reviews focus on logic.",
  ),
  "fix-broken-json": L(
    "Fix the syntax without touching the data.",
    "Adding missing commas and quotes while every value stays the same.",
    "Messy exports are common, and repairing them safely is a valuable skill.",
    "A vendor sends a slightly broken JSON feed that must be loaded today without data loss.",
  ),
  "config-precedence": L(
    "When settings come from several places, a clear order decides who wins.",
    "An environment variable overriding a config file, which overrides the defaults.",
    "Predictable config prevents 'works on my machine' surprises.",
    "Production uses a different database purely through an environment variable.",
  ),
  "rename-files": L(
    "Shell tools can sort and rename files based on what's inside them.",
    "Reading each file's first line and moving it into a matching folder.",
    "Automating file chores saves hours and avoids manual slips.",
    "Sorting thousands of scanned forms by the form type printed inside them.",
  ),
  "csv-sales": L(
    "Most data questions are 'filter this slice, then add it up'.",
    "Summing sales for one product in one region from a zipped CSV.",
    "Quick, correct slicing of data answers everyday business questions.",
    "A manager asks 'how much did we sell in the south last month?' before a meeting.",
  ),
  "github-pages": L(
    "Publishing a web page can be free and take minutes.",
    "Turning on GitHub Pages for a repo with an `index.html`.",
    "Static hosting is ideal for docs, portfolios and small dashboards.",
    "A project's documentation site that updates every time the repo changes.",
  ),
  "git-forensics": L(
    "Git remembers everything, including mistakes you thought you deleted.",
    "Using `git log -S` to find the commit where a token first appeared.",
    "Leaked secrets in history are a real security risk and must be rotated, not just removed.",
    "A company rotates an API key after finding it in an old public commit.",
  ),
  "cosine-similarity": L(
    "Text can be turned into numbers, and closeness in numbers means closeness in meaning.",
    "Ranking documents by how similar their vectors are to a query's vector.",
    "Semantic search finds relevant results even when the words differ.",
    "A help centre finds the 'reset password' article when a user types 'can't log in'.",
  ),
  "llm-yes-no-split": L(
    "Different models can genuinely answer the same prompt differently.",
    "A prompt that one model answers 'yes' and another answers 'no'.",
    "Switching models is not free: behaviour can change, so you test before switching.",
    "A team moves to a cheaper model and re-runs its test prompts first.",
  ),
  "termlog": L(
    "Recording a terminal session is proof of how you did something, not only the result.",
    "A signed recording showing the fetch and decode commands.",
    "Reproducible steps help others verify, review and learn from your work.",
    "An incident write-up that includes the exact commands run during the fix.",
  ),
  "mcp-server": L(
    "A tool can be exposed in a standard way so any AI client can call it.",
    "A public MCP server whose one tool answers a fresh challenge each time.",
    "Standard tool interfaces let one integration work across many AI apps.",
    "A company exposes its inventory lookup once, and several assistants can use it.",
  ),
  "ledger-agent": L(
    "Exploring an unknown API first is part of building on top of it.",
    "Reading the API's responses, then answering plain-English questions about the data.",
    "Natural-language access to data is useful, but answers must match the real numbers.",
    "A finance assistant answers 'what did we spend on travel?' straight from the ledger API.",
  ),
  "tangram": L(
    "A problem can be solved by hand or by scripting the page's own tools.",
    "Using the browser console to place pieces precisely.",
    "Automating repetitive UI work is a practical skill (and needs care).",
    "A tester scripts a web form instead of filling it in by hand 200 times.",
  ),
};
