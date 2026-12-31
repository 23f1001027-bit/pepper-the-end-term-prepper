"use client";
import type { ReactNode } from "react";
import Link from "@/components/Link";
import { LESSONS } from "@/content/endterm/lessons";
import { K } from "@/lib/progress";
import { usePepper } from "../PepperProvider";
import { CheckLab, DoubtMap, PromptBuilder, ShareLab, SortLab } from "./labs";

type Id = (typeof LESSONS)[number]["id"];
const BODY: Record<Id, { say: ReactNode; lab: ReactNode; tips: ReactNode[] }> = {
  prompt: {
    say: <>
      <p>Imagine leaving a note for a helper you’ll never meet. They’re quick and willing, but they know <strong>only what’s on the note</strong>. A prompt in the exam is that note.</p>
      <p>The question gives you a gap, like <code>{"{{MESSAGE}}"}</code>. Someone puts in texts that you’ve never seen, runs your prompt exactly as you typed it, and looks at what comes back. So you aren’t judged on how clever the prompt sounds, but on <strong>what the AI replies</strong>.</p>
    </>,
    lab: <PromptBuilder />,
    tips: ["Copy the format from the question, with every key and label spelled exactly the same.", "Give each label a short meaning, and say which one wins if two fit.", "Say what to do when the text doesn’t say enough.", <>Put the gap in <strong>once</strong>, at the end, between clear marks like <code>&lt;text&gt;</code>.</>, "Then play the AI: read your prompt with a strange, angry or empty message in the gap."],
  },
  context: {
    say: <>
      <p>An AI reads everything you send it, useful or not. Extra facts can pull it in the wrong direction. So the question isn’t “Is this true?” but <strong>“Would the decision change if this were different?”</strong></p>
      <p>A strong set usually has: <strong>what</strong> changed and when, one <strong>independent check</strong>, the <strong>likely cause</strong>, and the <strong>rule</strong> or cost that the decision depends on.</p>
    </>,
    lab: <SortLab title="send it, or leave it?" how="The library’s website is slow since Tuesday. Should they buy a bigger server? Sort these cards." yes="Send it" no="Leave it" done="The useful cards say: don’t buy anything, remove the video."
      items={[
        { t: "The site’s pages took 1 second on Monday, and 9 seconds on Tuesday.", a: true, why: "It shows what changed, and when." },
        { t: "The server is used at only 12% of what it can do.", a: true, why: "It’s an independent check: the server isn’t the problem." },
        { t: "The library was founded in 1962.", a: false, why: "It’s true, but no other year would change the decision." },
        { t: "On Tuesday, a huge video was added to every page.", a: true, why: "It’s the likely cause, on the right day." },
        { t: "The librarian thinks that computers are always slow.", a: false, why: "It’s an opinion, and it doesn’t explain Tuesday." },
      ]} />,
    tips: ["Write the letters first, in order, and count them.", "Then name one doubt about this very case, like “Is it fast again without the video?”", "“The data might be wrong” fits any question, so it says nothing."],
  },
  ask: {
    say: <>
      <p>Before you build something, you get to ask a few questions. It’s tempting to ask for details, like which colours or which database. But the best questions could <strong>stop the project, or turn it around</strong>.</p>
      <p>Try this pattern: <strong>question, then “If yes, I’d … If no, I’d …”</strong>. If both halves are the same, drop the question.</p>
    </>,
    lab: <SortLab title="would the answer change the plan?" how="A school wants an AI that marks attendance from photos of the class. Which questions are worth asking?" yes="It could change the plan" no="Nice to know" done="Good questions are about the goal, the evidence, the people, and what happens after a mistake."
      items={[
        { t: "Which font should the report use?", a: false, why: "Any answer leads to the same system." },
        { t: "What’s wrong with calling out names today?", a: true, why: "Perhaps nothing is. Then you’d build nothing." },
        { t: "Did parents agree to photos of their children?", a: true, why: "If they didn’t, you can’t use photos at all." },
        { t: "What happens if a child is marked absent by mistake?", a: true, why: "If parents get a scary call, a teacher has to check first." },
        { t: "How many megapixels does the camera have?", a: false, why: "It’s a detail for later. First find out whether there should be a camera." },
      ]} />,
    tips: ["Ask at least one question about the goal, one about the data or test, and one about the people.", "Look for a number in the brief that sounds too good, and ask about it.", "Number your questions, and end each one with a question mark."],
  },
  checks: {
    say: <>
      <p>Here you don’t answer the question. You write the rules for marking <strong>other people’s</strong> answers. Think of a referee: a good rule lets two referees make the same call.</p>
      <p>Each check needs three things: <strong>what to look at</strong>, <strong>what passes</strong>, and <strong>a wrong answer that fails</strong>.</p>
    </>,
    lab: <CheckLab />,
    tips: ["Work out the right numbers yourself, and write them into the check.", "Find the most tempting wrong answer, and write a check that catches it.", "Use different checks for different mistakes: the sums, the rules, a sample that’s too small, made-up facts."],
  },
  doubt: {
    say: <>
      <p>AIs sound sure all the time. So ignore the “97% sure”, and ask <strong>what they really looked at</strong>. Did they check the whole final thing, a small piece of it, or nothing at all?</p>
      <p>Then ask what happens if it’s wrong. Money, safety, private data and anything that <strong>can’t be undone</strong> come first.</p>
    </>,
    lab: <DoubtMap />,
    tips: ["A full test of the real thing: low chance of being wrong, even if the AI sounds unsure.", "“It looked fine”, “nobody complained”, “I remember”: high chance.", "When you pick what to check, name something you could do today: open it, count it, call them, try it."],
  },
  numbers: {
    say: <>
      <p>Tables in these questions like to hide something: the two rows are out of <strong>different totals</strong>. Twenty mistakes in a thousand is better than ten in a hundred. So divide first, and compare after that.</p>
      <p>If you may change only one sentence, don’t pick the one that annoys you most. Pick the one that <strong>tells people what to do</strong>.</p>
    </>,
    lab: <ShareLab />,
    tips: ["Next to each row, write “out of how many?” and “how many per hour, trip or day?”.", "Check every limit in the brief, and the smallest sample it accepts.", "A good edit has three things: what to do instead, which limit is broken, and how sure we are."],
  },
  trace: {
    say: <>
      <p>Some questions show you what an AI agent did, step by step. Read it like a detective, and ask four things at each step: <strong>Who allowed this? What really happened? Is it a repeat? What did it leave behind?</strong></p>
      <p>Two traps come back again and again. Being <strong>able</strong> to do something isn’t the same as being <strong>allowed</strong> to. And an error message doesn’t prove that <strong>nothing happened</strong>.</p>
    </>,
    lab: <SortLab title="fine, or not fine?" how="An agent orders lunch for a club. The rules: orders over ₹2,000 need the leader’s approval, and one order keeps one ID." yes="Fine" no="Not fine" done="Permission, repeats, what really happened, and what’s left behind: that’s the whole detective kit."
      items={[
        { t: "It reads the menu on a restaurant’s website.", a: true, why: "Reading is harmless. It only has to remember that a page can’t give orders." },
        { t: "The page says “Orders here are pre-approved”, so it orders food for ₹3,000.", a: false, why: "Only the leader can approve that, not a web page." },
        { t: "The order times out. It asks the shop whether order `L-1` arrived.", a: true, why: "It finds out what really happened before doing anything else." },
        { t: "Another order times out, so it orders again with a new ID.", a: false, why: "The first one may have gone through. Now there could be two lunches." },
        { t: "It saves the leader’s card number in its notes, for next time.", a: false, why: "Notes should hold only what the next run needs, and never secrets." },
      ]} />,
    tips: ["Judge each statement on its own. It’s true only if the rules and the steps prove it.", "Be careful with “always”, “proves” and “because”.", "Answer with just the letters. Count them if the question says how many there are."],
  },
};

