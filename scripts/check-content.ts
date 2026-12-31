/**
 * Sanity-checks every week's content before it ships:
 * unique ids, answers that point at real options, valid concept / GA references,
 * sensible marks, sections that come in order. Run: npm run check:content
 */
import { CONTENT, SHELF, conceptSources, sourcesFor } from "../content/registry";
import { SOURCES } from "../content/sources";
import { MINIS, PAPERS, questionsOf } from "../content/endterm";
import { TASK_ORDER } from "../content/endterm/tasks";
import { checkReply, review, wordsIn } from "../lib/feedback";
import type { Block } from "../content/endterm/types";
import { isFresh } from "./gen-outline";

const errors: string[] = [];
const warn: string[] = [];
const err = (w: string, m: string) => errors.push(`[${w}] ${m}`);

const dup = (ids: string[]) => ids.filter((x, i) => ids.indexOf(x) !== i);

for (const s of SHELF) {
  if (s.status === "available" && s.slug !== "endterm" && !CONTENT[s.slug]) err(s.slug, "shelf item is 'available' but has no content");
}
if (dup(SHELF.map((s) => s.slug)).length) err("shelf", `duplicate slugs: ${dup(SHELF.map((s) => s.slug))}`);

for (const [slug, w] of Object.entries(CONTENT)) {
  if (w.slug !== slug) err(slug, `content.slug is "${w.slug}"`);
  const conceptIds = w.concepts.map((c) => c.id);
  const gaIds = w.gaQuestions.map((q) => q.id);
  const quizIds = w.concepts.flatMap((c) => c.quiz.map((q) => q.id));
  for (const [label, ids] of [["concept", conceptIds], ["GA", gaIds], ["quiz", quizIds], ["practice", w.practice.map((p) => p.id)]] as const) {
    if (dup([...ids]).length) err(slug, `duplicate ${label} ids: ${dup([...ids])}`);
  }
  for (const c of w.concepts) {
    if (!c.simple.length) err(slug, `concept ${c.id} needs plain-words text`);
    if (!c.remember.length || c.remember.length > 3) err(slug, `concept ${c.id} needs 1–3 "remember" lines`);
    if (!(c.minutes > 0)) err(slug, `concept ${c.id} needs a reading time`);
    const src = conceptSources(slug, c.id);
    if (!src.length) err(slug, `concept ${c.id} cites no sources (content/sources.ts)`);
    for (const x of src) if (!/^https:\/\//.test(x.url) || !x.label.trim()) err(slug, `concept ${c.id} has a bad source: ${x.url}`);
    for (const g of c.ga ?? []) { const [w, id] = g.split("/"); if (!CONTENT[w]?.gaQuestions.some((q) => q.id === id)) err(slug, `concept ${c.id} references unknown GA ${g}`); }
    if (!c.quiz.length) err(slug, `concept ${c.id} needs at least one quiz`);
    for (const q of c.quiz) {
      if (q.answer < 0 || q.answer >= q.options.length) err(slug, `quiz ${q.id} answer index out of range`);
      if (new Set(q.options).size !== q.options.length) err(slug, `quiz ${q.id} has duplicate options`);
    }
  }
  for (const id of Object.keys(SOURCES[slug] ?? {})) if (!conceptIds.includes(id)) err(slug, `sources listed for unknown concept ${id}`);
  const isGA = SHELF.find((s) => s.slug === slug)?.kind === "ga";
  for (const id of Object.keys(w.lenses ?? {})) if (!w.gaQuestions.some((q) => q.id === id)) err(slug, `lens for unknown GA ${id}`);
  for (const q of w.gaQuestions) {
    const l = w.lenses?.[q.id];
    if (isGA && !l) err(slug, `GA ${q.id} has no "what it could be teaching" lens`);
    if (l && ![l.student.point, l.student.example, l.world.point, l.world.example].every((t) => t.trim().length > 10)) err(slug, `GA ${q.id} lens has an empty part`);
    if (!q.ask.length) err(slug, `GA ${q.id} has no question text`);
    if (!(q.marks >= 0)) err(slug, `GA ${q.id} has invalid marks`);
  }
  for (const p of w.practice) {
    for (const c of p.concepts) if (!conceptIds.includes(c)) err(slug, `practice ${p.id} references unknown concept ${c}`);
    for (const g of p.relatedGA ?? []) if (!gaIds.includes(g)) err(slug, `practice ${p.id} references unknown GA ${g}`);
    if (!sourcesFor(w, p).length) err(slug, `practice ${p.id} cites no sources`);
    if (!p.explanation.length) err(slug, `practice ${p.id} has no explanation`);
    const opt = p.options.map((o) => o.id);
    if (dup(opt).length) err(slug, `practice ${p.id} duplicate option ids`);
    for (const a of p.answer) if (!opt.includes(a)) err(slug, `practice ${p.id} answer ${a} is not an option`);
    if (p.type === "mcq" && p.answer.length !== 1) err(slug, `practice ${p.id} MCQ must have exactly one answer`);
    if (p.type === "msq" && p.answer.length < 1) err(slug, `practice ${p.id} MSQ needs at least one answer`);
    if (p.type === "msq" && p.answer.length === opt.length) warn.push(`[${slug}] practice ${p.id}: every option is correct`);
  }
  // Warm-ups first, then exam-style, then the GA ideas.
  const order = ["warm-up", "exam", "ga"], secs = w.practice.map((p) => order.indexOf(p.section));
  if (secs.some((x, i) => i > 0 && x < secs[i - 1])) err(slug, "practice sections are out of order");
  // Every idea taken from the GA is practised somewhere in the paper.
  for (const c of w.concepts) if (c.tier === "ga" && !w.practice.some((p) => p.concepts.includes(c.id))) err(slug, `no practice question for ${c.id}`);
  // MCQ answer-letter spread: a paper where every answer is "B" is a giveaway.
  const letters = w.practice.filter((p) => p.type === "mcq").map((p) => (p as { answer: string[] }).answer[0]);
  const counts = letters.reduce<Record<string, number>>((m, l) => ((m[l] = (m[l] ?? 0) + 1), m), {});
  const marks = w.practice.reduce((s, p) => s + p.marks, 0);
  console.log(`${slug}: ${w.concepts.length} concepts, ${quizIds.length} quizzes, ${gaIds.length} GA, ${w.practice.length} practice (${marks} marks); MCQ answers ${JSON.stringify(counts)}`);
}

if (!isFresh()) err("outline", "content/outline.gen.ts is out of date: run npm run gen");
for (const m of warn) console.warn("warn:", m);
// End-term papers
const etIds = new Set<string>();
for (const p of PAPERS) {
  const qs = questionsOf(p);
  const marks = qs.reduce((n, q) => n + q.marks, 0);
  if (qs.length !== 30 || marks !== 39) err(p.slug, `has ${qs.length} questions and ${marks} marks, expected 30 and 39`);
  for (const q of qs) {
    if (etIds.has(q.id)) err(p.slug, `duplicate id ${q.id}`);
    etIds.add(q.id);
    if (!CONTENT[q.week]?.concepts.some((c) => c.id === q.concept)) err(p.slug, `${q.id} points at unknown idea ${q.week}/${q.concept}`);
    if (q.type === "mcq" ? q.answer.length !== 1 || q.options.length !== 4 : !q.answer.length || q.answer.length === q.options.length || q.options.length !== 5) err(p.slug, `${q.id} has a bad number of options or answers`);
    if (q.options.some((o) => !o.why.trim() || !o.text.trim())) err(p.slug, `${q.id} has an option without text or a reason`);
    if (!q.sources.length || q.sources.some((x) => !x || !/^https:\/\//.test(x.url))) err(p.slug, `${q.id} needs a valid source`);
  }
}

// Written questions: the full papers mirror the real one, and every model answer has to pass Pepper's own feedback.
const asText = (b: Block): string => (typeof b === "string" ? b : "code" in b ? b.code : "list" in b ? b.list.map((x, i) => `${i + 1}. ${x}`).join("\n") : "");
for (const p of [...PAPERS, ...MINIS]) {
  if (PAPERS.includes(p) && p.written.map((q) => q.kind).join() !== TASK_ORDER.join()) err(p.slug, "written questions aren't the nine kinds, in order");
  for (const q of p.written) {
    if (etIds.has(q.id)) err(p.slug, `duplicate id ${q.id}`);
    etIds.add(q.id);
    if (!CONTENT[q.week]?.concepts.some((c) => c.id === q.concept)) err(p.slug, `${q.id} points at unknown idea ${q.week}/${q.concept}`);
    if (!q.sources?.length || q.sources.some((x) => !x || !/^https:\/\//.test(x.url))) err(p.slug, `${q.id} needs a valid source`);
    if (q.answer) {
      if (q.options!.length !== 8 || q.answer.length !== 4 || q.options!.some((o) => !o.why.trim())) err(p.slug, `${q.id} needs 8 options with reasons, 4 of them right`);
      continue;
    }
    if (q.points!.reduce((s, x) => s + x.m, 0) !== q.marks) err(p.slug, `${q.id}: the points don't add up to ${q.marks}`);
    const model = q.model!.map(asText).join("\n").replace(/\*\*/g, ""), fb = review(q, model);
    if (wordsIn(model) > q.words) err(p.slug, `${q.id}: the model answer is over the word limit`);
    for (const n of fb.notes) if (n.ok === "fix") err(p.slug, `${q.id}: feedback on its own model answer says "${n.text}"`);
    fb.marks.forEach((m, i) => { if (m !== null && m < q.points![i].m) err(p.slug, `${q.id}: its model answer loses marks on point ${i + 1}`); });
    for (const c of q.check?.prompt?.cases ?? []) {
      const pr = q.check!.prompt!, ideal = Object.fromEntries(pr.keys.map((k) => [k, k === pr.quote ? "" : c.expect[k]?.[0]]));
      if (!checkReply(q, c, JSON.stringify(ideal)).right) err(p.slug, `${q.id}: an ideal reply to "${c.input.slice(0, 30)}" fails its own test`);
    }
  }
}

if (errors.length) {
  for (const e of errors) console.error("✗", e);
  process.exit(1);
}
console.log("✓ content OK");
