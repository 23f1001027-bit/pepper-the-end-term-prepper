import type { PracticeQuestion } from "../types";

/**
 * Week 7 practice — AI-generated for self-practice, NOT official.
 * Warm-up: easy recall of the basics. Exam-style: short scenarios (reasoning over memorising).
 * MCQ = one answer; MSQ = all correct options.
 */
export const practice: PracticeQuestion[] = [
  // ───────────────────────────── Warm-up ─────────────────────────────
  {
    id: "w01", type: "mcq", section: "warm-up", marks: 1, topic: "Rules of engagement", concepts: ["rules-of-engagement"],
    stem: ["Which target are you allowed to attack while practising this week?"],
    options: [
      { id: "A", text: "The course's exam website" },
      { id: "B", text: "Juice Shop running on your own machine" },
      { id: "C", text: "Any site that looks badly built" },
      { id: "D", text: "A classmate's deployed project" },
    ],
    answer: ["B"],
    explanation: ["Only test what you own, what the course gives you, or what a bounty program puts in scope."],
  },
  {
    id: "w02", type: "mcq", section: "warm-up", marks: 1, topic: "Injection", concepts: ["injection"],
    stem: ["What is the standard fix for SQL injection?"],
    options: [
      { id: "A", text: "Removing all quote characters from input" },
      { id: "B", text: "Making the database password longer" },
      { id: "C", text: "Parameterised queries with placeholders" },
      { id: "D", text: "Hiding the search box" },
    ],
    answer: ["C"],
    explanation: ["Parameters send the values separately from the SQL text, so input can never change the query."],
  },
  {
    id: "w03", type: "mcq", section: "warm-up", marks: 1, topic: "Access control", concepts: ["access-control"],
    stem: ["What is an **IDOR** bug?"],
    options: [
      { id: "A", text: "The server returns an object by its id without checking it belongs to the caller" },
      { id: "B", text: "A password stored without a salt" },
      { id: "C", text: "A script injected into a web page" },
      { id: "D", text: "A server that is too slow" },
    ],
    answer: ["A"],
    explanation: ["Insecure Direct Object Reference: the ownership check is missing."],
  },
  {
    id: "w04", type: "mcq", section: "warm-up", marks: 1, topic: "JWT", concepts: ["jwt-auth"],
    stem: ["Who can read the payload of a JWT?"],
    options: [
      { id: "A", text: "Only the server that signed it" },
      { id: "B", text: "Only the user it belongs to" },
      { id: "C", text: "Nobody: it's encrypted" },
      { id: "D", text: "Anyone who has the token: it's only encoded" },
    ],
    answer: ["D"],
    explanation: ["The payload is Base64-encoded, not encrypted. Never put secrets in it; verification is what makes it trustworthy."],
  },
  {
    id: "w05", type: "mcq", section: "warm-up", marks: 1, topic: "Secrets", concepts: ["secrets"],
    stem: ["You accidentally pushed an API key to a public repository. What do you do first?"],
    options: [
      { id: "A", text: "Delete the commit" },
      { id: "B", text: "Rename the repository" },
      { id: "C", text: "Revoke or rotate the key" },
      { id: "D", text: "Add the file to .gitignore" },
    ],
    answer: ["C"],
    explanation: ["Assume it's already been copied. Revoking makes every copy useless; clean-up comes after."],
  },
  {
    id: "w06", type: "mcq", section: "warm-up", marks: 1, topic: "Cryptography", concepts: ["crypto"],
    stem: ["Which is the right way to store user passwords?"],
    options: [
      { id: "A", text: "A slow, salted password hash such as argon2id or bcrypt" },
      { id: "B", text: "MD5" },
      { id: "C", text: "Encrypted with AES so you can read them later" },
      { id: "D", text: "Plain text in a private database" },
    ],
    answer: ["A"],
    explanation: ["Password hashes are deliberately slow and salted. Fast hashes and reversible encryption both fail badly after a leak."],
  },

  // ──────────────────────────── Exam-style ────────────────────────────
  {
    id: "e01", type: "mcq", section: "exam", marks: 1, topic: "Injection", concepts: ["injection"], relatedGA: ["juice-shop-flags"],
    stem: ["A user named O'Brien can't log in: the login form returns a 500 database error. The code builds its query with an f-string. What does this suggest, and what's the fix?"],
    options: [
      { id: "A", text: "The database is overloaded; add more servers" },
      { id: "B", text: "The input is being mixed into the SQL text (an injection risk); switch to a parameterised query" },
      { id: "C", text: "Names with apostrophes are invalid; reject them" },
      { id: "D", text: "The password is too short" },
    ],
    answer: ["B"],
    explanation: ["If a quote breaks the query, the input is changing the SQL. Parameters fix both the bug and the attack, and O'Brien gets in."],
  },
  {
    id: "e02", type: "mcq", section: "exam", marks: 1, topic: "Access control", concepts: ["access-control"], relatedGA: ["fix-idor"],
    stem: ["The 'Delete user' button is hidden for normal users, but a normal user who sends the request directly can still delete accounts. What's the fix?"],
    options: [
      { id: "A", text: "Hide the button better" },
      { id: "B", text: "Rename the endpoint to something secret" },
      { id: "C", text: "Ask users not to use developer tools" },
      { id: "D", text: "Check the caller's role on the server for that route" },
    ],
    answer: ["D"],
    explanation: ["Hiding UI isn't access control. The server must check permissions on every request."],
  },
  {
    id: "e03", type: "mcq", section: "exam", marks: 1, topic: "JWT", concepts: ["jwt-auth"], relatedGA: ["jwt-triage"],
    stem: ["An API accepts a token whose header says `\"alg\": \"none\"` and has no signature. Why did that happen, and how do you stop it?"],
    options: [
      { id: "A", text: "The token expired; shorten lifetimes" },
      { id: "B", text: "The audience was wrong; check aud" },
      { id: "C", text: "The verifier trusted the token's own header; fix the allowed algorithm (e.g. only HS256) in your code" },
      { id: "D", text: "The payload was encrypted; decrypt it first" },
    ],
    answer: ["C"],
    explanation: ["Never let the token choose how it's checked. Fix the algorithm list yourself and refuse `none`."],
  },
  {
    id: "e04", type: "mcq", section: "exam", marks: 1, topic: "SSRF", concepts: ["ssrf-csrf"], relatedGA: ["fix-idor"],
    stem: ["Your 'import image from URL' feature can be pointed at `http://localhost:8080/admin`, and returns the internal admin page. What's the best first defence?"],
    options: [
      { id: "A", text: "Only fetch from an allow-list of the exact hosts the feature needs, and refuse internal addresses" },
      { id: "B", text: "Add a CAPTCHA" },
      { id: "C", text: "Make the admin page's colours less obvious" },
      { id: "D", text: "Use HTTPS for the import" },
    ],
    answer: ["A"],
    explanation: ["This is SSRF. An allow-list of hosts (plus blocking internal ranges and checking redirects) stops the server fetching for attackers."],
  },
  {
    id: "e05", type: "mcq", section: "exam", marks: 1, topic: "CVSS", concepts: ["cvss-reports"], relatedGA: ["cvss-score"],
    stem: ["A bug scores **9.3** on CVSS 3.1. How is it rated?"],
    options: [
      { id: "A", text: "Medium" },
      { id: "B", text: "Low" },
      { id: "C", text: "High" },
      { id: "D", text: "Critical" },
    ],
    answer: ["D"],
    explanation: ["9.0–10.0 is Critical; 7.0–8.9 is High."],
  },
  {
    id: "e06", type: "mcq", section: "exam", marks: 1, topic: "Secrets", concepts: ["secrets"], relatedGA: ["git-secret"],
    stem: ["A real signing key was committed to a public repo last month. A later commit replaced it with a placeholder. A teammate says, “It's fixed, the file is clean now.” What's right?"],
    options: [
      { id: "A", text: "They're right: the current file is what matters" },
      { id: "B", text: "It's still in history and may have been copied; rotate the key, then clean history and add scanning" },
      { id: "C", text: "Make the repo private and stop there" },
      { id: "D", text: "Delete the latest commit too" },
    ],
    answer: ["B"],
    explanation: ["Git history keeps the old value. The only real fix for a leaked secret is to rotate it."],
  },
  {
    id: "e07", type: "mcq", section: "exam", marks: 1, topic: "Sessions", concepts: ["jwt-auth", "injection"],
    stem: ["Your site has a small XSS bug you haven't found yet. Which cookie flag stops an injected script from reading the session cookie?"],
    options: [
      { id: "A", text: "Secure" },
      { id: "B", text: "SameSite=Lax" },
      { id: "C", text: "HttpOnly" },
      { id: "D", text: "Max-Age" },
    ],
    answer: ["C"],
    explanation: ["HttpOnly hides the cookie from JavaScript. Secure limits it to HTTPS, and SameSite helps against CSRF."],
  },
  {
    id: "m01", type: "msq", section: "exam", marks: 2, topic: "JWT", concepts: ["jwt-auth"], relatedGA: ["jwt-triage"],
    stem: ["Your API accepts JWTs. Which should it do? Select all that apply."],
    options: [
      { id: "A", text: "Verify the signature using an algorithm fixed in your own code" },
      { id: "B", text: "Reject tokens whose exp is in the past" },
      { id: "C", text: "Check that aud and iss match your service and your login provider" },
      { id: "D", text: "Use whichever algorithm the token's header asks for" },
      { id: "E", text: "Trust the role in the payload as long as it decodes" },
    ],
    answer: ["A", "B", "C"],
    explanation: ["Signature (fixed algorithm), expiry, audience and issuer. Never let the header pick the algorithm, and never trust a payload you haven't verified."],
  },
  {
    id: "m02", type: "msq", section: "exam", marks: 2, topic: "Supply chain", concepts: ["supply-chain"],
    stem: ["Which practices reduce the risk of a poisoned dependency hurting you? Select all that apply."],
    options: [
      { id: "A", text: "Committing a lockfile and installing exactly from it" },
      { id: "B", text: "Not running install scripts you haven't reviewed" },
      { id: "C", text: "Pinning GitHub Actions to a full commit SHA, with read-only default permissions" },
      { id: "D", text: "Running `curl … | bash` install scripts straight from the internet" },
      { id: "E", text: "Storing a long-lived publishing token in every CI job" },
    ],
    answer: ["A", "B", "C"],
    explanation: ["Lockfiles, no surprise scripts and hardened CI all help. Piping unread scripts to a shell and long-lived tokens make things worse."],
  },
  {
    id: "m03", type: "msq", section: "exam", marks: 2, topic: "Bug reports", concepts: ["cvss-reports", "rules-of-engagement"],
    stem: ["You found an IDOR in an in-scope bug-bounty target. Which belong in a good report and process? Select all that apply."],
    options: [
      { id: "A", text: "Demonstrate it using two test accounts you own" },
      { id: "B", text: "Include minimal, redacted proof: one request and response" },
      { id: "C", text: "Download every user's record to prove how serious it is" },
      { id: "D", text: "Give exact, reproducible steps and the impact" },
      { id: "E", text: "Mention you'll post it publicly unless they pay quickly" },
    ],
    answer: ["A", "B", "D"],
    explanation: ["Own accounts, minimum proof and clear steps with impact. Taking real data is a breach, and threats break the rules."],
  },
];
