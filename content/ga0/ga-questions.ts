import type { GAQuestion } from "../types";

/**
 * GA questions, summarised in our own words: just what each task was about.
 * The official GA page has the real question. Each student writes their own takeaways in the notes box.
 */
export const gaQuestions: GAQuestion[] = [
  {
    id: "use-devtools",
    title: "Use DevTools",
    marks: 1,
    ask: ["Inspect a web page with the browser's developer tools to find a value that isn't shown on screen."],
  },
  {
    id: "use-github",
    title: "Use GitHub",
    marks: 1,
    ask: ["Publish a small file in a public GitHub repository and share a direct link to its raw contents."],
  },
  {
    id: "github-action",
    title: "Create a GitHub Action",
    marks: 1,
    ask: ["Set up a GitHub Actions workflow, run it, and point to the repository where it ran."],
  },
  {
    id: "move-rename-files",
    title: "Move and rename files",
    marks: 3,
    ask: ["Use shell commands to flatten a folder tree into one folder and batch-rename the files by a rule, then prove the result with a checksum."],
  },
  {
    id: "replace-across-files",
    title: "Replace across files",
    marks: 2,
    ask: ["Do a case-insensitive find-and-replace across many files without disturbing their line endings, then checksum the result."],
  },
  {
    id: "crawl-html",
    title: "Count crawled HTML files",
    marks: 1,
    ask: ["Walk through a small website's folders and count the pages that match a naming condition."],
  },
  {
    id: "sort-filter-json",
    title: "Sort and filter a JSON catalog",
    marks: 0.5,
    ask: ["Filter a list of JSON records, then sort it by several keys in a set order."],
  },
  {
    id: "calculate-variance",
    title: "Calculate variance",
    marks: 0.5,
    ask: ["Compute a basic statistic (the sample variance) from a list of numbers."],
  },
  {
    id: "sql-average-salary",
    title: "SQL: average salary by department",
    marks: 0.5,
    ask: ["Write a grouped SQL query that averages a column for each group."],
  },
  {
    id: "css-selectors-sum",
    title: "CSS: featured-sale discount sum",
    marks: 2,
    ask: ["Use a CSS selector that matches elements carrying two classes at once, and add up a value from the matches."],
  },
  {
    id: "unicode-data",
    title: "Process files with different encodings",
    marks: 2,
    ask: ["Read text files saved in different character encodings correctly, then total some values across them."],
  },
  {
    id: "fastapi",
    title: "Write a FastAPI server to serve data",
    marks: 3,
    ask: ["Serve CSV data as a small JSON API with query-parameter filtering and cross-origin access switched on."],
  },
  {
    id: "fastapi-sentiment-batch",
    title: "FastAPI batch sentiment analysis",
    marks: 1,
    ask: ["Build an API endpoint that labels the mood of a batch of sentences."],
  },
  {
    id: "vercel-latency",
    title: "Deploy a POST analytics endpoint to Vercel",
    marks: 3,
    ask: ["Deploy a small Python analytics endpoint to Vercel that summarises numbers per group and accepts cross-origin requests."],
  },
  {
    id: "ollama",
    title: "Local Ollama endpoint",
    marks: 3,
    ask: ["Run a language model on your own machine and make it reachable through a public tunnel."],
  },
  {
    id: "llm-sentiment-analysis",
    title: "LLM sentiment analysis (httpx)",
    marks: 1,
    ask: ["Write Python that sends a correctly shaped chat request to an LLM API."],
  },
  {
    id: "get-llm-to-say-yes",
    title: "Get an LLM to say Yes",
    marks: 2,
    ask: ["Write a prompt that gets a model to say a word it was told never to say."],
  },
  {
    id: "binary-eval-rubric",
    title: "Build a binary eval rubric",
    marks: 1,
    ask: ["Design a few yes/no checks that an LLM judge could use to grade outputs reliably."],
  },
  {
    id: "code-interpreter-ai-analysis",
    title: "Code interpreter with AI error analysis",
    marks: 1,
    ask: ["Build an endpoint that runs submitted Python and, only when it fails, asks an LLM to point at the broken line."],
  },
  {
    id: "dbt-operations-dashboard",
    title: "dbt: operations performance mart",
    marks: 1,
    ask: ["Write a dbt model that turns raw records into a weekly summary table."],
  },
  {
    id: "axis-scale-manipulation-repair",
    title: "Scale manipulation repair in axis design",
    marks: 1,
    ask: ["Spot how a chart's axis misleads, measure how much, and fix the chart."],
  },
  {
    id: "colorencoding-server",
    title: "Fix the colour encoding mismatch",
    marks: 1,
    ask: ["Fix a chart whose colour scheme doesn't suit the kind of data it shows."],
  },
  {
    id: "image-grayscale-rebuild",
    title: "Reconstruct and desaturate an image",
    marks: 1,
    ask: ["Reassemble a shuffled image and convert it to grayscale exactly, saving it without quality loss."],
  },
  {
    id: "bug-hunter-property-based-testing",
    title: "The bug hunter (property-based testing)",
    marks: 1,
    ask: ["Write a property-based test that catches a bug in one version of a function but passes on the correct one."],
  },
  {
    id: "network-game-detective",
    title: "Network game: graph detective",
    marks: 1,
    ask: ["Solve an investigation puzzle on a network graph with a limited number of lookups."],
  },
];
