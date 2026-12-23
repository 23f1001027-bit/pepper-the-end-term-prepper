import type { WeekOutline } from "@/content/types";

export type ProgressMap = Record<string, { value: any; updatedAt: string }>;
export type NoteMap = Record<string, { body: string; isPublic: boolean; updatedAt: string }>;

export const K = {
  learn: (w: string, c: string) => `learn:${w}:${c}`,
  quiz: (w: string, q: string) => `quiz:${w}:${q}`,
  ga: (w: string, q: string) => `ga:${w}:${q}`,
  pq: (w: string, p: string) => `pq:${w}:${p}`,
  paper: (w: string) => `paper:${w}`,
  /** One end-term practice attempt (answers, timer, result) per paper. */
  et: (paper: string) => `et:${paper}`,
  etRough: (paper: string) => `rough:${paper}`,
  /** The first sign-in tour has been seen. */
  tour: "tour:done",
  /** Set once a note is typed with the on-screen keyboard. */
  bk: "bk:notes",
};

/* Heat levels — Scoville scale, obviously. */
export const LEVELS = [
  { xp: 0, name: "Bell Pepper", shu: "0 SHU" },
  { xp: 120, name: "Poblano", shu: "1,500 SHU" },
  { xp: 300, name: "Jalapeño", shu: "8,000 SHU" },
  { xp: 550, name: "Serrano", shu: "23,000 SHU" },
  { xp: 850, name: "Cayenne", shu: "50,000 SHU" },
  { xp: 1250, name: "Thai Chilli", shu: "100,000 SHU" },
  { xp: 1750, name: "Habanero", shu: "350,000 SHU" },
  { xp: 2400, name: "Ghost Pepper", shu: "1,000,000 SHU" },
  { xp: 3200, name: "Carolina Reaper", shu: "2,200,000 SHU" },
];

export function computeXP(progress: ProgressMap, notes: NoteMap) {
  let xp = 0;
  for (const [k, v] of Object.entries(progress)) {
    const val = v.value ?? {};
    if (k.startsWith("learn:") && val.done) xp += 20;
    else if (k.startsWith("quiz:")) xp += val.correct ? 10 : 2;
    else if (k.startsWith("ga:") && val.reviewed) xp += 10;
    else if (k.startsWith("pq:") && hasAnswer(val.answer)) xp += 5;
    else if (k.startsWith("paper:") && val.submittedAt) xp += 50 + 5 * (val.correctCount ?? 0);
    else if (k.startsWith("et:") && val.best) xp += 100 + 5 * (val.best.correctCount ?? 0);
  }
  for (const n of Object.values(notes)) xp += n.isPublic ? 25 : 15;
  return xp;
}

export function levelFor(xp: number) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1];
  const pct = next ? (xp - cur.xp) / (next.xp - cur.xp) : 1;
  return { index: i, ...cur, next, pct };
}

export function hasAnswer(a: unknown) {
  if (Array.isArray(a)) return a.length > 0;
  if (typeof a === "string") return a.trim().length > 0;
  return a !== undefined && a !== null;
}

/** Learning progress for a week: explainer, quick checks and the practice paper. Reflections are counted separately. */
export function weekStats(week: WeekOutline, progress: ProgressMap) {
  const w = week.slug;
  const learnDone = week.concepts.filter((c) => progress[K.learn(w, c.id)]?.value?.done).length;
  const quizzes = week.concepts.flatMap((c) => c.quiz);
  const quizAnswered = quizzes.filter((q) => progress[K.quiz(w, q)]).length;
  const quizCorrect = quizzes.filter((q) => progress[K.quiz(w, q)]?.value?.correct).length;
  const pqAnswered = week.pq.filter((p) => hasAnswer(progress[K.pq(w, p.id)]?.value?.answer)).length;
  const paper = progress[K.paper(w)]?.value;
  const total = week.concepts.length + quizzes.length + week.pq.length;
  const done = learnDone + quizAnswered + pqAnswered;
  return {
    learnDone, learnTotal: week.concepts.length,
    quizAnswered, quizCorrect, quizTotal: quizzes.length,
    pqAnswered, pqTotal: week.pq.length,
    paper, total,
    pct: total ? done / total : 0,
  };
}

