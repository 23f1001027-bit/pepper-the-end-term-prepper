import type { Concept } from "../types";

/** Ideas the GA adds to Week 3. The GA has no official list of what it teaches, so this is Claude's reading of it. */
export const gaIdeas: Concept[] = [
  {
    id: "approvals", title: "Does this approval cover this action?", kicker: "yes to that isn't yes to this",
    color: "green", visual: "approval-match", tier: "ga", added: true, minutes: 4,
    ga: ["ga3/mailroom-agent", "ga3/invoice-agent", "p1/missing-invoice"],
    simple: [
      "Good agents ask before they do something risky, like paying a bill or sending an email. But an approval isn't a magic word. It covers **one specific thing**: this person, this amount, until this date, this many times.",
      "So before acting, compare the action with the approval **detail by detail**. A similar company name, a slightly bigger amount or an expired date all mean the same thing: **stop and ask again**.",
      "Check who said yes, too. The approver must have the right to approve that. A message claiming “the manager already agreed” is only a claim until you find the approval in a place the sender can't edit.",
    ],
    remember: ["Match who, what, how much, when and how often.", "Close enough isn't enough.", "Write down that you acted, so a retry can't do it twice."],
    terms: [
      { term: "Scope", def: "What a permission covers, and just as important, what it doesn't." },
      { term: "Least privilege", def: "Give only the access the job needs, nothing extra." },
      { term: "Audit trail", def: "A record of who approved what, and what was done." },
      { term: "Reconcile", def: "Compare two records of the same thing, like an invoice and an order, and explain every difference." },
    ],
    deeper: ["A crash halfway is the hard case. Did the payment go through before the agent stopped? Don't guess: look it up using the payment's own ID. If it's there, skip it. If not, send it with the **same** ID, so the bank can spot a repeat."],
    quiz: [{ id: "approvals-q1", q: "Approved: “Send the report to priya@college.in”. The agent is now asked to send it to priya@colleqe.in. What should it do?", options: ["Send it, since the name is right and it's only one letter", "Send it and mention the typo", "Delete the report", "Stop and check, because the address is different"], answer: 3, why: "Look closely: a `q` instead of a `g`. That's a different address, so the approval doesn't cover it." }],
  },
  {
    id: "diagnose-first", title: "Diagnose first, then fix", kicker: "look before you touch",
    color: "red", visual: "diagnose", tier: "ga", added: true, minutes: 4,
    ga: ["ga3/incident-agent"],
    simple: [
      "When something breaks, it's tempting to try things: restart it, clear it, reinstall it. Sometimes that works. It also **destroys the clues** and can make things worse.",
      "Work like a detective instead. List the possible causes, then ask the question that **rules out the most**. Reading logs, checking disk space and asking “what changed just before?” are all safe, because looking changes nothing.",
      "Once the evidence points to one cause, make **one** change. Then check that the problem is really gone before you say so. “I ran the fix” isn't the same as “it's fixed”.",
    ],
    remember: ["Look first: reading changes nothing.", "Ask the question that rules out the most.", "One change at a time, then check it worked."],
    terms: [
      { term: "Hypothesis", def: "A guess you can test: “if the disk is full, then…”" },
      { term: "Rollback", def: "Going back to the last version that worked." },
      { term: "Incident", def: "Something is broken for users right now." },
      { term: "Root cause", def: "The reason underneath, not just the symptom on top." },
    ],
    deeper: ["Agents need this rule even more than people. Give them read-only tools for the first part, a small budget of checks, and make the risky tools need a reason: “which evidence points to this fix?”"],
    quiz: [{ id: "diagnose-first-q1", q: "A website started failing at 14:05. What's the most useful first question?", options: ["Can we buy a bigger server?", "What changed shortly before 14:05?", "Who wrote this code?", "Shall we reinstall everything, to be on the safe side?"], answer: 1, why: "Most sudden failures follow a change. It's quick to check, and it doesn't touch anything." }],
  },
  {
    id: "landmarks", title: "Landmarks: teaching a computer where the nose is", kicker: "pictures into points",
    color: "lilac", visual: "morph-points", tier: "ga", added: true, minutes: 5,
    ga: ["ga3/face-3d", "ga3/face-morph-video", "ga3/face-morph-rank", "roe/fingerspell", "roe/air-guitar", "roe/star-selfie"],
    simple: [
      "To a computer, a photo is just coloured dots. **Landmark** models add meaning: they find points like the corner of an eye or the tip of a finger and give you their positions. A hand becomes 21 points, and a face several hundred.",
      "Points are much easier to work with than pixels. Is the thumb touching the finger? Measure the distance. Is the person strumming? Watch one point move up and down. Which letter is this hand making? Compare where the fingertips are.",
      "They also let you **match** pictures. To morph one face into another, first tell the computer that this eye goes with that eye. Move each point towards its partner while the colours blend. Without the matching, you only get two ghosts.",
    ],
    remember: ["Landmarks turn a picture into a short list of points.", "Measure distances relative to size, so near and far look the same.", "Match first, blend second."],
    terms: [
      { term: "Landmark", def: "A point with a meaning that can be found on every hand or face." },
      { term: "Correspondence", def: "Knowing which point in one picture matches which point in another." },
      { term: "Warp", def: "Bend a picture so that chosen points land in new places." },
      { term: "Depth", def: "How far something is from the camera. With it, a flat photo can become a 3D shape." },
    ],
    deeper: ["A hand close to the camera has bigger distances than one far away. Divide by something that grows along with it, such as the width of the palm, and the same rule works for both.", "One frame can be wrong. For live video, wait until several frames in a row agree before you react."],
    quiz: [{ id: "landmarks-q1", q: "A gesture app works close to the camera, but fails when the person steps back. What's the likely fix?", options: ["Ask people to stand still", "Use a brighter colour", "Compare distances to the size of the hand, not in pixels", "Add more letters"], answer: 2, why: "Every distance shrinks when the hand is further away. Ratios stay the same." }],
  },
];
