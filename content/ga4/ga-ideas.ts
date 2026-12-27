import type { Concept } from "../types";

/** Ideas the GA adds to Week 4. The GA has no official list of what it teaches, so this is Claude's reading of it. */
export const gaIdeas: Concept[] = [
  {
    id: "pairwise-judging", title: "Which of these two is better?", kicker: "comparing beats scoring",
    color: "pink", visual: "pairwise", tier: "ga", added: true, minutes: 4,
    ga: ["ga4/face-review", "ga5/poster-review", "ga6/singing-review", "ga6/card-review", "roe/funny-singing"],
    simple: [
      "Ask ten people to score a poster out of 10 and you'll get ten private scales. One person's 5 is another's 8. If different judges saw different posters, the averages mostly tell you **who got the kind judge**.",
      "Now ask, “Which of these two is better?” Kind and harsh judges can finally agree, because the question no longer depends on their scale. That's a **pairwise comparison**.",
      "With enough comparisons, you can build a ranking: count how often each one wins, or use a rating that gives **more credit for beating strong ones**. Chess ratings work like this, and so do leaderboards where people vote between two chatbots.",
    ],
    remember: ["Scores depend on the judge. Comparisons depend much less.", "Beating a strong one should count for more.", "A handful of votes isn't a ranking yet."],
    terms: [
      { term: "Pairwise", def: "Two at a time." },
      { term: "Calibration", def: "How well a judge's scores match what they're supposed to mean, and match other judges." },
      { term: "Elo / Bradley–Terry", def: "Methods that turn lots of wins and losses into one rating for each item." },
      { term: "Rubric", def: "A written list of what to look for, so that judges look for the same things." },
    ],
    deeper: ["Comparisons have their own trap: people and LLMs often lean towards whichever comes **first**. Swap the order for half the comparisons, or ask twice with the order reversed.", "When you review other people's work, say **why** one is better. A reason helps the maker, and it keeps you honest."],
    quiz: [{ id: "pairwise-judging-q1", q: "An LLM judge compares pairs of answers and picks the first one 80% of the time. What should you do?", options: ["Trust it, the first ones must be better", "Ask it for scores out of 100", "Use a longer prompt", "Swap the order and check that the same answer still wins"], answer: 3, why: "If the winner changes with the order, the judge is voting for the position, not for the answer." }],
  },
  {
    id: "shared-pot", title: "The shared pot: good for me, bad for us", kicker: "why everyone can lose",
    color: "orange", visual: "shared-pot", tier: "ga", added: true, minutes: 4,
    ga: ["ga4/food-court", "p2/split-marks"],
    simple: [
      "Some choices pull in two directions. Taking a bit more is best for **you**, whatever the others do. But if **everyone** thinks like that, everyone ends up worse off. That's a **social dilemma**.",
      "Playing **once** makes grabbing tempting. Playing **again and again** changes things: people remember. Being fair now earns fairness later, and a quick win can start a war that both sides lose.",
      "So a good strategy is usually **friendly but not a pushover**: start fair, respond when someone takes advantage, and be ready to make peace. Before you choose, find out how many rounds there are, and what the others can see.",
    ],
    remember: ["Best for each isn't always best for all.", "Repeated games reward trust.", "Start fair, notice cheating, forgive."],
    terms: [
      { term: "Payoff", def: "What you get for each combination of choices." },
      { term: "Tit for tat", def: "Start by cooperating, then copy what the other side did last time." },
      { term: "Free rider", def: "Someone who enjoys the shared result without doing their share." },
      { term: "Commons", def: "Something everyone can use and anyone can use up, like a fishing lake." },
    ],
    deeper: ["If you know which round is the **last**, the reason to be nice disappears at the end, and clever players start to defect early. That's why real groups add rules, reputation or an agreement written down in advance."],
    quiz: [{ id: "shared-pot-q1", q: "Two stalls keep cutting prices to win customers from each other, until both lose money. What kind of problem is this?", options: ["A social dilemma", "A sampling error", "A caching problem", "Simple bad luck"], answer: 0, why: "Each cut made sense for one stall, but together the cuts left both worse off." }],
  },
  {
    id: "one-story", title: "One chart, one story", kicker: "the three-second test",
    color: "yellow", visual: "one-story", tier: "ga", added: true, minutes: 4,
    ga: ["ga4/time-use-poster", "ga5/poster-review", "p1/picture-story"],
    simple: [
      "People glance at a chart for a few seconds. If they have to work out what matters, most won't bother. So choose **one thing** you want them to remember, and build everything around it.",
      "Put the finding **in the title**: “Women do three times as much housework as men” beats “Time use by gender”. Then help the eye: sort the bars, colour only the ones that matter, and remove whatever doesn't support the point.",
      "Honest charts can be striking too. Start bars at zero, name your source, and don't leave out the number that spoils the story. A great poster is both **surprising and true**.",
    ],
    remember: ["The title says the finding, not the topic.", "One bright colour, the rest quiet.", "Name the source, and keep it honest."],
    terms: [
      { term: "Takeaway", def: "The one sentence a reader should still remember tomorrow." },
      { term: "Annotation", def: "A short note on the chart itself, next to the thing it explains." },
      { term: "Hierarchy", def: "Making the most important thing the easiest to see, by size, place or colour." },
    ],
    deeper: ["Test it on someone. Show it for three seconds, take it away, and ask what it said. If they describe the **topic** instead of the **finding**, the design isn't done.", "The same goes for a story told in pictures: each frame should move it along, and a reader should be able to follow it with the captions covered."],
    quiz: [{ id: "one-story-q1", q: "Which title would work best on a poster?", options: ["“Water usage data, 2020–2026”", "“Figure 1”", "“Hostel B uses twice as much water as any other”", "“An analysis of hostels and water”"], answer: 2, why: "It says what was found. The other three only name the topic." }],
  },
];
