import { paper1 } from "./paper1";
import { paper2 } from "./paper2";
import { paper3 } from "./paper3";
import { paper4 } from "./paper4";
import type { ETPaper, ETQuestion } from "./types";

export const PAPERS: ETPaper[] = [paper1, paper2, paper3, paper4];
export const paperBySlug = (slug: string) => PAPERS.find((p) => p.slug === slug);
export const questionsOf = (p: ETPaper): ETQuestion[] => p.cases.flatMap((c) => c.questions);
export { MINUTES } from "./meta";
