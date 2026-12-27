import type { GALens } from "../types";
import { L } from "../lens";

/**
 * Seven of these questions come with an official "What you are learning" note. For those, `official` is the question's
 * id on the exam page and both points are that note in simpler words; the examples are Claude's.
 * The other three have no note, so they're Claude's guesses like in every other week.
 */
const official = (id: string, lens: GALens): GALens => ({ ...lens, official: { id, note: "What you are learning" } });

export const lenses: Record<string, GALens> = {
  "burn-notice": official("q-burn-notice-server", L(
    "A break-in is usually several small, dull mistakes joined together, not one spectacular hack. Doing it step by step shows you how they join up.",
    "A page that shows you other people's orders, plus a tool that opens any link it's given: each looks minor, until one hands you what the other needs.",
    "A flaw that seems harmless alone can be serious next to another one. Missing access checks and servers that fetch links for you make each other worse.",
    "A team fixes a “low priority” bug after a tester shows it was the first step towards the customer database.",
  )),
  "phish-desk": L(
    "Judging whether a message is a scam means weighing several clues, not trusting how official it looks.",
    "A message that looks like it's from your bank, but its link goes to a completely different website.",
    "Companies sort reported messages in bulk, so the checks have to run as code, and wrong calls cost you both ways.",
    "A security team's script holds back a fake invoice, but lets the real one from the same supplier through.",
  ),
  "deep-research": official("q-deep-research-server", L(
    "Real research is too big to read or paste in all at once. You choose what to open, follow the detail that links one source to the next, and say where each claim came from.",
    "Following one project number from memo to memo, instead of opening every memo in the folder.",
    "A good research agent works the same way: it reads selectively, compares sources and backs up its claims, rather than stuffing everything into one prompt and hoping.",
    "An agent checking a supplier opens 12 useful files out of 3,000, and links each finding to the file it came from.",
  )),
  formaliser: official("q-formaliser-gauntlet-server", L(
    "Getting an answer is the easy part now. The rare skill is stating the problem exactly and checking the result. A model can read the messy brief, but a solver makes sure the answer follows the rules it was given.",
    "“At most three” and “exactly three” sound close, but they lead to different timetables.",
    "One rule written down wrongly can cost a company a fortune, so the proof that every rule was followed matters as much as the plan itself.",
    "A hospital lets a model turn its rota rules into constraints, and a solver then builds a rota that breaks none of them.",
  )),
  "spec-game": official("q-spec-game-server", L(
    "An agent can build almost anything once it's clear what's wanted. Finding that out from a vague person who contradicts themselves is the hard bit, so make every question test a specific idea.",
    "Asking “should refunds be subtracted from the total?” instead of “tell me everything about the report”.",
    "Experienced engineers don't stop at a casual answer. They find the document that actually decides it, like a policy or a contract, and check against that.",
    "A manager says “monthly is fine”, but the signed contract says weekly, so the team builds weekly.",
  )),
  "durable-ledger": official("q-durable-resume-server", L(
    "Networks retry, programs crash and messages arrive twice. Give each request its own key and keep a lasting record of the ones you've handled, so a repeat changes nothing.",
    "You tap “Pay” twice on bad Wi-Fi. Both taps carry the same key, so you pay once.",
    "Reliable payment systems and agents depend on this. They plan for repeats instead of hoping there won't be any.",
    "An agent crashes halfway through booking a flight, restarts, and doesn't book a second seat.",
  )),
  "merkle-vault": official("q-merkle-vault-server", L(
    "A Merkle tree lets you prove something is in a log using just a few hashes, without having to trust whoever runs it. Change an old entry and the hashes stop matching.",
    "Checking one entry in a log of a million takes about 20 hashes, not a million.",
    "The same idea sits under everyday tools: git's commit names, blockchains, and the public logs that help catch website certificates issued by mistake.",
    "A company spots a certificate for its website that it never asked for, because it showed up in a public log.",
  )),
  codebreaker: official("q-codebreaker-server", L(
    "Keep a list of every answer that still fits the clues, then ask the question that should shrink the list the most.",
    "In “guess my number from 1 to 100”, starting with 50 rules out half, whatever the reply.",
    "Choosing the most useful next question is also how decision trees work, how models pick which examples to have labelled, and how good experiments are planned.",
    "A support bot asks “does it happen on Wi-Fi too?” first, because either answer rules out half the causes.",
  )),
  "video-finder": L(
    "A small model does well when its instructions are short and the searching is mostly done for it.",
    "Handing someone a five-step recipe card instead of a whole cookbook.",
    "Good preparation, like a tidy search index and clear steps, can let a small, cheap model do a job you'd expect to need a big one.",
    "A company's help bot runs on a small model, because a search service hands it the right paragraph each time.",
  ),
  "tiniest-brain": L(
    "Models often store far more detail than they need. You can shrink one a lot, as long as you measure accuracy each time.",
    "Storing each weight in 2 bits instead of 32 makes it 16 times smaller, and then you check it still reads your letters.",
    "Small models can run on cheap devices, offline, without sending anyone's data away.",
    "A postal scanner reads handwritten PIN codes on a tiny chip, with no internet.",
  ),
};
