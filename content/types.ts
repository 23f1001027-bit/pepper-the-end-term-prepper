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
  visual: string;
  baby: Rich[];
  tech: Rich[];
  terms: KeyTerm[];
  code?: { label: string; text: string };
  quiz: MiniQuiz[];
};

export type Outcome = { title: string; detail: Rich };

export type GAQuestion = {
  id: string; // slug used in URL
  title: string;
  marks: number;
  concepts: string[]; // concept ids
  ask: Rich[];
  tests: Rich;
  approach: Rich[];
  gotchas: Rich[];
  etAngle: Rich;
  code?: { label: string; text: string };
};

export type Option = { id: string; text: Rich };

type PQBase = {
  id: string; // stable key, e.g. "p01"
  marks: number;
  topic: string;
  concepts: string[];
  stem: Rich[];
  code?: { label: string; text: string };
  explanation: Rich[];
  relatedGA?: string[];
};
export type MCQ = PQBase & { type: "mcq"; options: Option[]; answer: [string] };
export type MSQ = PQBase & { type: "msq"; options: Option[]; answer: string[] };
export type NumericQ = PQBase & { type: "numeric"; answer: number; tolerance: number; unit?: string };
export type SubjectiveQ = PQBase & { type: "subjective"; modelAnswer: Rich[]; rubric: string[] };
export type PracticeQuestion = MCQ | MSQ | NumericQ | SubjectiveQ;

export type LinkGroup = { group: string; items: { label: string; url: string; note?: string }[] };

export type WeekContent = {
  slug: string;
  intro: Rich[];
  outcomes: Outcome[];
  concepts: Concept[];
  gaQuestions: GAQuestion[];
  practice: PracticeQuestion[];
  links: LinkGroup[];
};
