import type { Concept } from "../types";

/**
 * Week 7 explainer — security, from the web up: how apps get broken, and how to fix and test them.
 * Each idea: plain words, a picture to poke, 2–3 lines to remember, a few words decoded, one easy check.
 */
export const concepts: Concept[] = [
  // ─────────────────────────── MUST KNOW ───────────────────────────
  {
    id: "rules-of-engagement",
    title: "Rules first: what you may test",
    kicker: "permission before curiosity",
    color: "red",
    visual: "scope-check",
    tier: "must",
    minutes: 4,
    simple: [
      "This week you learn how software gets broken so you can defend it. That's only okay inside clear rules. The one rule: **test only what you own, what the course gives you, or what a bug-bounty program has explicitly put in scope.**",
      "Everything else is off limits, even if it “looks obviously broken” and even if you mean well. Unauthorised access can be a **crime** in India, not just a mistake. And some things are banned even on allowed targets: **flooding** a service, **tricking real people**, **touching other people's data**, leaving **backdoors** behind, and **publishing** an unfixed bug.",
      "If you stumble on a real problem: **stop**, keep the minimum evidence, **report it privately** to the owner, and **wait** for a fix before saying anything in public.",
    ],
    remember: [
      "Own it, were given it, or it's in a program's scope. Otherwise, don't.",
      "Never: denial of service, social engineering, other people's data.",
      "Found something real? Stop, note, report privately, wait.",
    ],
    terms: [
      { term: "Scope", def: "The exact systems and techniques you're allowed to test." },
      { term: "Responsible disclosure", def: "Reporting a bug privately to the owner and giving them time to fix it before going public." },
      { term: "Juice Shop", def: "A deliberately insecure practice web shop that you run on your own machine." },
    ],
    quiz: [
      {
        id: "rules-of-engagement-q1",
        q: "You notice a classmate's deployed app seems to leak data. What should you do?",
        options: ["Test it further to be sure", "Post about it so others are warned", "Stop, and tell them privately without probing further", "Download the data as proof"],
        answer: 2,
        why: "It isn't yours to test. Stop, keep the minimum, and report privately.",
      },
    ],
  },
  {
    id: "injection",
    title: "Injection and XSS: when input becomes code",
    kicker: "keep data and commands apart",
    color: "orange",
    visual: "injection-lab",
    tier: "must",
    minutes: 6,
    simple: [
      "Many programs build a command (an SQL query, a web page, a shell line) by **pasting user input into a string**. If the input contains the command's own symbols, like a quote mark or a `<` tag, the user can **change what the command does**. That's **injection**.",
      "In **SQL**, a typed `'` can end the text early and `--` can comment out the password check. In **HTML**, a “name” like `<img onerror=...>` makes the page run the attacker's script in the victim's browser: that's **XSS** (cross-site scripting).",
      "The fix always has the same shape: **keep data and command apart**. Use **parameterised queries** (`?` placeholders) for SQL, **escape on output** for HTML, and pass shell arguments as a **list**. Then write a **test** that would fail if someone brought the bug back.",
    ],
    remember: [
      "Input mixed into a command can become code.",
      "SQL → parameters. HTML → escape on output. Shell → argument list.",
      "A fix without a regression test gets undone.",
    ],
    terms: [
      { term: "Parameterised query", def: "The query text and the values travel separately, so a value can never change the query." },
      { term: "Escaping", def: "Turning special characters like `<` into harmless text so they're shown, not run." },
      { term: "Regression test", def: "A test that fails if a fixed bug ever comes back." },
    ],
    deeper: [
      "XSS comes in three flavours: reflected (straight from the request into the page), stored (saved, then shown to other users) and DOM-based (front-end JavaScript writes it into the page). Extra layers: prefer `textContent` over `innerHTML`, add a Content-Security-Policy header, and mark session cookies HttpOnly.",
      "Column or table names chosen by the user can't be parameterised; check them against an allow-list.",
    ],
    quiz: [
      {
        id: "injection-q1",
        q: "What's the reliable fix for SQL injection?",
        options: ["Remove all quotes from input", "Parameterised queries, so values never become part of the SQL text", "Hide database errors", "Use a longer password"],
        answer: 1,
        why: "Parameters keep data and command apart. Stripping characters breaks real names (O'Brien) and misses cases.",
      },
    ],
  },
  {
    id: "access-control",
    title: "Access control and IDOR",
    kicker: "works perfectly, for the wrong person",
    color: "pink",
    visual: "idor",
    tier: "must",
    minutes: 5,
    simple: [
      "**Authentication** asks “who are you?”. **Authorisation** (access control) asks “are you allowed to do *this* to *that*?”. Broken access control is **#1** on the OWASP list, because the app works perfectly when you test it with one user.",
      "The classic bug is **IDOR**: the server takes an id from the request (`/orders/1042`) and returns that object **without checking it belongs to the caller**. Hiding the link in the page doesn't help (anyone can type the URL), and random-looking ids only hide the bug.",
      "The fix: **on the server, check ownership for every object, every time**, ideally in one shared place so no endpoint forgets. Answer 404 for “missing” and “not yours” alike. And write the test with a **second user** first.",
    ],
    remember: [
      "Logged in ≠ allowed to see this object.",
      "Check ownership on the server, for reads AND writes.",
      "Hiding buttons or using random ids is not access control.",
    ],
    terms: [
      { term: "IDOR", def: "Insecure Direct Object Reference: handing back an object by its id without an ownership check." },
      { term: "Privilege escalation", def: "A normal user reaching admin-only actions, often because only the menu was hidden." },
      { term: "Mass assignment", def: "Copying every field from a request into a record, including ones like `role: admin` the user shouldn't set." },
    ],
    quiz: [
      {
        id: "access-control-q1",
        q: "User A can view User B's invoice by changing the number in the URL. What's the proper fix?",
        options: ["Hide the invoice links", "Make invoice numbers longer", "Ask users not to edit URLs", "Check on the server that the invoice belongs to the logged-in user"],
        answer: 3,
        why: "Only a server-side ownership check on every request fixes IDOR.",
      },
    ],
  },
  {
    id: "jwt-auth",
    title: "Logins and tokens: decode is not verify",
    kicker: "check every token you accept",
    color: "blue",
    visual: "jwt-check",
    tier: "must",
    minutes: 6,
    simple: [
      "Most real break-ins are someone **logging in as you**, often through **phishing**. A **passkey** is tied to the real website's domain, so a fake lookalike site can't use it. Turn one on for your email and GitHub.",
      "Many APIs accept a **JWT** as proof of login. Its payload is just encoded, **not encrypted**: anyone can read it. What protects you is **verifying** it: check the **signature** with a key you trust and an **algorithm you fixed yourself** (never trust the token's own header, and never accept `alg: none`), then check **exp** (not expired), **aud** (meant for your app) and **iss** (the right issuer).",
      "Also: session cookies should be **HttpOnly, Secure and SameSite**; limit guesses on logins and reset codes; and never put secrets in a token's payload.",
    ],
    remember: [
      "Anyone can decode a JWT. Only verifying makes it safe.",
      "Signature (fixed algorithm) + exp + aud + iss.",
      "Cookies: HttpOnly, Secure, SameSite. Rate-limit guesses.",
    ],
    terms: [
      { term: "JWT", def: "JSON Web Token: header.payload.signature. Readable by anyone; trustworthy only after verification." },
      { term: "aud / iss / exp", def: "Who the token is for, who issued it, and when it expires." },
      { term: "Passkey", def: "A phishing-resistant login key stored on your device and bound to the real site's domain." },
    ],
    deeper: [
      "Common OAuth mistakes: a loose redirect URL, skipping the `state` check, trusting an ID token without verifying it, using an access token as proof of who the user is, and asking for more scopes than you need.",
    ],
    quiz: [
      {
        id: "jwt-auth-q1",
        q: "A token's signature is valid, but its `aud` says it was issued for a different app. Should your API accept it?",
        options: ["No: it wasn't meant for your service", "Yes: the signature is valid", "Yes, if it hasn't expired", "Only on weekends"],
        answer: 0,
        why: "A valid signature only proves who made it. `aud` says who it's for; a token for another app must be refused.",
      },
    ],
  },
  {
    id: "secrets",
    title: "Leaked a key? Rotate first",
    kicker: "deleting the commit doesn't un-leak it",
    color: "yellow",
    visual: "leak-playbook",
    tier: "must",
    minutes: 5,
    simple: [
      "A **secret** is anything that proves who you are or lets you spend money: API keys, tokens, passwords, private keys. Bots scan public repos and can copy a leaked key **within minutes**.",
      "So the order matters: **1. revoke or rotate the key**, 2. check the usage logs, 3. put a spend cap on the new key, 4. clean it out of git history, 5. add scanning so it can't happen again. Deleting the commit is not step one, because the key is already in history, in forks and in the bots' copies.",
      "Prevention: keep secrets out of code (environment variables or a secrets manager), use **one key per project** with **least privilege**, turn on **push protection** or a scanner like gitleaks, and be extra careful with coding agents, which read your files and can commit a `.env` by mistake.",
    ],
    remember: [
      "Leaked = already copied. Revoke first.",
      "Secrets live in the environment or a vault, never in the repo.",
      "One scoped, capped key per project.",
    ],
    terms: [
      { term: "Rotation", def: "Replacing a secret with a new one and retiring the old one." },
      { term: "Push protection", def: "A check that blocks a git push containing something that looks like a secret." },
      { term: "sops / age", def: "Tools to keep an encrypted secrets file; the private key then becomes the thing to protect." },
    ],
    quiz: [
      {
        id: "secrets-q1",
        q: "You just pushed an API key to a public repo. What's the first thing to do?",
        options: ["Delete the commit", "Make the repo private", "Revoke or rotate the key", "Wait and see if anyone uses it"],
        answer: 2,
        why: "Assume it's already copied. A revoked key is worthless; everything else comes after.",
      },
    ],
  },

  // ─────────────────────────── GOOD TO KNOW ───────────────────────────
  {
    id: "owasp-top10",
    title: "The OWASP Top 10 map",
    kicker: "a shared checklist of how apps break",
    color: "lilac",
    visual: "owasp-map",
    tier: "good",
    minutes: 4,
    simple: [
      "OWASP publishes the standard list of the most serious web-app risks. In the 2025 edition: **A01 Broken Access Control** (now including SSRF) stays #1, **A03 Software Supply Chain Failures** and **A10 Mishandling of Exceptional Conditions** are new, and **Injection** dropped to #5.",
      "A10 has a neat lesson: **fail closed**. If a security check crashes, the answer must be “no”, never “let them in so the page loads”.",
      "Three words you'll keep meeting: a **weakness** is a kind of mistake, a **vulnerability** is one real instance of it, and an **exploit** is the steps that use it.",
    ],
    remember: [
      "A01 Broken Access Control is #1.",
      "New in 2025: supply chain (A03), exceptional conditions (A10).",
      "Fail closed: an error in a check means “deny”.",
    ],
    terms: [
      { term: "CVE", def: "An id for one publicly known vulnerability in a product." },
      { term: "CWE", def: "An id for a class of weakness, like “missing authorisation”." },
    ],
    quiz: [
      {
        id: "owasp-top10-q1",
        q: "A permission check throws an error, and the code's `except` branch returns True. Which idea does this break?",
        options: ["Fail closed", "Least privilege", "Defence in depth", "Rate limiting"],
        answer: 0,
        why: "A crash inside a security check must never grant access. Return False and log the detail.",
      },
    ],
  },
  {
    id: "ssrf-csrf",
    title: "SSRF and CSRF",
    kicker: "tricking the server, tricking the browser",
    color: "teal",
    visual: "ssrf-csrf",
    tier: "good",
    minutes: 5,
    simple: [
      "**SSRF** (server-side request forgery): your server fetches a URL a user gave it (a link preview, an image import). Because the request comes **from your server**, it can reach internal services and cloud credential endpoints the attacker never could. Fix: an **allow-list** of the exact hosts you need, block internal addresses, and don't blindly follow redirects.",
      "**CSRF** (cross-site request forgery): browsers attach cookies automatically, so a hostile page can make a logged-in user's browser send a request to your site. Fix: **SameSite** cookies (the main modern defence), CSRF tokens, and never change anything with a GET.",
      "Don't mix up CORS and CSRF: CORS controls which sites can **read** your responses; CSRF is about which sites can **cause** requests.",
    ],
    remember: [
      "SSRF: your server fetches for the attacker → allow-list hosts.",
      "CSRF: the browser sends your cookie for them → SameSite + tokens.",
      "State changes never happen on GET.",
    ],
    terms: [
      { term: "Allow-list", def: "A list of the only things permitted; everything else is refused." },
      { term: "SameSite cookie", def: "A cookie the browser won't send on most requests started by other sites." },
    ],
    quiz: [
      {
        id: "ssrf-csrf-q1",
        q: "A 'link preview' feature fetches `http://169.254.169.254/...` when a user pastes it. What is this?",
        options: ["XSS", "SSRF", "CSRF", "A supply-chain attack"],
        answer: 1,
        why: "The server is being made to fetch an internal address on the attacker's behalf.",
      },
    ],
  },
  {
    id: "crypto",
    title: "Crypto: pick the tool, don't invent one",
    kicker: "slow hashes for passwords",
    color: "green",
    visual: "crypto-picker",
    tier: "good",
    minutes: 5,
    simple: [
      "Most crypto failures aren't broken maths, they're **the wrong tool**. **Hashing** is one-way; **encryption** is reversible with a key. Passwords need a **slow, salted password hash** (argon2id or bcrypt). Fast hashes like MD5 or SHA-256 let attackers try billions of guesses a second.",
      "Keeping data secret → **authenticated encryption** (AES-GCM). Proving a message wasn't changed → **HMAC**. Random tokens → the **secrets** module, never `random`. Network traffic → **TLS**, with certificate checks left **on**.",
      "TLS checks that the certificate is signed by a trusted authority, matches the site's name and hasn't expired. Turning checks off “just for now” throws all of that away.",
    ],
    remember: [
      "Passwords: argon2id/bcrypt, salted. Never MD5 or plain SHA.",
      "Secrets: AES-GCM. Integrity: HMAC. Tokens: secrets module.",
      "Never disable certificate verification.",
    ],
    terms: [
      { term: "Salt", def: "A random value added per password so identical passwords get different hashes." },
      { term: "Nonce", def: "A number used once; reusing one with the same key can leak your data." },
      { term: "HSTS", def: "A header telling browsers to always use HTTPS for your site." },
    ],
    quiz: [
      {
        id: "crypto-q1",
        q: "Why is SHA-256 a poor choice for storing passwords?",
        options: ["It's reversible", "It's too slow", "It's so fast that attackers can try billions of guesses a second", "It only works on short passwords"],
        answer: 2,
        why: "Speed is great for checking files, terrible for passwords. Password hashes are deliberately slow.",
      },
    ],
  },
  {
    id: "supply-chain",
    title: "Supply chain and SBOMs",
    kicker: "most of your code isn't yours",
    color: "orange",
    visual: "supply-chain",
    tier: "good",
    minutes: 5,
    simple: [
      "Your project is mostly other people's packages. Attackers poison those: a hijacked maintainer account publishes a bad version, and a plain install runs its script on your machine, steals tokens and spreads.",
      "Defences: **commit a lockfile** and install exactly from it, **don't run unreviewed install scripts**, scan dependencies for known problems, use **short-lived publishing credentials**, and give CI workflows **read-only permissions** with actions **pinned to a full commit SHA**.",
      "An **SBOM** is an ingredient list of every package and version you ship, so when a new vulnerability appears you can answer “are we affected?” in minutes. And beware **slopsquatting**: AI tools sometimes suggest packages that don't exist, which attackers can then register.",
    ],
    remember: [
      "Lockfile + no surprise install scripts.",
      "SBOM = ingredient list; scan it against an advisory database.",
      "Check an AI-suggested package actually exists (and is legit) before installing.",
    ],
    terms: [
      { term: "Lockfile", def: "Exact versions and hashes of every dependency, so everyone installs the same bytes." },
      { term: "SBOM", def: "Software Bill of Materials: the list of components in your software." },
      { term: "Slopsquatting", def: "Registering a package name that AI models tend to invent, and filling it with malware." },
    ],
    quiz: [
      {
        id: "supply-chain-q1",
        q: "A dependency scan flags an advisory for a package you use. What does that mean?",
        options: ["You've definitely been hacked", "That version has a known problem; check whether you're affected, then upgrade", "The scanner is broken", "Delete the whole project"],
        answer: 1,
        why: "An advisory means the version has a known issue, not that you're exploited. Check, upgrade, re-lock, re-scan.",
      },
    ],
  },
  {
    id: "cvss-reports",
    title: "Bug bounties, CVSS and good reports",
    kicker: "show the impact, not the cleverness",
    color: "red",
    visual: "cvss-meter",
    tier: "good",
    minutes: 5,
    simple: [
      "Bug bounties pay for **impact**. Many famous payouts came from a simple missing check, such as a reset code with no limit on guesses, found by someone careful and written up clearly.",
      "Severity is often scored with **CVSS**: eight facts (where the attacker must be, how hard it is, whether they need an account, whether a victim must click, whether damage spreads, and the impact on confidentiality, integrity and availability) combine into a **0–10** score: Low, Medium, High or Critical.",
      "A good report: a clear title, **steps a stranger can reproduce**, the **impact**, **minimal** proof (your own two test accounts, one record, not a thousand), and a suggested fix. Argue severity from impact, never from how it feels.",
    ],
    remember: [
      "Same flaw, different impact, different severity.",
      "CVSS: 0–3.9 Low, 4–6.9 Medium, 7–8.9 High, 9–10 Critical.",
      "Minimum proof, own accounts, reproducible steps.",
    ],
    terms: [
      { term: "CVSS", def: "Common Vulnerability Scoring System: a standard 0–10 severity score." },
      { term: "Duplicate", def: "A bug someone else reported first; usually earns nothing." },
      { term: "Safe harbour", def: "A program's promise not to take legal action if you follow its rules." },
    ],
    quiz: [
      {
        id: "cvss-reports-q1",
        q: "A CVSS base score comes out at 8.1. What's the rating?",
        options: ["Low", "Medium", "Critical", "High"],
        answer: 3,
        why: "7.0–8.9 is High; 9.0 and above is Critical.",
      },
    ],
  },
  {
    id: "privacy",
    title: "Privacy basics (DPDP)",
    kicker: "data about people is a responsibility",
    color: "blue",
    visual: "pseudonymise",
    tier: "good",
    minutes: 4,
    simple: [
      "**Personal data** is anything that can identify a person, alone or combined: name, email, phone, face, voice, location, roll number. India's **DPDP Act (2023)** and its 2025 rules apply to whoever decides why and how such data is used, and that can be **you** if your project collects user data.",
      "Habits that follow: **collect only what you need**, say **why** and for **how long**, keep real data out of public repos and screenshots, **think before sending it to an AI**, and don't log emails or tokens.",
      "**Pseudonymising** (swapping an email for a salted hash) keeps counting and joining possible. But it's **not anonymous**: anyone with the salt can match people back, so it's still personal data.",
    ],
    remember: [
      "Collect less; state the purpose and how long you keep it.",
      "A pseudonym is still personal data.",
      "Redact before you paste data into an AI tool.",
    ],
    terms: [
      { term: "Data Principal", def: "The person the data is about." },
      { term: "Data Fiduciary", def: "Whoever decides why and how personal data is processed." },
      { term: "Consent", def: "Clear, specific permission for a stated purpose." },
    ],
    quiz: [
      {
        id: "privacy-q1",
        q: "You replace each email with a salted hash before sharing a dataset. Is it now anonymous?",
        options: ["Yes, completely", "Only if the file is a CSV", "Yes, if the hash is long", "No: with the salt, people can be re-identified, so it's still personal data"],
        answer: 3,
        why: "Pseudonymised data can be linked back to people. Treat it as personal data and protect the salt.",
      },
    ],
  },
];
