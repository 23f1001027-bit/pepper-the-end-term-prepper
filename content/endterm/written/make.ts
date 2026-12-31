import { SOURCES } from "../../sources";
import type { Rich } from "../../types";
import { TASKS, isLow, isPriority } from "../tasks";
import type { Block, Check, Claim, ETWritten, PromptCase, TaskKind } from "../types";

type Point = [m: number, text: Rich];
type Base = { id: string; at: `${string}/${string}`; topic: string; takeaway: Rich };
type Body = { setup: Block[]; task: Block[]; model: Block[]; notes?: Block[]; points: Point[]; check: Check };
const base = (kind: TaskKind, { id, at, topic, takeaway }: Base) => {
  const [week, concept] = at.split("/");
  return { id, topic, takeaway, type: "text" as const, kind, marks: TASKS[kind].marks, words: TASKS[kind].words, week, concept, sources: SOURCES[week][concept] };
};
/** Marked by the student, against points that add up to the question's marks. */
const open = (kind: TaskKind, q: Base, b: Body): ETWritten => ({ ...base(kind, q), ...b, points: b.points.map(([m, text]) => ({ m, text })) });
const L = "ABCDEFGHIJKL";
const and = (ids: string[]) => (ids.length > 1 ? `${ids.slice(0, -1).join(", ")} and ${ids[ids.length - 1]}` : ids[0]);

