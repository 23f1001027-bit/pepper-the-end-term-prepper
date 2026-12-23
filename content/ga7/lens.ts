import type { GALens } from "../types";
import { L } from "../lens";

/** Claude's guesses at what each GA7 question could be teaching. Not the course team's stated aims. */
export const lenses: Record<string, GALens> = {
  "diamond-mean": L(
    "Anything that runs in your browser can be inspected and changed, so client-side checks aren't real security.",
    "Pausing in the debugger to get past a lock that only exists in the page's JavaScript.",
    "Security checks must live on the server; the browser belongs to the user.",
    "A shop that only checks discount codes in JavaScript gets free orders from anyone with DevTools open.",
  ),
  "cf-worker": L(
    "Serverless platforms put a small API online worldwide in minutes, with you controlling headers like CORS.",
    "A function that reads `?name=` and returns JSON from a public URL.",
    "Small edge functions are a cheap way to ship APIs without running servers.",
    "A startup serves its pricing API from the edge so it's fast in every country.",
  ),
  "cf-pages": L(
    "Static hosting is quick, and a meta tag can carry machine-readable proof that you control a site.",
    "Adding a verification meta tag and checking it's live with curl.",
    "Proving domain ownership is how sites connect to search consoles and other services.",
    "A marketing team verifies its site with a search console using a meta tag.",
  ),
  "hf-spaces": L(
    "A few lines of Python can become a shareable web demo and an API.",
    "A Gradio app that wraps one function, plus a static page, both online for free.",
    "Quick demos help teams show ML work to people who won't run code.",
    "A data scientist shares a model demo link with the product team instead of a notebook.",
  ),
  "telegram-bot": L(
    "Bots are just accounts run by code, created through an official registration flow with rules.",
    "Getting a bot token from Telegram's bot-maker and choosing a valid username.",
    "Chat bots are a common front door for alerts, support and automation.",
    "An ops team gets deployment alerts from a Telegram bot in its group chat.",
  ),
  "juice-shop-flags": L(
    "Learning to break things safely, on your own machine, is how you learn to defend them.",
    "Finding a hidden page and an injection bug in a practice shop, then mapping each to its OWASP category.",
    "Security teams train on deliberately vulnerable apps before touching real systems.",
    "A company runs internal capture-the-flag days so developers recognise bugs in their own code.",
  ),
  "fix-idor": L(
    "Most serious bugs are a missing check; testing with two users reveals what one user never will.",
    "Adding `owner == caller` to every note lookup, and returning 404 otherwise.",
    "Access-control bugs leak customer data while everything 'works', so they need deliberate tests.",
    "A fintech app adds a second-user test to CI after a researcher reads other users' statements.",
  ),
  "jwt-triage": L(
    "A token has to pass several separate checks; each failure has a distinct reason.",
    "Telling an expired token apart from a forged one, and a wrong audience from a wrong issuer.",
    "Precise token checks are what stop one service's tokens being replayed against another.",
    "An API rejects tokens issued for its mobile app when they're sent to its admin service.",
  ),
  "cvss-score": L(
    "Turning a description into structured facts makes severity arguable, not emotional.",
    "Mapping 'remote, no login, reads all data' to AV:N, PR:N, C:H, and getting the score.",
    "Teams prioritise fixes and bounty payouts using shared severity scores.",
    "A security team fixes the 9.1 Critical before the 4.3 Medium, and can explain why.",
  ),
  "git-secret": L(
    "Removing a secret in a later commit doesn't remove it from history.",
    "Spotting the commit where the real key appeared, even though the newest file looks clean.",
    "Leaked credentials must be rotated, because history and forks keep the old value.",
    "A company rotates a signing key after an audit finds it in a three-year-old commit.",
  ),
  "mcp-fingerprint": L(
    "Tool descriptions can change silently after approval, so you compare exact fingerprints.",
    "Hashing each tool's sorted JSON and spotting the one whose hash no longer matches.",
    "Pinning approved versions stops a trusted tool turning into a malicious one overnight.",
    "A team's agent pauses an updated tool until someone reviews its new description.",
  ),
};
