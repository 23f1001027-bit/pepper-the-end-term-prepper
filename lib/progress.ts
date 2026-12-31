import type { WeekOutline } from "@/content/types";

export type ProgressMap = Record<string, { value: any; updatedAt: string }>;
/** held = typed on this device, not in the account yet. */
export type NoteMap = Record<string, { body: string; isPublic: boolean; updatedAt: string; held?: boolean }>;

export const K = {
  learn: (w: string, c: string) => `learn:${w}:${c}`,
  quiz: (w: string, q: string) => `quiz:${w}:${q}`,
  ga: (w: string, q: string) => `ga:${w}:${q}`,
  pq: (w: string, p: string) => `pq:${w}:${p}`,
  paper: (w: string) => `paper:${w}`,
  /** One end-term practice attempt (answers, timer, result) per paper. */
  et: (paper: string) => `et:${paper}`,
  /** One attempt at a mini paper of written questions. */
  mini: (paper: string) => `wp:${paper}`,
  /** A written answer: t = the text, m = the marks someone gave themselves. */
  wa: (q: string) => `wa:${q}`,
  /** A lesson about written answers, marked as "got it". */
  lesson: (id: string) => `wl:${id}`,
  etRough: (paper: string) => `rough:${paper}`,
  /** The first sign-in tour has been seen. */
  tour: "tour:done",
  /** The one-time message about the Prompt Kitchen has been seen. */
  kitchenNews: "news:kitchen",
  /** Set once a note is typed with the on-screen keyboard. */
  bk: "bk:notes",
  /** Set once someone says hi to Carlos. */
  carlos: "carlos:found",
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
  // Finished written work. These never go away again, so nobody's level drops.
  for (const [k, v] of Object.entries(progress)) {
    if (k.startsWith("et:") && v.value?.wdone) xp += 60;
    else if (k.startsWith("wp:") && v.value?.wdone) xp += 50;
    else if (k.startsWith("wl:") && v.value?.done) xp += 10;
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
  // Ideas added later only count once someone has done them, so nobody's progress ever drops.
  const isDone = (c: { id: string }) => !!progress[K.learn(w, c.id)]?.value?.done;
  const concepts = week.concepts.filter((c) => !c.added || isDone(c));
  const learnDone = concepts.filter(isDone).length;
  const quizzes = week.concepts.flatMap((c) => c.quiz.filter((q) => !c.added || progress[K.quiz(w, q)]));
  const quizAnswered = quizzes.filter((q) => progress[K.quiz(w, q)]).length;
  const quizCorrect = quizzes.filter((q) => progress[K.quiz(w, q)]?.value?.correct).length;
  const answered = (p: { id: string }) => hasAnswer(progress[K.pq(w, p.id)]?.value?.answer);
  const pq = week.pq.filter((p) => !p.added || answered(p));
  const pqAnswered = pq.filter(answered).length;
  const paper = progress[K.paper(w)]?.value;
  const total = concepts.length + quizzes.length + pq.length;
  const done = learnDone + quizAnswered + pqAnswered;
  return {
    learnDone, learnTotal: concepts.length,
    quizAnswered, quizCorrect, quizTotal: quizzes.length,
    pqAnswered, pqTotal: pq.length,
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

/** cast = votes given, ups = thumbs up received on shared tips, best = most on a single tip. */
export type CommunityStats = { cast: number; ups: number; best: number };
export const NO_COMMUNITY: CommunityStats = { cast: 0, ups: 0, best: 0 };

export const ACHIEVEMENT_GROUPS = [
  { id: "start", title: "First things first", hint: "getting settled in" },
  { id: "learn", title: "Learning", hint: "explainers, mini-quizzes and reflections" },
  { id: "practice", title: "Practice", hint: "papers, exam conditions and dodgy keyboards" },
  { id: "community", title: "Community", hint: "tips you share and rate with classmates" },
] as const;
type Group = (typeof ACHIEVEMENT_GROUPS)[number]["id"];

/** `how` is the unlock condition in plain words. `have` of `need` is how far along someone is. */
export type Achievement = {
  id: string; group: Group; title: string; how: string; icon: string;
  have: number; need: number; unit?: string; unlocked: boolean;
};

export function computeAchievements(progress: ProgressMap, notes: NoteMap, weeks: WeekOutline[], community: CommunityStats): Achievement[] {
  const noteList = Object.values(notes);
  const shared = Object.entries(notes).filter(([, n]) => n.isPublic).map(([scope]) => scope);
  const quizCorrect = Object.entries(progress).filter(([k, v]) => k.startsWith("quiz:") && v.value?.correct).length;
  const papers = Object.entries(progress).filter(([k, v]) => k.startsWith("paper:") && v.value?.submittedAt);
  const bestPaper = Math.max(0, ...papers.map(([, v]) => Math.max(v.value.best ?? 0, v.value.autoMax ? v.value.autoScore / v.value.autoMax : 0)));
  const days = new Set([...Object.values(progress), ...noteList].map((v) => v.updatedAt.slice(0, 10)));
  /** The week someone is closest to finishing, so the progress shown is the encouraging one. */
  const closest = (list: (w: WeekOutline) => boolean[]) => {
    let best = { have: 0, need: 0 };
    for (const w of weeks) {
      const l = list(w);
      const have = l.filter(Boolean).length;
      if (l.length && (!best.need || have / l.length > best.have / best.need)) best = { have, need: l.length };
    }
    return best;
  };
  const learned = (w: WeekOutline) => w.concepts.filter((c) => !c.added).map((c) => !!progress[K.learn(w.slug, c.id)]?.value?.done);
  const bootcamp = weeks.filter((w) => w.slug === "ga0").flatMap(learned);
  const quizRun = closest((w) => w.concepts.filter((c) => !c.added).flatMap((c) => c.quiz).map((q) => !!progress[K.quiz(w.slug, q)]?.value?.correct));
  const reflected = closest((w) => w.ga.map((q) => !!progress[K.ga(w.slug, q.id)]?.value?.reviewed));

  const list: Achievement[] = [];
  const add = (group: Group, id: string, title: string, how: string, icon: string, have: number | boolean, need = 1, unit?: string) => {
    const n = Number(have);
    list.push({ id, group, title, how, icon, have: Math.min(n, need), need, unit, unlocked: need > 0 && n >= need });
  };
  add("start", "press-start", "Press Start", "Open Pepper for the first time.", "🎮", true);
  add("start", "first-ink", "First Ink", "Write your first note, on any page.", "✍️", noteList.length);
  add("start", "streak-3", "Three-Day Simmer", "Study on 3 different days.", "🔥", days.size, 3, "days");
  add("start", "carlos", "Carlos", "Find the site doggo and say hi. He’s hiding somewhere on the shelf page.", "🐶", !!progress[K.carlos]?.value?.found);

  add("learn", "bootcamp-grad", "Bootcamp Graduate", "Mark every section of the Week 0 explainer as “got it”. The GA extras are optional.", "🎓", bootcamp.filter(Boolean).length, bootcamp.length, "sections");
  add("learn", "quiz-whiz", "Quiz Whiz", "Get 10 mini-quizzes right.", "⚡", quizCorrect, 10, "quizzes");
  add("learn", "flawless", "Flawless Run", "Get every mini-quiz in one week right.", "💎", quizRun.have, quizRun.need, "in your best week");
  add("learn", "completionist", "Completionist", "Mark every reflection question in one week as done.", "🗂️", reflected.have, reflected.need, "in your best week");
  add("learn", "scribe", "Scribe", "Write 10 notes.", "📜", noteList.length, 10, "notes");

  add("practice", "paper-trail", "Paper Trail", "Submit one weekly practice paper.", "📝", papers.length);
  add("practice", "sharpshooter", "Sharpshooter", "Score 80% or more on a weekly practice paper.", "🎯", Math.round(bestPaper * 100), 80, "% best score");
  add("practice", "dress-rehearsal", "Dress Rehearsal", "Finish an end-term paper in exam mode, with the timer on.", "⏱️", Object.entries(progress).some(([k, v]) => k.startsWith("et:") && v.value?.timedDone));
  add("practice", "unbroken", "Broken, Not Beaten", "Write a note using only the on-screen keyboard, in broken keyboard mode.", "⌨️", !!progress[K.bk]?.value?.used);

  add("community", "open-book", "Open Book", "Share one note as a tip.", "📖", shared.length);
  add("community", "study-buddy", "Study Buddy", "Have 5 tips shared at once.", "🤝", shared.length, 5, "tips");
  add("community", "spice-merchant", "Spice Merchant", "Have 15 tips shared at once.", "🧂", shared.length, 15, "tips");
  add("community", "food-truck", "Food Truck", "Share tips in 3 different weeks or projects.", "🚚", new Set(shared.map((s) => s.split("/")[0])).size, 3, "places");
  add("community", "taste-tester", "Taste Tester", "Rate 5 classmates’ tips, thumbs up or down.", "👅", community.cast, 5, "rated");
  add("community", "food-critic", "Food Critic", "Rate 25 classmates’ tips.", "🧐", community.cast, 25, "rated");
  add("community", "warm-welcome", "Warm Welcome", "Get your first thumbs up on a tip.", "👍", community.ups);
  add("community", "hot-tip", "Hot Tip", "Get 5 thumbs up on a single tip.", "🌶️", community.best, 5, "on your best tip");
  add("community", "crowd-favourite", "Crowd Favourite", "Collect 20 thumbs up across all your tips.", "🏆", community.ups, 20, "thumbs up");
  return list;
}