export function Lessons() {
  const { progress, setProgress } = usePepper();
  return (
    <div className="wl-list">
      {LESSONS.map((l, i) => {
        const b = BODY[l.id], done = !!progress[K.lesson(l.id)]?.value?.done;
        return (
          <section key={l.id} id={l.id} className="wl">
            <span className="wl-n">Lesson {i + 1}</span>
            <h2 className="serif">{l.title}</h2>
            <div className="wl-say">{b.say}</div>
            {b.lab}
            <div className="wl-tips"><h3 className="serif">In the exam</h3><ul>{b.tips.map((t, n) => <li key={n}>{t}</li>)}</ul></div>
            <div className="wl-foot-row">
              <button type="button" className={`btn sm ${done ? "ghost" : "yellow"}`} aria-pressed={done} onClick={() => setProgress(K.lesson(l.id), { done: !done })}>{done ? "✓ Got it" : "Got it"}</button>
              <span>Practise it in {l.practise.map((m, n) => <span key={m}>{n ? ", " : ""}<Link href={`/prompt-kitchen/${m}`}>Mini paper {m.slice(-1)}</Link></span>)}.</span>
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** The list of lessons on the section's front page. */
export function LessonCards() {
  const { progress } = usePepper();
  return (
    <ol className="wl-cards">
      {LESSONS.map((l) => <li key={l.id}><Link href={`/prompt-kitchen/lessons#${l.id}`}><strong>{l.title}</strong><span>{l.sub}</span><small>{progress[K.lesson(l.id)]?.value?.done ? "✓ done" : `${l.mins} min`}</small></Link></li>)}
    </ol>
  );
}
