import type { GAQuestion } from "../types";

/**
 * GA questions, summarised in our own words: just what each task was about.
 * The official GA page has the real question. Each student writes their own takeaways in the notes box.
 */
export const gaQuestions: GAQuestion[] = [
  {
    id: "vs-code-version",
    title: "VS Code version",
    marks: 0.5,
    ask: ["Install VS Code and show its diagnostic status from the terminal."],
  },
  {
    id: "http-headers",
    title: "Find the code in the response headers",
    marks: 0.5,
    ask: ["Make an HTTP request that shows the response headers, and read a value from one of them."],
  },
  {
    id: "uv-http-post",
    title: "POST a request with uv",
    marks: 0.5,
    ask: ["Use uv to run a command-line HTTP tool on the fly and send JSON to an echo service."],
  },
  {
    id: "npx-prettier",
    title: "Run a command with npx",
    marks: 0.5,
    ask: ["Run a Node tool on demand with npx to format a file, then checksum the output."],
  },
  {
    id: "fix-broken-json",
    title: "Fix a broken JSON file",
    marks: 1,
    ask: ["Repair the syntax of a large, broken JSON file without changing any of its data."],
  },
  {
    id: "config-precedence",
    title: "Resolve layered config settings",
    marks: 1,
    ask: ["Build a small service that combines settings from several sources in priority order and reports the final values."],
  },
  {
    id: "rename-files",
    title: "Reorganise files with shell commands",
    marks: 1,
    ask: ["Sort and rename a batch of files with shell commands, based on what's written inside them."],
  },
  {
    id: "csv-sales",
    title: "Analyse CSV sales data from a ZIP",
    marks: 1,
    ask: ["Unzip a CSV file and total the sales for one slice of the data."],
  },
  {
    id: "github-pages",
    title: "Host a page on GitHub Pages",
    marks: 1,
    ask: ["Publish a simple web page with GitHub Pages."],
  },
  {
    id: "git-forensics",
    title: "Git forensics: find a leaked token",
    marks: 1.5,
    ask: ["Dig through a repository's history to find the commit where a secret was first added."],
  },
  {
    id: "cosine-similarity",
    title: "Cosine similarity search",
    marks: 1.5,
    ask: ["Rank documents by how similar their embedding vectors are to each query."],
  },
  {
    id: "llm-yes-no-split",
    title: "One prompt, two models, two answers",
    marks: 1,
    ask: ["Write one short prompt that two different models answer differently."],
  },
  {
    id: "termlog",
    title: "Decode it in the terminal (termlog)",
    marks: 2,
    ask: ["Record a terminal session in which you fetch and decode a challenge with shell commands, then share the signed recording."],
  },
  {
    id: "mcp-server",
    title: "Build a live MCP server",
    marks: 3,
    ask: ["Deploy a public MCP server whose single tool answers a fresh challenge on every call."],
  },
  {
    id: "ledger-agent",
    title: "The ledger agent",
    marks: 4,
    ask: ["Explore an unfamiliar API and build an endpoint that answers plain-English questions about its data."],
  },
  {
    id: "tangram",
    title: "Tangram silhouette puzzle",
    marks: 2,
    ask: ["Solve a tangram puzzle on a web board, by hand or by scripting it through the page's tools."],
  },
];
