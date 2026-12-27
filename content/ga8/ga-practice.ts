import { fromTheGA } from "../ga-make";

/** Week 8: the ideas the GA adds. AI-generated for self-practice, NOT official. It teaches the ideas only: no hints for any GA question. */
export const gaPractice = fromTheGA(8, [
  ["Bug chains", "bug-chains", "A report lists two bugs as “low”: a page that shows other people's **order numbers**, and a form that lets anyone holding an order number **change the address**. What should the team conclude?",
    ["Together they let a stranger redirect someone else's parcel, so fix them soon"], ["Low plus low is still low", "Only the second is a real bug, because an order number by itself is useless to anyone", "They cancel each other out"],
    "The first bug hands over exactly what the second one needs. Ask what each leak lets someone do **next**."],
  ["Research on a budget", "research-agents", "An agent may open only **15 of 900** files to find out why a project was cancelled. What's a good way to work?",
    ["Start from one lead, follow the project number from file to file, and note the source of every claim"], ["Open the 15 longest files", "Open any 15 files, then let the model fill in whatever is missing from what it already knows", "Open files with similar titles and treat them as the same project"],
    "Following a shared reference keeps the budget on one story, and a source for each claim lets someone check it."],
  ["Finding out what they want", "elicitation", "A client says, “Just count the active users.” Which are good next steps? Pick all that apply.",
    ["Ask, “Does someone who logged in once this month count as active?”", "Look for a written definition in their reports"], ["Pick a definition and don't mention it", "Ask, “You mean daily users, right?” and move on", "Build everything first and ask at the end"],
    "“Active” could mean many things. Test one exact idea at a time and look for the document that decides. A leading question mostly gets you a polite yes."],
  ["Rules and solvers", "formal-specs", "A timetable must follow 30 rules. An LLM's timetable looks fine but breaks one. What's a more reliable split of the work?",
    ["The LLM turns the rules into exact constraints, a solver finds the timetable, and you check the rules against the original text"], ["Ask the LLM to be extra careful", "Ask three different LLMs for a timetable, compare them side by side, and pick the one that looks the most convincing", "Let the solver read the client's emails"],
    "Models are good with words, solvers with rules. The weak spot is the translation, so that's the part to check."],
  ["Counting once", "exactly-once", "A payment server keeps the keys of finished payments **in memory**. It restarts, and a client sends an old request again. What happens?",
    ["The payment may go through twice, because the keys are gone"], ["Nothing, because the key protects it", "The client gets the old receipt back, because servers remember every payment", "The network removes the duplicate"],
    "The idea was right, but the memory wasn't. Keep the keys in storage that survives a restart, saved together with the payment."],
  ["Merkle trees", "merkle-trees", "You saved the **root** of a public log last month. Today someone quietly changes an entry from last year. How could you tell?",
    ["The root worked out from last month's entries no longer matches yours"], ["The log becomes longer", "The changed entry turns red", "You can't, unless you saved the whole log"],
    "The root depends on every entry below it. One small saved value is enough to notice a change anywhere."],
  ["The best question", "smart-search", "One of **16** cables is faulty. A test tells you whether the fault is in any group of cables you choose. How many tests do you need if you choose well?",
    ["4"], ["1", "8", "15"],
    "Halve it each time: 16 → 8 → 4 → 2 → 1. Testing one at a time could take 15."],
  ["Smaller models", "tiny-models", "You store a model's weights in **8 bits** instead of 32. What should you expect? Pick all that apply.",
    ["It takes about a quarter of the space", "It may lose a little accuracy, so test it again"], ["It has a quarter as many weights", "It needs to be trained from scratch", "It becomes more accurate"],
    "The number of weights stays the same. Each one is just stored more roughly, so measure what that costs you."],
]);