/** How many of a week's (or project's) GA questions have been reflected on. */
export function reflectionStats(week: WeekOutline, progress: ProgressMap, notes: NoteMap) {
  const done = week.ga.filter((q) => progress[K.ga(week.slug, q.id)]?.value?.reviewed).length;
  const noted = week.ga.filter((q) => notes[`${week.slug}/ga/${q.id}`]).length;
  return { done, noted, total: week.ga.length };
}

export type Achievement = { id: string; title: string; desc: string; icon: string; color: string; unlocked: boolean };

export function computeAchievements(progress: ProgressMap, notes: NoteMap, weeks: WeekOutline[]): Achievement[] {
  const noteList = Object.values(notes);
  const quizCorrect = Object.entries(progress).filter(([k, v]) => k.startsWith("quiz:") && v.value?.correct).length;
  const papers = Object.entries(progress).filter(([k, v]) => k.startsWith("paper:") && v.value?.submittedAt);
  const bestPaper = Math.max(0, ...papers.map(([, v]) => (v.value.autoMax ? v.value.autoScore / v.value.autoMax : 0)));
  const brokenKeyboard = !!progress[K.bk]?.value?.used;
  const days = new Set([...Object.values(progress), ...noteList].map((v) => v.updatedAt.slice(0, 10)));
  const anyWeek = (fn: (w: WeekOutline) => boolean) => weeks.some(fn);

  const a = (id: string, title: string, desc: string, icon: string, color: string, unlocked: boolean): Achievement => ({ id, title, desc, icon, color, unlocked });
  return [
    a("press-start", "Press Start", "Signed in to Pepper for the first time.", "🎮", "yellow", true),
    a("first-ink", "First Ink", "Wrote your first note.", "✍️", "blue", noteList.length >= 1),
    a("open-book", "Open Book", "Shared a note publicly to help classmates.", "📖", "green", noteList.some((n) => n.isPublic)),
    a("scribe", "Scribe", "Wrote 10 notes.", "📜", "lilac", noteList.length >= 10),
    a("bootcamp-grad", "Bootcamp Graduate", "Finished every section of the Week 0 explainer.", "🎓", "orange",
      weeks.some((w) => w.slug === "ga0" && w.concepts.every((c) => progress[K.learn(w.slug, c.id)]?.value?.done))),
    a("quiz-whiz", "Quiz Whiz", "Got 10 mini-quizzes right.", "⚡", "yellow", quizCorrect >= 10),
    a("flawless", "Flawless Run", "Every mini-quiz in a week answered correctly.", "💎", "teal",
      anyWeek((w) => w.concepts.length > 0 && w.concepts.flatMap((c) => c.quiz).every((q) => progress[K.quiz(w.slug, q)]?.value?.correct))),
    a("completionist", "Completionist", "Reflected on every GA question in a week.", "🗂️", "pink",
      anyWeek((w) => w.ga.length > 0 && w.ga.every((q) => progress[K.ga(w.slug, q.id)]?.value?.reviewed))),
    a("paper-trail", "Paper Trail", "Submitted a full practice paper.", "📝", "blue", papers.length >= 1),
    a("sharpshooter", "Sharpshooter", "Scored 80%+ on the auto-graded part of a paper.", "🎯", "red", bestPaper >= 0.8),
    a("dress-rehearsal", "Dress Rehearsal", "Finished an end-term practice paper in timed mode.", "⏱️", "pink",
      Object.entries(progress).some(([k, v]) => k.startsWith("et:") && v.value?.timedDone)),
    a("unbroken", "Broken, Not Beaten", "Wrote a note with the on-screen keyboard in Broken Keyboard Mode.", "⌨️", "lilac", brokenKeyboard),
    a("streak-3", "Three-Day Simmer", "Studied on 3 different days.", "🔥", "orange", days.size >= 3),
  ];
}
