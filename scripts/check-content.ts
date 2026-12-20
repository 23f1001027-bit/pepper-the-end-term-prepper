/**
 * Sanity-checks every week's content before it ships:
 * unique ids, answers that point at real options, valid concept / GA references,
 * sensible marks, sections that come in order. Run: npm run check:content
 */
import { CONTENT, SHELF } from "../content/registry";

const errors: string[] = [];
const warn: string[] = [];
const err = (w: string, m: string) => errors.push(`[${w}] ${m}`);

const dup = (ids: string[]) => ids.filter((x, i) => ids.indexOf(x) !== i);

for (const s of SHELF) {
  if (s.status === "available" && !CONTENT[s.slug]) err(s.slug, "shelf item is 'available' but has no content");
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
    if (!c.quiz.length) err(slug, `concept ${c.id} needs at least one quiz`);
    for (const q of c.quiz) {
      if (q.answer < 0 || q.answer >= q.options.length) err(slug, `quiz ${q.id} answer index out of range`);
      if (new Set(q.options).size !== q.options.length) err(slug, `quiz ${q.id} has duplicate options`);
    }
  }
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
    if (!p.explanation.length) err(slug, `practice ${p.id} has no explanation`);
    const opt = p.options.map((o) => o.id);
    if (dup(opt).length) err(slug, `practice ${p.id} duplicate option ids`);
    for (const a of p.answer) if (!opt.includes(a)) err(slug, `practice ${p.id} answer ${a} is not an option`);
    if (p.type === "mcq" && p.answer.length !== 1) err(slug, `practice ${p.id} MCQ must have exactly one answer`);
    if (p.type === "msq" && p.answer.length < 1) err(slug, `practice ${p.id} MSQ needs at least one answer`);
    if (p.type === "msq" && p.answer.length === opt.length) warn.push(`[${slug}] practice ${p.id}: every option is correct`);
  }
  // Warm-ups first, then exam-style.
  const firstExam = w.practice.findIndex((p) => p.section === "exam");
  if (firstExam >= 0 && w.practice.slice(firstExam).some((p) => p.section === "warm-up")) err(slug, "warm-up questions must all come before exam-style ones");
  // MCQ answer-letter spread: a paper where every answer is "B" is a giveaway.
  const letters = w.practice.filter((p) => p.type === "mcq").map((p) => (p as { answer: string[] }).answer[0]);
  const counts = letters.reduce<Record<string, number>>((m, l) => ((m[l] = (m[l] ?? 0) + 1), m), {});
  const marks = w.practice.reduce((s, p) => s + p.marks, 0);
  console.log(`${slug}: ${w.concepts.length} concepts, ${quizIds.length} quizzes, ${gaIds.length} GA, ${w.practice.length} practice (${marks} marks); MCQ answers ${JSON.stringify(counts)}`);
}

for (const m of warn) console.warn("warn:", m);
if (errors.length) {
  for (const e of errors) console.error("✗", e);
  process.exit(1);
}
console.log("✓ content OK");
