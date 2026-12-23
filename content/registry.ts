import type { PracticeQuestion, Source, WeekContent } from "./types";
import { SOURCES } from "./sources";
import { ga0 } from "./ga0";
import { ga1 } from "./ga1";
import { ga2 } from "./ga2";
import { ga3 } from "./ga3";
import { ga4 } from "./ga4";
import { ga5 } from "./ga5";
import { ga6 } from "./ga6";
import { ga7 } from "./ga7";
import { ga8 } from "./ga8";
import { p1 } from "./p1";
import { p2 } from "./p2";
import { roe } from "./roe";

/** Full content. Server-side only: importing this from a client component ships every week to the browser. */
export const CONTENT: Record<string, WeekContent> = { ga0, ga1, ga2, ga3, ga4, ga5, ga6, ga7, ga8, p1, roe, p2 };

export { SHELF, shelfItem, itemName } from "./shelf";

/** A question's own sources, or else those of the ideas it tests. */
export function sourcesFor(week: WeekContent, q: PracticeQuestion): Source[] {
  const list = q.sources ?? q.concepts.flatMap((id) => SOURCES[week.slug]?.[id] ?? []);
  return list.filter((s, i) => list.findIndex((x) => x.url === s.url) === i).slice(0, 4);
}
export const conceptSources = (slug: string, id: string): Source[] => SOURCES[slug]?.[id] ?? [];
