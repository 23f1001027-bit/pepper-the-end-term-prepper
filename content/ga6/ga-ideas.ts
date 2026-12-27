import type { Concept } from "../types";

/** Ideas the GA, the projects and the ROE add to Week 6. They have no official list of what they teach, so this is Claude's reading of them. */
export const gaIdeas: Concept[] = [
  {
    id: "night-watch", title: "Getting work done while you sleep", kicker: "it has to run without you",
    color: "blue", visual: "night-watch", tier: "ga", added: true, minutes: 5,
    ga: ["ga6/night-chart", "p2/agent-awake"],
    simple: [
      "Some jobs have to happen when you're not there. There are two ways to do it: run at a **set time** (a schedule), or keep **looking** until something happens (polling).",
      "If you poll, compare two numbers: how often you look, and how long the chance stays open. Look **every 30 minutes** for a door that opens for **12**, and you can walk past it all night. Look more often than the shortest opening and you can't miss it.",
      "Then plan for what stops it: the laptop falls asleep, a login runs out, a pop-up waits for a click. Use a machine that stays awake, sign in beforehand, do a **full rehearsal** while you can still fix things, and leave a log to read in the morning.",
    ],
    remember: ["Look more often than the shortest opening.", "No human around = no logins, no pop-ups, no questions.", "Rehearse the whole job before you go to bed."],
    terms: [
      { term: "Cron", def: "The classic way to say “run this at these times”, like `0 6 * * *` for 6:00 every day." },
      { term: "Polling", def: "Asking again and again: is it ready yet?" },
      { term: "Webhook", def: "The opposite of polling: the other side calls you when something happens." },
      { term: "Unattended", def: "Running with nobody there to help." },
    ],
    deeper: ["Schedules usually use **UTC**, not your local time. 6:00 in India is 00:30 UTC. And free schedulers can start late when they're busy, so don't plan a job for the very last minute.", "Give it limits as well: a cap on spending, a time to stop, and a rule for what to do if it gets stuck. “Stop and write down why” beats trying all night."],
    quiz: [{ id: "night-watch-q1", q: "Results are posted at a random time and stay up for 20 minutes. Which plan can't miss them?", options: ["Check every hour", "Check at midnight", "Check every 30 minutes", "Check every 15 minutes"], answer: 3, why: "15 is less than 20, so at least one check always falls inside the opening." }],
  },
  {
    id: "small-numbers", title: "Surprising, or just small?", kicker: "extremes love tiny groups",
    color: "orange", visual: "small-numbers", tier: "ga", added: true, minutes: 4,
    ga: ["ga6/india-poster"],
    simple: [
      "You sort a table of places and look at the top: “Village X has the highest rate in the country!” Then you look at the bottom, and that's a tiny village too. That isn't a coincidence.",
      "In a **small group**, a few people change everything. One cough among 10 people is 10%. Among 10,000 people, luck evens out. So the highest **and** the lowest rates usually come from the smallest groups.",
      "Before you publish a surprise, ask how many people are behind it. Set a **minimum size**, show the count next to the percentage, and look at another year. If it's still there, you've found something **surprising and true**.",
    ],
    remember: ["Tiny groups top the list and bottom it.", "Show the count next to the percentage.", "Check a surprise twice before you print it."],
    terms: [
      { term: "Rate", def: "How many out of how many, like 6 per 100." },
      { term: "Sample size", def: "How many people or things your number is based on." },
      { term: "Outlier", def: "A value far from the rest. Sometimes a discovery, often a mistake or a small sample." },
    ],
    deeper: ["Look for ordinary reasons too. “This state has more cancer” may partly mean that people there live longer and get tested more. Before you call something a difference between places, ask what **else** is different."],
    quiz: [{ id: "small-numbers-q1", q: "The school with the best average is tiny. So is the one with the worst. What's the most likely reason?", options: ["Averages of small groups swing more", "Small schools are both better and worse", "Someone made up the data", "Big schools hide their results"], answer: 0, why: "With few students, one or two people can pull the average a long way up or down." }],
  },
  {
    id: "tight-brief", title: "Ten seconds, one message", kicker: "small space, big choices",
    color: "pink", visual: "ten-seconds", tier: "ga", added: true, minutes: 4,
    ga: ["ga6/ten-second-ad", "ga6/animation-prompt", "ga6/word-ad", "ga6/word-poster", "ga6/word-animation", "p1/service-pitch", "p1/human-exchange"],
    simple: [
      "A ten-second ad, a one-page pitch, a poster with a single word: these are hard because there's **no room to hide**. You can't say everything, so the real work is choosing what to **leave out**.",
      "Start with one person and one feeling. Who is this for, and what should they do or remember? Then test every line: if I removed this, would that person miss it? If not, it goes.",
      "Use **facts you can back up**. “The best ever” is noise. “Full charge in 8 minutes” is a reason. And check that your message works the way people will really meet it: without sound, on a phone, in a hurry.",
    ],
    remember: ["One audience, one message.", "Specific beats grand.", "If nobody would miss it, cut it."],
    terms: [
      { term: "Brief", def: "The instructions for a piece of work: who it's for, what it must do, what the limits are." },
      { term: "Constraint", def: "A limit you must respect, like 10 seconds or no sound." },
      { term: "Value proposition", def: "Why someone should pick this over doing nothing, in one sentence." },
      { term: "Call to action", def: "The one thing you want people to do next." },
    ],
    deeper: ["Selling to a real person? Offer something small that they **already** want, name a clear price, and make it easy to say yes. Their first question tells you what your message forgot.", "When you ask an AI for an animation, describe what we **see**, second by second: what's on screen, how it moves, when it ends. “Make it engaging” gives it nothing to work with."],
    quiz: [{ id: "tight-brief-q1", q: "Which line belongs in a silent five-second ad for an umbrella?", options: ["“A revolution in rain technology”", "“Founded by four friends in 2019”", "“Folds to the size of your phone”", "“Listen to what our customers say”"], answer: 2, why: "It's concrete, quick to read and easy to show in a picture. The last one needs sound." }],
  },
  {
    id: "overlapping-time", title: "Counting time without counting it twice", kicker: "two devices, one person",
    color: "teal", visual: "overlap-time", tier: "ga", added: true, minutes: 4,
    ga: ["p2/attendance"],
    simple: [
      "How long was someone in a meeting? The log says they joined at 10:00 and left at 10:25, and joined from a laptop from 10:15 to 10:40. Adding 25 and 25 gives 50 minutes. The real answer is **40**, because for ten minutes they were there **twice**.",
      "To count each minute once, **merge** the stays: sort them by start time, walk through them, and join each one to the last if they overlap. Then add up what's left.",
      "The other half of the job is **the rules**. Do very short visits count? What if someone never clicked “leave”? What if they used two names? Write the rules down **before** you calculate, then apply them in the same order for everyone.",
    ],
    remember: ["Sort by start, join what overlaps, then add up.", "Write down the rules first.", "Check one person by hand."],
    terms: [
      { term: "Interval", def: "A stretch of time with a start and an end." },
      { term: "Merge", def: "Turn overlapping intervals into one longer one." },
      { term: "Threshold", def: "The line that decides yes or no, such as “at least 65 minutes”." },
      { term: "Edge case", def: "A rare situation the simple rule didn't think of." },
    ],
    deeper: ["Look hard at people **close to the line**. If a small change in the rules turns “present” into “absent”, explain that instead of hiding it. These are the ones who will ask.", "Names are messy: “Asha R”, “asha.r” and “Asha's iPhone” may be one person. Match on something steady, like an email address, wherever you can."],
    quiz: [{ id: "overlapping-time-q1", q: "Stays: 0–20, 10–30 and 40–50. How many minutes was this person there?", options: ["50", "40", "30", "60"], answer: 1, why: "0–20 and 10–30 join into 0–30. Add 40–50: 30 + 10 = 40." }],
  },
  {
    id: "time-boxing", title: "Which tasks first?", kicker: "marks per minute",
    color: "green", visual: "time-box", tier: "ga", added: true, minutes: 4,
    ga: ["roe/maze"],
    simple: [
      "In a timed exam you often can't finish everything. So the question isn't only “can I do this?” It's “is this the best use of the next ten minutes?”",
      "A handy measure is **marks per minute**. A 10-mark task that takes 5 minutes beats a 30-mark task that takes 30. Do the quick wins first. It settles the nerves too.",
      "Then set a **time limit** for the hard ones. If a task isn't moving when the time is up, save what you have and go on. You can come back. Nobody can give you back the time you spent being stubborn.",
    ],
    remember: ["Read everything before you start anything.", "Quick wins first, then the big one.", "Set a time to give up, and stick to it."],
    terms: [
      { term: "Timebox", def: "A fixed amount of time for a task. When it's over, you stop and decide again." },
      { term: "Greedy", def: "Always taking the best-looking option next. Quick, and usually good, but not always perfect." },
      { term: "Knapsack problem", def: "The classic puzzle: fit the most value into a limited space." },
      { term: "Sunk cost", def: "Time already spent. It's gone either way, so it shouldn't decide what you do next." },
    ],
    deeper: ["Picking by marks per minute isn't always perfect, because tasks don't always fit the time left. Near the end, check whether a slightly “worse” task **fills the gap** better."],
    quiz: [{ id: "time-boxing-q1", q: "10 minutes left. Task A: 6 marks in 10 minutes. B: 4 marks in 4. C: 3 marks in 5. What gives you the most?", options: ["A, it has the most marks", "Only B, then check it", "B and C together", "A bit of each"], answer: 2, why: "B and C take 9 minutes and earn 7 marks. A uses all 10 for 6." }],
  },
];
