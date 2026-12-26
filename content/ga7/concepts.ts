import type { Concept } from "../types";

/**
 * Week 7 explainer — security, from the web up: how apps get broken, and how to fix and test them.
 * Each idea: plain words, a picture to poke, 2–3 lines to remember, a few words decoded, one easy check.
 */
export const concepts: Concept[] = [
  // ─────────────────────────── MUST KNOW ───────────────────────────
  {
    id: "rules-of-engagement",
    ga: ["ga7/juice-shop-flags"],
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
      "To practise safely, run an app that's **broken on purpose**, like OWASP Juice Shop, on your **own machine**. In its **capture-the-flag** mode it shows a secret code (a **flag**) each time you solve a challenge, as proof that you really did it.",
    ],
    remember: [
      "Own it, were given it, or it's in a program's scope. Otherwise, don't.",
      "Never: denial of service, social engineering, other people's data.",
      "Found something real? Stop, note, report privately, wait.",
    ],
    terms: [
      { term: "Scope", def: "The exact systems and techniques you're allowed to test." },
      { term: "Responsible disclosure", def: "Reporting a bug privately to the owner and giving them time to fix it before going public." },
      { term: "Juice Shop", def: "A deliberately insecure practice web shop. Run it on localhost only, never on a network you don't trust." },
      { term: "Flag", def: "A secret code you can only get by solving the challenge." },
      { term: "Intercepting proxy", def: "A tool that sits between your browser and a site, so you can read and edit each request on the way." },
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
    ga: ["ga7/fix-idor"],
    title: "Access control and IDOR",
    kicker: "works perfectly, for the wrong person",
    color: "pink",
    visual: "idor",
    tier: "must",
    minutes: 5,
    simple: [
      "**Authentication** asks “who are you?”. **Authorisation** (access control) asks “are you allowed to do *this* to *that*?”. Broken access control is **#1** on the OWASP list. Usually nobody did anything clever: **a check was simply never written**, and the app looks perfect until you test it with a second user.",
      "The classic bug is **IDOR**: the server takes an id from the request (`/orders/1042`) and returns that object **without checking it belongs to the caller**. Hiding the link in the page doesn't help (anyone can type the URL), and random-looking ids only hide the bug.",
      "The fix: **on the server, check ownership for every object, every time**, ideally in one shared place so no request can skip it. No login, or a bad one? **401**. Logged in, but it's missing or not yours? The **same 404** for both, so nobody can work out which ids exist. And write the test with a **second user** first.",
    ],
    remember: [
      "Logged in ≠ allowed to see this object.",
      "Check ownership on the server, for reads AND writes.",
      "401 = I don't know who you are. 404 = nothing here for you.",
    ],
    terms: [
      { term: "IDOR", def: "Insecure Direct Object Reference: handing back an object by its id without an ownership check." },
      { term: "Bearer token", def: "A login token sent as `Authorization: Bearer …`. Whoever holds it is treated as you." },
      { term: "Privilege escalation", def: "A normal user reaching admin-only actions, often because only the menu was hidden." },
      { term: "Mass assignment", def: "Copying every field from a request into a record, including ones like `role: admin` the user shouldn't set." },
    ],
    deeper: [
      "Hiding a button or using random-looking ids is not access control. It only makes the missing check harder to notice.",
      "**Fail closed on odd input too.** If an id should be a number and someone sends `abc`, answer 400 or 404. A crash (500) means the code met something nobody planned for.",
      "A good final test comes from the **outside**: call the deployed API as each user, the way a bug-bounty checker would, and confirm the real owner still gets in.",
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
    ga: ["ga7/jwt-triage"],
    title: "Logins and tokens: decode is not verify",
    kicker: "check every token you accept",
    color: "blue",
    visual: "jwt-check",
    tier: "must",
    minutes: 6,
    simple: [
      "Most real break-ins are someone **logging in as you**, often through **phishing**. A **passkey** is tied to the real website's domain, so a fake lookalike site can't use it. Turn one on for your email and GitHub.",
      "Many APIs accept a **JWT** as proof of login. Its payload is just encoded, **not encrypted**: anyone can read it. What protects you is **verifying** it: check the **signature** with a key you trust and an **algorithm you fixed yourself** (never trust the token's own header, and never accept `alg: none`), then check **exp** (not expired), **aud** (meant for your app), **iss** (the right issuer) and, if it's there, **nbf** (already started).",
      "Each failure is a **different problem**, so name it precisely. **Expired**: real, but too old. **Forged**: the signature doesn't match, so someone changed it or made it up. **Wrong audience**: real, but meant for another app. **Wrong issuer**: made by someone you don't trust.",
      "Also: session cookies should be **HttpOnly, Secure and SameSite**; limit guesses on logins and reset codes; and never put secrets in a token's payload.",
    ],
    remember: [
      "Anyone can decode a JWT. Only verifying makes it safe.",
      "Signature (fixed algorithm) + exp + aud + iss, and nbf if present.",
      "Cookies: HttpOnly, Secure, SameSite. Rate-limit guesses.",
    ],
    terms: [
      { term: "JWT", def: "JSON Web Token: header.payload.signature. Readable by anyone; trustworthy only after verification." },
      { term: "aud / iss / exp / nbf", def: "Who the token is for, who issued it, when it expires, and the time before which it isn't valid." },
      { term: "HS256", def: "A signing method where one shared secret key both creates and checks the signature." },
      { term: "alg: none", def: "A header claiming the token needs no signature. Accept it once and anyone can write their own token." },
      { term: "Passkey", def: "A phishing-resistant login key stored on your device and bound to the real site's domain." },
    ],
    deeper: [
      "**Clock tolerance**: some APIs allow a few seconds either way on exp and nbf, because computers' clocks differ slightly. Zero tolerance means exactly on time.",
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
    ga: ["ga7/git-secret", "ga7/telegram-bot"],
    title: "Leaked a key? Rotate first",
    kicker: "deleting the commit doesn't un-leak it",
    color: "yellow",
    visual: "leak-playbook",
    tier: "must",
    minutes: 5,
    simple: [
      "A **secret** is anything that proves who you are or lets you spend money: API keys, tokens, passwords, private keys. Bots scan public repos and can copy a leaked key **within minutes**.",
      "So the order matters: **1. revoke or rotate the key**, 2. check the usage logs, 3. put a spend cap on the new key, 4. clean it out of git history, 5. add scanning so it can't happen again. Deleting the commit is not step one, because the key is already in history, in forks and in the bots' copies.",
      "Three words that sound alike: **revoke** makes the key useless, **delete** takes it out of today's files, and **rewrite** takes it out of history. Only revoking **contains** the damage. To find where a key first got in, read the history with `git log -p`, which shows what each commit changed: the newest files can look perfectly clean.",
      "Prevention: keep secrets out of code (environment variables or a secrets manager), use **one key per project** with **least privilege**, turn on **push protection** or a scanner like gitleaks, and be extra careful with coding agents, which read your files and can commit a `.env` by mistake.",
    ],
    remember: [
      "Leaked = already copied. Revoke first.",
      "Secrets live in the environment or a vault, never in the repo.",
      "One scoped, capped key per project.",
    ],
    terms: [
      { term: "Rotation", def: "Replacing a secret with a new one and retiring the old one." },
      { term: "Containment", def: "The first action that stops the damage growing. For a leaked key, that's revoking it." },
      { term: "Push protection", def: "A check that blocks a git push containing something that looks like a secret." },
      { term: "sops / age", def: "Tools to keep an encrypted secrets file; the private key then becomes the thing to protect." },
    ],
    deeper: [
      "Not every secret looks like an API key. A **database password**, a **signing key** and a chat **bot's token** all count: whoever has a Telegram bot's token controls that bot.",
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

  // ─────────────────────────── FROM THE GA ───────────────────────────
  {
    id: "client-side-checks",
    ga: ["ga7/diamond-mean"],
    added: true,
    title: "Never trust the browser",
    kicker: "their machine, their rules",
    color: "teal",
    visual: "browser-lock",
    tier: "ga",
    minutes: 3,
    simple: [
      "When you open a page, its JavaScript runs on **your** computer. So you can read it, pause it and change it. A greyed-out button, a hidden field or an “are you allowed?” check in the page is a **suggestion**, not a lock.",
      "The browser's own **debugger** makes this easy. Set a **breakpoint**, and the code stops on that line. Now you can see every value, change one, and let it carry on. That's a normal, everyday way to find bugs, and it's also why a page can't keep secrets from the person using it.",
      "So check things **twice, for two reasons**: in the page to give quick, friendly feedback, and on the **server** because that's the one that counts.",
    ],
    remember: [
      "Anything in the browser can be read and changed by its user.",
      "Page checks are for convenience. Server checks are for security.",
      "A breakpoint pauses code so you can look at, or change, its values.",
    ],
    terms: [
      { term: "Client-side", def: "Runs in the user's browser, on their machine." },
      { term: "Breakpoint", def: "A marker that pauses the code at one line." },
      { term: "CDP", def: "Chrome DevTools Protocol: lets programs, including coding agents, use Chrome's inspect and debug tools." },
    ],
    quiz: [
      {
        id: "client-side-checks-q1",
        q: "A shop checks discount codes only in the page's JavaScript. What's wrong?",
        options: ["JavaScript is too slow for that", "Nothing, as long as the code is hard to read", "It needs a longer discount code", "Anyone can change or skip that check, so the server must check too"],
        answer: 3,
        why: "The page belongs to whoever is using it. Only a check on the server is out of their reach.",
      },
    ],
  },
  {
    id: "small-homes",
    ga: ["ga7/cf-worker", "ga7/cf-pages", "ga7/hf-spaces", "ga7/telegram-bot"],
    added: true,
    title: "Four free homes for small projects",
    kicker: "files, functions, demos and bots",
    color: "green",
    visual: "host-picker",
    tier: "ga",
    minutes: 4,
    simple: [
      "Security needs something to protect, so this week's GA also gets you to **put things online**. The choice comes down to one question: does it just hand out **files**, or does **code** have to run for each visitor?",
      "**Files only** → a static host like **Cloudflare Pages**. **A little code per request** → a serverless function like **Cloudflare Workers**: it reads the request, returns JSON and sets its own headers, such as CORS. **A Python app with boxes and buttons** → a **Hugging Face Space** using Gradio, which also gives your function an API. **Inside a chat** → a **Telegram bot**, created by messaging Telegram's own @BotFather.",
      "All of them can be run from the **terminal** (`wrangler`, `hf`), so a coding agent can deploy and test for you. Afterwards, check it like a stranger would: `curl` the public address and see what really comes back.",
    ],
    remember: [
      "Just files → static host. Code per request → function or app.",
      "Test the live address with curl, not only your laptop.",
      "A bot token is a password. Keep it out of your code.",
    ],
    terms: [
      { term: "Serverless", def: "You write a function; the platform runs it when a request arrives. There are still servers, just not yours to look after." },
      { term: "Meta tag", def: "A line in a page's `<head>` meant for programs, not people. Sites use one to prove who owns them." },
      { term: "Gradio", def: "A Python library that turns a function into a small web app with an API." },
      { term: "Wrangler", def: "Cloudflare's command-line tool for deploying Workers and Pages." },
    ],
    deeper: [
      "Free Gradio Spaces go to sleep when nobody visits for a while, and wake up on the next visit. If something else depends on yours, open it first.",
      "Bot usernames are public, use 5–32 letters, digits or underscores, and normally end in `bot`.",
    ],
    quiz: [
      {
        id: "small-homes-q1",
        q: "You need a public address that takes `?a=2&b=3` and returns `{\"sum\": 5}`. What fits best?",
        options: ["A static host, because it's free", "A small serverless function", "A meta tag", "A bot username"],
        answer: 1,
        why: "The answer changes with every request, so some code has to run. A static host only hands out finished files.",
      },
    ],
  },

  // ─────────────────────────── GOOD TO KNOW ───────────────────────────
  {
    id: "owasp-top10",
    ga: ["ga7/juice-shop-flags"],
    title: "The OWASP Top 10 map",
    kicker: "a shared checklist of how apps break",
    color: "lilac",
    visual: "owasp-map",
    tier: "good",
    minutes: 4,
    simple: [
      "OWASP publishes the standard list of the most serious web-app risks. In the 2025 edition: **A01 Broken Access Control** (now including SSRF) stays #1, **A03 Software Supply Chain Failures** and **A10 Mishandling of Exceptional Conditions** are new, and **Injection** dropped to #5.",
      "A10 has a neat lesson: **fail closed**. If a security check crashes, the answer must be “no”, never “let them in so the page loads”.",
      "Three words you'll keep meeting: a **weakness** is a kind of mistake, a **vulnerability** is one real instance of it, and an **exploit** is the steps that use it. When you find a bug, name its category first: the category usually tells you **the kind of fix**.",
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
    ga: ["ga7/fix-idor"],
    title: "SSRF and CSRF",
    kicker: "tricking the server, tricking the browser",
    color: "teal",
    visual: "ssrf-csrf",
    tier: "good",
    minutes: 5,
    simple: [
      "**SSRF** (server-side request forgery): your server fetches a URL a user gave it (a link preview, an image import). Because the request comes **from your server**, it can reach internal services and cloud credential endpoints the attacker never could. Fix: an **allow-list** of the exact hosts you need, block internal addresses, don't blindly follow redirects, and ask for a login first. Say no **before** fetching anything: once the request has gone out, it's too late.",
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
    ga: ["ga7/mcp-fingerprint"],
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
    deeper: [
      "**An AI agent's tools are dependencies too.** An MCP server can change a tool's description or inputs after you approved it, so save a fingerprint (a SHA-256 hash) of each tool and hold back any that no longer match. Week 8 has a picture of this.",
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
    ga: ["ga7/cvss-score"],
    title: "Bug bounties, CVSS and good reports",
    kicker: "show the impact, not the cleverness",
    color: "red",
    visual: "cvss-meter",
    tier: "good",
    minutes: 5,
    simple: [
      "Bug bounties pay for **impact**. Many famous payouts came from a simple missing check, such as a reset code with no limit on guesses, found by someone careful and written up clearly.",
      "Severity is often scored with **CVSS**: eight facts (where the attacker must be, how hard it is, whether they need an account, whether a victim must click, whether damage spreads, and the impact on confidentiality, integrity and availability) combine into a **0–10** score: Low, Medium, High or Critical.",
      "Those eight answers are written as one line, the **vector string**: `CVSS:3.1/AV:N/AC:L/PR:N/…`. Read it in pairs: `AV:N` means attack vector: network, `PR:N` means no privileges needed. Anyone can work out the same score from it, so you argue about facts, not feelings.",
      "A good report: a clear title, **steps a stranger can reproduce**, the **impact**, **minimal** proof (your own two test accounts, one record, not a thousand), and a suggested fix. Argue severity from impact, never from how it feels.",
    ],
    remember: [
      "Eight facts → one vector string → one score.",
      "CVSS: 0–3.9 Low, 4–6.9 Medium, 7–8.9 High, 9–10 Critical.",
      "Minimum proof, own accounts, reproducible steps.",
    ],
    terms: [
      { term: "CVSS", def: "Common Vulnerability Scoring System: a standard 0–10 severity score." },
      { term: "Base metrics", def: "The eight facts about the bug itself: AV, AC, PR, UI, S, C, I and A." },
      { term: "Duplicate", def: "A bug someone else reported first; usually earns nothing." },
      { term: "Safe harbour", def: "A program's promise not to take legal action if you follow its rules." },
    ],
    deeper: [
      "CVSS 3.1 always rounds **up** to one decimal place, so 8.61 becomes 8.7. The ratings: 0 is None, 0.1–3.9 Low, 4.0–6.9 Medium, 7.0–8.9 High, 9.0–10.0 Critical.",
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
