import type { GALens } from "../types";
import { L } from "../lens";

/**
 * Eight of these questions come with an official "You'll learn to" list. For those the student point is that list in simpler
 * words, and the real-world point and both examples are Claude's. The other three have no list, so they're all guesses.
 */
const official = (id: string, lens: GALens): GALens => ({ ...lens, official: { id, note: "You’ll learn to", worldGuess: true } });

export const lenses: Record<string, GALens> = {
  "diamond-mean": L(
    "Anything that runs in your browser can be inspected and changed, so client-side checks aren't real security.",
    "Pausing in the debugger to get past a lock that only exists in the page's JavaScript.",
    "Security checks must live on the server; the browser belongs to the user.",
    "A shop that only checks discount codes in JavaScript gets free orders from anyone with DevTools open.",
  ),
  "cf-worker": official("q-cf-worker-deploy-server", L(
    "Build a small API that reads what's in the web address and answers with JSON, put it online for the whole world in seconds, test it with curl, and choose its response headers yourself.",
    "A function that reads `?name=` and returns JSON from a public URL.",
    "Small edge functions are a cheap way to ship APIs without running servers.",
    "A startup serves its pricing API from the edge so it's fast in every country.",
  )),
  "cf-pages": official("q-cf-pages-deploy-server", L(
    "Put a plain website online in minutes, hide a note for programs in a meta tag, and check the live page from the terminal.",
    "Adding a verification meta tag, then using curl to see that it's really there.",
    "Proving domain ownership is how sites connect to search consoles and other services.",
    "A marketing team verifies its site with a search console using a meta tag.",
  )),
  "hf-spaces": official("q-hf-spaces-deploy-server", L(
    "Host a plain site and a Python app on Hugging Face, turn one Python function into a web page and an API with a few lines of Gradio, and manage it all from the terminal.",
    "A Gradio app that wraps one function, plus a static page, both online for free.",
    "Quick demos help teams show ML work to people who won't run code.",
    "A data scientist shares a model demo link with the product team instead of a notebook.",
  )),
  "telegram-bot": official("q-telegram-bot-server", L(
    "Create a bot by asking Telegram's own @BotFather, get the token that controls it, choose a username that follows the rules, and share its public link.",
    "Your first choice of name is taken or doesn't end in `bot`, so you try another.",
    "Chat bots are a common front door for alerts, support and automation.",
    "An ops team gets deployment alerts from a Telegram bot in its group chat.",
  )),
  "juice-shop-flags": official("q-juice-shop-flags-server", L(
    "Run a deliberately broken app safely on your own machine, hunt for its bugs with your browser's tools or a proxy, then name each bug's OWASP category and how to fix it.",
    "Finding a hidden page and an injection bug in a practice shop, then mapping each to its OWASP category.",
    "Security teams train on deliberately vulnerable apps before touching real systems.",
    "A company runs internal capture-the-flag days so developers recognise bugs in their own code.",
  )),
  "fix-idor": official("q-fix-idor-api-server", L(
    "Write an ownership check that no request can get around, check logins properly, say no when the input is odd, and stop the server fetching internal addresses for strangers.",
    "Adding `owner == caller` to every note lookup, and returning 404 otherwise.",
    "Access-control bugs leak customer data while everything 'works', so they need deliberate tests.",
    "A fintech app adds a second-user test to CI after a researcher reads other users' statements.",
  )),
  "jwt-triage": official("q-jwt-triage-server", L(
    "Check a token's signature, algorithm and claims properly, tell apart the different ways one can fail, and see why a token that says “no signature needed” must never be accepted.",
    "Telling an expired token apart from a forged one, and a wrong audience from a wrong issuer.",
    "Precise token checks are what stop one service's tokens being replayed against another.",
    "An API rejects tokens issued for its mobile app when they're sent to its admin service.",
  )),
  "cvss-score": official("q-cvss-score-server", L(
    "Turn a plain description of a bug into eight facts, write them as one CVSS line, then work out the score and whether it's Low, Medium, High or Critical.",
    "Mapping 'remote, no login, reads all data' to AV:N, PR:N, C:H, and getting the score.",
    "Teams prioritise fixes and bounty payouts using shared severity scores.",
    "A security team fixes the 9.1 Critical before the 4.3 Medium, and can explain why.",
  )),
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
