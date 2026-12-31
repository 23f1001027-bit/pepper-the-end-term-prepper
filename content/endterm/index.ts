import { paper1 } from "./paper1";
import { paper2 } from "./paper2";
import { paper3 } from "./paper3";
import { paper4 } from "./paper4";
import { written1 } from "./written/paper1";
import { written2 } from "./written/paper2";
import { written3 } from "./written/paper3";
import { written4 } from "./written/paper4";
import type { ETPaper, ETQuestion } from "./types";

export const PAPERS: ETPaper[] = [
  { ...paper1, written: written1 },
  { ...paper2, written: written2 },
  { ...paper3, written: written3 },
  { ...paper4, written: written4 },
];
export const paperBySlug = (slug: string) => PAPERS.find((p) => p.slug === slug);
/** The MCQs and MSQs. The written ones are in `written`. */
export const questionsOf = (p: ETPaper): ETQuestion[] => p.cases.flatMap((c) => c.questions);
export { MINIS } from "./written/minis";
export { MINUTES } from "./meta";
