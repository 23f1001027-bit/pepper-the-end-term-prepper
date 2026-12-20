import type { GAQuestion } from "../types";

/**
 * GA questions, summarised in our own words: just what each task was about.
 * The official GA page has the real question. Each student writes their own takeaways in the notes box.
 */
export const gaQuestions: GAQuestion[] = [
  { id: "diamond-mean", title: "Unlock a locked checker, then answer", marks: 1, ask: ["Work out an average from a well-known dataset, but first get past a check that locks itself on page load, using the browser's debugger."] },
  { id: "cf-worker", title: "Deploy an API on Cloudflare Workers", marks: 1, ask: ["Publish a tiny serverless function that reads query parameters, returns JSON and sets its own response headers."] },
  { id: "cf-pages", title: "Publish a page on Cloudflare Pages", marks: 1, ask: ["Put a static folder online over HTTPS, with a machine-readable value hidden in a meta tag, and check it from the terminal."] },
  { id: "hf-spaces", title: "Two Hugging Face Spaces", marks: 1, ask: ["Host one static site and one small Python web app (with an API) on Hugging Face Spaces, managed from the command line."] },
  { id: "telegram-bot", title: "Create a Telegram bot", marks: 1, ask: ["Register a bot through Telegram's official bot-making bot, following its naming rules, and share its public link."] },
  { id: "juice-shop-flags", title: "Capture three Juice Shop flags", marks: 1, ask: ["Run the deliberately vulnerable practice shop on your own machine with your personal key, solve three challenges, and submit the flags it shows."] },
  { id: "fix-idor", title: "Fix a leaky notes API", marks: 1, ask: ["Take an API that leaks data between users, add proper ownership checks, fail closed on odd input, block fetches to internal addresses, and deploy it for an outside check."] },
  { id: "jwt-triage", title: "Triage a batch of tokens", marks: 1, ask: ["Given an API's token policy, decide for each of several tokens whether it should be accepted, and if not, exactly why."] },
  { id: "cvss-score", title: "Score a bug with CVSS 3.1", marks: 1, ask: ["Turn a plain-language bug description into the eight CVSS metrics, the vector string, the score and the rating."] },
  { id: "git-secret", title: "Triage a secret in git history", marks: 1, ask: ["Read a short history of commits and work out where a real credential leaked and what should happen next, even though a later commit seems to have removed it."] },
  { id: "mcp-fingerprint", title: "Spot the changed MCP tool", marks: 1, ask: ["Compute fingerprints of an MCP server's tool descriptions after an update, compare them with the approved ones, and flag the tool that quietly changed."] },
];
