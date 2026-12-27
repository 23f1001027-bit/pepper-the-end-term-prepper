import type { Concept } from "../types";

/** Ideas the GA and the projects add to Week 5. They have no official list of what they teach, so this is Claude's reading of them. */
export const gaIdeas: Concept[] = [
  {
    id: "model-agreement", title: "Do two embedding models agree?", kicker: "same question, different answers",
    color: "blue", visual: "model-overlap", tier: "ga", added: true, minutes: 4,
    ga: ["ga5/embedding-agreement"],
    simple: [
      "In Week 3, an embedding model turned text into numbers so that similar things sit close together. But “similar” is something each model **learned in its own way**. Give two models the same search and they may bring back different results.",
      "An easy way to compare them is **overlap at k**. Take the top k results from each and count how many appear in **both** lists. Average that over many questions, and you know how differently they see your documents.",
      "Be careful with what it proves. High overlap means the models **agree**, not that they're **right**. To know which one is better, you still need some questions with known answers.",
    ],
    remember: ["Overlap@k = shared results among the top k.", "Average over many questions, not one.", "Agreeing isn't the same as being right."],
    terms: [
      { term: "Top k", def: "The k best results: top 5 means the first five." },
      { term: "Jaccard", def: "Shared items divided by all the different items in both lists. 1 means identical, 0 means nothing in common." },
      { term: "Benchmark", def: "A fixed set of questions with known answers, used to compare systems fairly." },
    ],
    deeper: ["You can't mix vectors from two models in one index. Their numbers live in different spaces, so distances between them mean nothing. Switching models means embedding **everything** again."],
    quiz: [{ id: "model-agreement-q1", q: "Two models share 4 of their top 5 results for a question. What do you know?", options: ["Both are very accurate", "They mostly agree on this question", "One was copied from the other", "The fifth result is wrong"], answer: 1, why: "Overlap measures agreement. Whether the results are good is a separate question." }],
  },
  {
    id: "object-tracking", title: "Tracking: is that the same ball?", kicker: "joining the dots over time",
    color: "teal", visual: "ball-track", tier: "ga", added: true, minutes: 4,
    ga: ["ga5/ball-tracker"],
    simple: [
      "A video is a pile of still pictures. Finding a ball in one picture is **detection**. Knowing that it's the **same** ball as in the last picture is **tracking**.",
      "The simplest rule is “the nearest one is probably the same one”. That works while things move only a little between frames. Skip too many frames, or let two similar objects cross, and the tracker can **swap** them without noticing.",
      "Better trackers use motion. If the ball was moving right, look **further right**. When it disappears behind something, keep guessing for a moment before giving up.",
    ],
    remember: ["Detection finds it. Tracking follows it.", "Fewer frames = less work, but more mix-ups.", "Predict where it should be, then look there."],
    terms: [
      { term: "Frame", def: "One still picture from a video. 30 per second is common." },
      { term: "Identity switch", def: "The tracker starts following the wrong object and believes that nothing happened." },
      { term: "Occlusion", def: "Something blocks the view of what you're following." },
      { term: "Kalman filter", def: "A classic method that mixes a prediction with a noisy measurement to get a better estimate." },
    ],
    deeper: ["Choose the number of frames by the **fastest** thing you need to catch, not by habit. If something important lasts a third of a second, one frame per second will usually miss it."],
    quiz: [{ id: "object-tracking-q1", q: "Two identical cups are shuffled, and an AI that looks at 1 frame per second loses track. What helps first?", options: ["A longer prompt that asks it to be careful", "A more colourful table", "A bigger font", "Looking at more frames per second"], answer: 3, why: "With more frames, each cup moves only a little between looks, so it's much easier to tell which is which." }],
  },
  {
    id: "action-gate", title: "A gate before every action", kicker: "allow, ask or block",
    color: "red", visual: "safety-gate", tier: "ga", added: true, minutes: 4,
    ga: ["ga5/safety-router"],
    simple: [
      "An agent suggests an action. Who decides whether it happens? If the answer is “the agent”, one bad prompt is enough for a disaster. So put a **gate** in between: a small piece of code that looks at every action first.",
      "It asks three things. Is this **part of the job**? Is this tool **on the list**, used within its limits? And can it be **undone**? Then it picks one of three answers: **allow**, **ask a person**, or **block**.",
      "Watch out for **scope drift**. Each step looks reasonable, but step by step the agent wanders from “find a hotel” to “email my contacts”. Compare every action with the **original job**, not with the previous step.",
    ],
    remember: ["Every action passes the gate, no exceptions.", "Harmless → allow. Hard to undo → ask. Off the job → block.", "Compare with the original job, not the last step."],
    terms: [
      { term: "Router", def: "Code that looks at something and sends it to the right place." },
      { term: "Allowlist", def: "The list of what's permitted. Everything else is refused." },
      { term: "Scope drift", def: "Slowly moving away from the task you were given." },
      { term: "Fail closed", def: "If the check itself breaks, say no." },
    ],
    deeper: ["Asking about **everything** is a failure too. After fifty pop-ups, people tap yes without reading. Save the question for actions that are risky and rare, and show exactly what will happen."],
    quiz: [{ id: "action-gate-q1", q: "An agent hired to summarise reports wants to delete old ones “to keep things tidy”. What should the gate say?", options: ["Block", "Allow, tidy is good", "Allow, but only on weekends", "Let the agent decide"], answer: 0, why: "Deleting isn't part of summarising, and it's hard to undo." }],
  },
  {
    id: "forecast-ranges", title: "Forecasting with a range", kicker: "how sure are you?",
    color: "green", visual: "forecast-band", tier: "ga", added: true, minutes: 5,
    ga: ["p1/cost-forecast", "p2/participation-1", "p2/participation-2", "p2/participation-3"],
    simple: [
      "“It will cost ₹4,000” is almost sure to be wrong. “Between ₹3,500 and ₹4,500” can be right. A useful forecast has two parts: your **best guess**, and an honest **range** around it.",
      "How wide should the range be? Look at **how far off** guesses like yours were before. If a narrow range earns more but misses more often, don't pick the one that feels brave. Pick the one with the best **chance × reward**.",
      "And update it. When new data arrives, uncertainty usually shrinks. Early on, simple beats clever: start from what happened **last time**, then adjust for what's different now.",
    ],
    remember: ["A forecast = best guess + range.", "Past misses tell you how wide to go.", "New information? Forecast again."],
    terms: [
      { term: "Prediction interval", def: "A range that should contain the real value a stated share of the time, such as 80%." },
      { term: "Base rate", def: "What usually happens in cases like this one." },
      { term: "Baseline", def: "A very simple forecast, like “same as last time”. If you can't beat it, use it." },
      { term: "Coverage", def: "How often your ranges really did contain the answer." },
    ],
    deeper: ["Check your own honesty. If you gave ten “80% sure” ranges, about eight should have been right. If only four were, your ranges are too narrow. Almost everyone's are, at first.", "Money adds up in the same way. Write each cost as amount × price, give the shaky ones a range, and find the one that moves the total most. That's the number worth checking."],
    quiz: [{ id: "forecast-ranges-q1", q: "Range A is right 90% of the time and pays 5 marks. Range B is right 40% of the time and pays 10. Which is the better bet?", options: ["B: it pays double, so half the wins are enough", "They're equal", "A: it earns 4.5 on average, B only 4", "You can't compare them"], answer: 2, why: "Multiply chance by reward: 0.9 × 5 = 4.5, and 0.4 × 10 = 4." }],
  },
  {
    id: "honest-splits", title: "Test on people it has never met", kicker: "who's in the test set?",
    color: "lilac", visual: "split-people", tier: "ga", added: true, minutes: 4,
    ga: ["p1/face-expressions", "p1/expression-classifier", "p1/air-ink", "p1/invisible-ink"],
    simple: [
      "To know whether a model has learned something, you test it on examples it hasn't seen. But “hasn't seen” is trickier than it sounds. If Asha's happy photo is in training and Asha's sad photo is in the test, the model has already met **Asha**.",
      "It may be recognising the **person**, the room or the lighting instead of the expression. That's called **leakage**: clues from the training data slip into the test. The score looks great, then drops as soon as a stranger turns up.",
      "The fix is to split by **group**: all of a person's photos go on one side. Do the same for anything that belongs together: strokes by the same writer, frames of the same video, records of the same patient.",
    ],
    remember: ["Split by person, not by photo.", "A score that's too good may be leakage.", "Variety beats volume: more people, more rooms, more light."],
    terms: [
      { term: "Train / test split", def: "Some examples teach the model, others only check it." },
      { term: "Leakage", def: "Information from the test sneaks into training, so the score flatters the model." },
      { term: "Generalise", def: "Work well on new cases, not just the ones it practised on." },
      { term: "Class balance", def: "Having a similar number of examples for each answer." },
    ],
    deeper: ["If 9 out of 10 photos are happy, a model that always says “happy” scores 90% and has learned nothing. Look at the results **for each class**, not only the overall number.", "Need examples of real people? Ask first, say what the pictures are for, and delete them when someone changes their mind."],
    quiz: [{ id: "honest-splits-q1", q: "A handwriting model scores 97% in testing and 60% for new students. The test used other pages by the same writers. What went wrong?", options: ["The new students write badly, and nobody can read their work", "The test shared its writers with the training data", "97% was a typing mistake", "The model needs more pages by the same writers"], answer: 1, why: "It learned those writers' hands. Keep each writer entirely in training or entirely in the test." }],
  },
];
