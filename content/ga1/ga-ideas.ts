import type { Concept } from "../types";

/** Ideas the GA adds to Week 1. The GA has no official list of what it teaches, so this is Claude's reading of it. */
export const gaIdeas: Concept[] = [
  {
    id: "encode-hash-sign", title: "Encode, hash or sign?", kicker: "three kinds of scrambled",
    color: "pink", visual: "encode-hash-sign", tier: "ga", added: true, minutes: 4,
    ga: ["ga1/termlog", "ga1/npx-prettier", "ga1/http-headers", "ga2/termlog-httpbin"],
    simple: [
      "A string of odd-looking letters could be one of three very different things. **Encoding** (like Base64) rewrites data so that it travels safely as text. Anyone can undo it. It keeps no secrets.",
      "A **hash** (like SHA-256) is a short **fingerprint**. The same input always gives the same fingerprint, a tiny change gives a completely different one, and you can't work backwards from it. It's great for checking that two files are identical.",
      "A **signature** is a fingerprint mixed with a **secret key**. Only someone with the key can make it, so it shows two things: nothing was changed, and who it came from. That's how a program can prove its log wasn't edited by hand.",
    ],
    remember: ["Encoding: anyone can undo it.", "Hashing: a fingerprint, one way only.", "Signing: a fingerprint only the key holder can make."],
    terms: [
      { term: "HMAC", def: "A common way to sign: a hash made together with a shared secret key." },
      { term: "Checksum", def: "A short value used to check that a file arrived unchanged." },
      { term: "Tamper-evident", def: "You can still change it, but the change will show." },
    ],
    deeper: ["Before you hash, agree on the exact **bytes**. An extra newline at the end, or a space the formatter removed, changes the whole fingerprint. That's why a tool's **version** can matter: two versions may format the same file differently."],
    quiz: [{ id: "encode-hash-sign-q1", q: "A website stores `cGFzczEyMw==` and says the password is “encrypted with Base64”. What's wrong?", options: ["Base64 is too slow for passwords, so logging in takes ages", "Nothing, it's safe", "The key is missing, so it can't be read", "Base64 isn't encryption. Anyone can decode it"], answer: 3, why: "Encoding has no key and hides nothing. Decoding takes a second." }],
  },
  {
    id: "explore-apis", title: "Exploring an API you've never seen", kicker: "look around before you answer",
    color: "teal", visual: "api-explorer", tier: "ga", added: true, minutes: 4,
    ga: ["ga1/ledger-agent"],
    simple: [
      "Sometimes you get a web address and a question, but no manual. You, or an agent, have to **find your way**: open the front door (`/`), read what comes back, and follow the hints to the next address.",
      "Three things go wrong most often. You use a **name** where the API wants an **ID**. You misread the **unit**: 4500 might be paise, not rupees. Or you read only the **first page** of a long list.",
      "So before you trust a total, ask: do I know what each field means? Did I get **all** the rows? Does the answer look sensible next to one row I checked by hand?",
    ],
    remember: ["Start at the root and follow the hints.", "Check the units and the IDs before adding up.", "“next” isn't empty? Then you aren't finished."],
    terms: [
      { term: "Endpoint", def: "One address of an API that does one thing, like `/students`." },
      { term: "Pagination", def: "Sending a long list in pages, with a link or token for the next one." },
      { term: "Ledger", def: "A list of money going in and out. Good ones are only added to, never edited." },
    ],
    deeper: ["If an agent does the exploring, ask it to **show its steps**: which addresses it called and which numbers it added. An answer you can retrace is worth far more than one that merely sounds sure."],
    quiz: [{ id: "explore-apis-q1", q: "An agent says a shop had 100 orders. The API's reply had `\"count\": 100, \"next\": \"/orders?page=2\"`. What happened?", options: ["It read only the first page", "The shop had exactly 100 orders", "It used the wrong unit", "The API is broken"], answer: 0, why: "`next` points to another page, so there are more orders to count." }],
  },
  {
    id: "script-a-page", title: "Letting a script do the clicking", kicker: "one line beats 200 clicks",
    color: "yellow", visual: "page-robot", tier: "ga", added: true, minutes: 4,
    ga: ["ga1/tangram"],
    simple: [
      "If you can click it, a script can too. Open the browser **console** and you can find elements with a selector and act on them: `document.querySelector('.tile').click()`.",
      "`querySelector` gives you the **first** match. `querySelectorAll` gives you **all** of them, and `forEach` lets you do something with each one. For a job with 200 steps, that's one line instead of an afternoon.",
      "The skill is in choosing **which** elements. If clicking a tile twice undoes it, click only the ones that aren't done: `.tile:not(.on)`. That script is safe to run again.",
    ],
    remember: ["`querySelector` = first one. `querySelectorAll` = all of them.", "Skip what's already done, so a second run does no harm.", "Try it on one before you try it on all."],
    terms: [
      { term: "Console", def: "The DevTools panel where you can type JavaScript that runs on the open page." },
      { term: "DOM", def: "The page as the browser holds it in memory: a tree of elements that scripts can read and change." },
      { term: "Event", def: "Something that happens on a page, like a click or a key press. Code can listen for it." },
    ],
    deeper: ["Some pages redraw themselves after every click, so the list you collected earlier may be out of date. If a script stops halfway, find the elements **again** inside the loop, or wait a moment between clicks.", "Only paste code into the console if you understand it. It runs with your login, so a stranger's snippet can do anything you can."],
    quiz: [{ id: "script-a-page-q1", q: "`document.querySelector('.row').remove()` removed only one of 50 rows. Why?", options: ["`remove()` needs a number", "The other rows are protected", "`querySelector` returns only the first match", "The console allows one change at a time"], answer: 2, why: "Use `querySelectorAll('.row')` and loop over the results to reach all of them." }],
  },
];
