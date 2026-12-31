/** Inline rich text: **bold**, `code`, _italic_, [label](https://url), ==highlight== */
export type Rich = string;

export type CoverArt =
  | "bootcamp" | "toolkit" | "deploy" | "prompt" | "rag" | "project1"
  | "agents" | "swarm" | "security" | "aisec" | "project2" | "roe" | "finalboss";

export type ShelfItem = {
  slug: string;
  kind: "ga" | "project" | "exam";
  spineLabel: string; // e.g. "WEEK"
  spineNumber: string; // e.g. "00"
  title: string;
  subtitle: string;
  tagline: string;
  art: CoverArt;
  colors: { bg: string; fg: string; accent: string; spine: string; spineText: string };
  status: "available" | "soon";
  schedule?: string;
  officialUrl?: string;
  topics: string[];
};

export type KeyTerm = { term: string; def: Rich };

export type MiniQuiz = {
  id: string;
  q: Rich;
  options: Rich[];
  answer: number;
  why: Rich;
};

export type Concept = {
  id: string;
  title: string;
  kicker: string;
  color: "yellow" | "blue" | "pink" | "green" | "orange" | "lilac" | "teal" | "red";
  visual?: string;
  /** "must" = core idea worth knowing for the exam; "good" = helpful background. */
  tier: "must" | "ga" | "good";
  /** Rough reading time. */
  minutes: number;
  /** The plain-words explanation. Keep it short and jargon-free. */
  simple: Rich[];
  /** "If you remember nothing else" — 2–3 lines. */
  remember: Rich[];
  terms: KeyTerm[];
  /** Optional, folded away by default. */
  deeper?: Rich[];
  quiz: MiniQuiz[];
  /** GA questions this idea shows up in, as "week/question". */
  ga?: string[];
  /** Added after people had started the week: it can raise their progress, but never lower it. */
  added?: boolean;
};

export type Outcome = { title: string; detail: Rich };

/** Just the question. Students write their own takeaways in the notes box. */
export type GAQuestion = {
  id: string; // slug used in URL
  title: string;
  marks: number;
  /** Shown instead of the number when people could earn different amounts (`marks` is then the most possible). */
  marksNote?: string;
  ask: Rich[];
};

/** One guess at what a GA question could be teaching: a single simple point and one example. */
export type LensPoint = { point: Rich; example: Rich };
/**
 * Two angles on a GA question: as a student, and in real work. Guesses, unless `official` is set: then the points are the
 * question's own learning note in simpler words. `id` is the question's id on the exam page and `note` is the note's heading there.
 * `worldGuess` means the note only covers the student side, so the real-world side is still a guess.
 */
export type GALens = { student: LensPoint; world: LensPoint; official?: { id: string; note: string; worldGuess?: boolean } };

/** A page the claim can be checked against. */
export type Source = { label: string; url: string };

export type Option = { id: string; text: Rich };

type PQBase = {
  id: string; // stable key, e.g. "w01"
  /** warm-up = easy recall of basics; exam = short scenario, end-term style; ga = ideas from the GA, added later (never lowers a score). */
  section: "warm-up" | "exam" | "ga";
  marks: number;
  topic: string;
  concepts: string[];
  stem: Rich[];
  options: Option[];
  explanation: Rich[];
  relatedGA?: string[];
  /** Overrides the sources taken from the question's concepts (content/sources.ts). */
  sources?: Source[];
};
/** One correct option. */
export type MCQ = PQBase & { type: "mcq"; answer: [string] };
/** One or more correct options; partial marks if nothing wrong is picked. */
export type MSQ = PQBase & { type: "msq"; answer: string[] };
export type PracticeQuestion = MCQ | MSQ;

export type LinkGroup = { group: string; items: { label: string; url: string; note?: string }[] };

/** The light version the browser keeps: ids and titles only (see scripts/gen-outline.ts). */
export type WeekOutline = {
  slug: string;
  concepts: { id: string; title: string; quiz: string[]; added?: boolean }[];
  ga: { id: string; title: string }[];
  pq: { id: string; topic: string; added?: boolean }[];
};

export type WeekContent = {
  slug: string;
  intro: Rich[];
  outcomes: Outcome[];
  concepts: Concept[];
  gaQuestions: GAQuestion[];
  practice: PracticeQuestion[];
  links: LinkGroup[];
  /** Keyed by GA question id. */
  lenses?: Record<string, GALens>;
};