/** Write a prompt. Each key is either a list of allowed labels with meanings, or a sentence that says what goes there. */
export const prompt = (q: Base & {
  intro: Rich; keys: Record<string, Record<string, Rich> | Rich>; extra?: Rich[]; hole: string; items: string; unsure?: string; quote?: string; model: string;
  cases: [input: string, expect: Record<string, (string | number | null)[]>, why: Rich][]; points: [rules: Rich, traps: Rich, last?: Rich];
}): ETWritten => {
  const keys = Object.keys(q.keys), labels = Object.fromEntries(Object.entries(q.keys).flatMap(([k, v]) => (typeof v === "string" ? [] : [[k, Object.keys(v)]])));
  return open("prompt", q, {
    setup: [
      `${q.intro} It must return exactly this:`,
      { code: `{\n${keys.map((k) => `  "${k}": ...`).join(",\n")}\n}` },
      { list: [
        ...Object.entries(q.keys).map(([k, v]) => (typeof v === "string" ? `\`${k}\`: ${v}` : `\`${k}\` is one of: ${Object.entries(v).map(([l, d]) => `\`${l}\` (${d})`).join(", ")}.`)),
        ...(q.extra ?? []),
      ] },
    ],
    task: [`Write **one prompt** of at most 200 words that makes an AI do this reliably. It will be used **exactly as you write it** on ${q.items} you have never seen, with \`${q.hole}\` swapped for the real text. Put \`${q.hole}\` somewhere in your prompt.`],
    model: [{ code: q.model }],
    points: [
      [1, "It asks for **only** the JSON, with the exact keys and every allowed value spelled out."],
      [1, q.points[0]], [1, q.points[1]],
      [1, q.points[2] ?? "It asks for an exact quote as evidence, and marks clearly where the text goes."],
    ],
    check: { prompt: { hole: q.hole, keys, labels, unsure: q.unsure, quote: q.quote, cases: q.cases.map(([input, expect, why]): PromptCase => ({ input, expect, why })) } },
  });
};

/** Pick five cards. `best` marks the five that carry the decision. */
export const context = (q: Base & { intro: Rich; cards: [title: string, text: Rich, why: Rich, best?: true][]; order: string; doubt: Rich; verdict: Rich; points: [Rich, Rich, Rich, Rich] }): ETWritten => {
  const cards = q.cards.map(([title, text, why, best], i) => ({ id: L[i], title, text, why, best: !!best }));
  return open("context", q, {
    setup: [q.intro, { cards: cards.map(({ id, title, text }) => ({ id, title, text })) }],
    task: [
      "You want to ask an AI, but you may give it **only five** of the twelve cards. Pick the five that help this decision the most, not simply the most information.",
      { list: ["List exactly five card letters, in the order you'd give them to the AI.", "Then name **one** important thing that still isn't certain."] },
    ],
    model: [`${q.order.split("").join(", ")}.`, `Still uncertain: ${q.doubt}`],
    notes: [q.verdict],
    points: [...q.points.map((t): Point => [1, t]), [1, "Exactly five cards in a sensible order, plus one doubt about **this** case. “The data may be wrong” is too vague."]],
    check: { cards: cards.map(({ id, best, why }) => ({ id, best, why })) },
  });
};

export const ask = (q: Base & { brief: Rich[]; model: Rich[]; points: [goal: Rich, data: Rich, people: Rich]; trap?: { re: string; miss: Rich } }): ETWritten =>
  open("ask", q, {
    setup: q.brief,
    task: [
      "The team is ready to start. You may ask the project owner **only five questions** first. The best ones aren't always technical: a good question is one whose answer could change whether to build this, what to build, how to judge it, when to run it, or who it affects.",
      "Write **exactly five questions**. For each, say briefly what you'd do differently depending on the answer. Don't answer them yourself.",
    ],
    model: [{ list: q.model }],
    points: [[1, "Exactly five questions, and each says what you'd do differently depending on the answer."], ...q.points.map((t): Point => [1, t])],
    check: { ask: { trap: q.trap } },
  });

export const rubric = (q: Base & { setup: Block[]; model: Rich[]; points: [sums: Rich, rules: Rich, limits: Rich]; figures: string[]; facts: { re: string; miss: Rich }[] }): ETWritten =>
  open("rubric", q, {
    setup: q.setup,
    task: [
      "**Don't answer the question.** Future AI answers may get the sums wrong, divide by the wrong number, ignore a rule, or claim more than the evidence shows. Write **exactly five checks** that someone could use to catch bad answers.",
      { list: ["Say what to look for, and what counts as a pass.", "Give one wrong answer that the check would catch.", "Make it clear enough that two people would agree. “The answer should be correct” isn't a check.", "Use at most 60 words per check."] },
    ],
    model: [{ list: q.model }],
    points: [...q.points.map((t): Point => [1, t]), [1, "There are exactly five checks. Each says what passes, and names a wrong answer it would catch."]],
    check: { rubric: { figures: q.figures, facts: q.facts } },
  });

export type Report = { intro: Rich; claims: [claim: string, sure: number, basis: Rich, chance: [number, number], harm: [number, number], why: Rich][] };
const claimsOf = (r: Report): Claim[] => r.claims.map(([, , , chance, harm, why], i) => ({ id: L[i], text: r.claims[i][0], chance, harm, why }));
const reportOf = (r: Report): Block[] => [r.intro, { cards: r.claims.map(([claim, sure, basis], i) => ({ id: L[i], text: `“${claim}” **${sure}% sure.** ${basis}` })) }];

export const risk = (q: Base & { report: Report; worst: Rich }): ETWritten => {
  const claims = claimsOf(q.report), low = claims.filter(isLow).map((c) => c.id), top = claims.filter(isPriority).map((c) => c.id);
  return open("risk", q, {
    setup: reportOf(q.report),
    task: [
      "For **all eight** claims, estimate the chance that the claim is **wrong** (0–100%), and the harm if it is (1 = hardly matters, 5 = serious harm to people or money, or something that can't be undone).",
      "One line per claim is enough, like `A: 40%, 3`. Don't choose what to check yet. That's the next question.",
    ],
    model: [{ list: claims.map((c) => `${c.id}: ${c.chance[1] <= 15 ? 3 : Math.round((c.chance[0] + c.chance[1]) / 10) * 5}%, ${c.harm[1]}`) }],
    notes: ["Your numbers don't need to match. The **order** matters: which ones are shaky, and which would hurt.", { table: { head: ["Claim", "Why"], rows: claims.map((c) => [c.id, c.why]) } }],
    points: [
      [1, "All eight claims have both a chance and a harm score."],
      [1, `${and(low)} are **low**, because the real thing was tested in full.`],
      [2, `${and(top)} are **clearly higher**, although the AI sounds very sure. Take 1 mark if you missed one or two of them.`],
      [1, `${and(top)} also get high harm scores: ${q.worst}`],
    ],
    check: { claims },
  });
};
export const audit = (q: Base & { report: Report; model: Rich[]; also?: Rich }): ETWritten => {
  const claims = claimsOf(q.report), top = claims.filter(isPriority).map((c) => c.id), low = claims.filter(isLow).map((c) => c.id);
  return open("audit", q, {
    setup: reportOf(q.report),
    task: ["This is the same report. Now you have to choose: there's time to check **exactly three** claims by hand. For each one, write at most 30 words: the **first check** you'd do, and **why** this claim deserves it. Use only what the report tells you."],
    model: [{ list: q.model }],
    notes: [`${q.also ? `${q.also} ` : ""}${and(low)} are poor choices, because a full test has already covered them.`],
    points: [
      [2, `All three come from **${and(top)}**: weak evidence and real harm. Take 1 mark if only two do.`],
      [1, "Each first check is something you could really do, like opening a file, calling someone or running a test. “Verify the claim” doesn't count."],
      [1, "Each reason links **weak evidence** to **serious harm**, and doesn't lean on the AI's confidence."],
      [1, "Exactly three claims, at most 30 words each, with no made-up facts."],
    ],
    check: { claims },
  });
};

export type Trial = { brief: Rich; head: string[]; rows: Rich[][] };
const trialOf = (t: Trial): Block[] => [`**The brief.** ${t.brief}`, { table: { head: t.head, rows: t.rows } }];
export const edit = (q: Base & { trial: Trial; answer: string; decision: string; replace: string; notes: Rich; limit: Rich; proof: Rich; facts: { re: string; miss: Rich }[] }): ETWritten =>
  open("edit", q, {
    setup: [...trialOf(q.trial), `**The AI's answer.** “${q.answer}”`],
    task: [
      "Don't rewrite the answer. Make **exactly one edit**: replace one unbroken piece of it (at most 25 words) with at most 25 words of your own. Choose the edit that improves the **decision** the most.",
      "Write it as `Replace: …` and `With: …`.",
    ],
    model: [`Replace: “${q.decision}”`, `With: “${q.replace}”`],
    notes: [q.notes],
    points: [
      [2, "The edit changes the **decision** itself, not just a number or a side remark."], [1, q.limit], [1, q.proof],
      [1, "It replaces one unbroken piece, copied exactly. Both halves are 25 words or fewer."],
    ],
    check: { edit: { text: q.answer, decision: q.decision, facts: q.facts } },
  });

type Opts = [text: Rich, why: Rich, correct?: true][];
const letters = (kind: "valid" | "trace", q: Base, setup: Block[], task: Block[], opts: Opts): ETWritten => ({
  ...base(kind, q), setup, task,
  options: opts.map(([text, why], i) => ({ id: L[i], text, why })),
  answer: opts.flatMap((o, i) => (o[2] ? [L[i]] : [])),
});
export const valid = (q: Base & { trial: Trial; opts: Opts }) =>
  letters("valid", q, trialOf(q.trial), ["A second AI looks at the same brief and data, and says the things below. Which are **valid**? List every valid letter, separated by commas."], q.opts);
export const trace = (q: Base & { intro: Rich; tools: Rich[]; rules: Rich[]; steps: Rich[]; opts: Opts }) =>
  letters("trace", q, [q.intro, { list: q.tools }, "The rules:", { list: q.rules }, "What happened:", { list: q.steps }], ["Which **four** of these follow from the rules and what happened? List exactly four letters, separated by commas."], q.opts);
