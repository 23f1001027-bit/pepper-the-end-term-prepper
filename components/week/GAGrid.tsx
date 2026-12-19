"use client";
import Link from "next/link";
import { usePepper } from "../PepperProvider";
import { K } from "@/lib/progress";
import type { Concept, GAQuestion } from "@/content/types";

export function GAGrid({ slug, questions, concepts }: { slug: string; questions: GAQuestion[]; concepts: Concept[] }) {
  const { progress, notes } = usePepper();
  const cmap = Object.fromEntries(concepts.map((c) => [c.id, c]));
  return (
    <div className="gagrid">
      {questions.map((q, i) => {
        const done = progress[K.ga(slug, q.id)]?.value?.reviewed;
        const hasNote = !!notes[`${slug}/ga/${q.id}`];
        return (
          <Link key={q.id} href={`/w/${slug}/ga/${q.id}`} className={`gacard ${done ? "done" : ""}`} style={{ ["--d" as string]: `${i * 25}ms` }}>
            <span className="gacard-n pixel">{String(i + 1).padStart(2, "0")}</span>
            <span className="gacard-title">{q.title}</span>
            <span className="gacard-meta">
              {q.concepts.slice(0, 2).map((c) => (
                <span key={c} className={`dot-tag ${cmap[c]?.color ?? ""}`}>{c.replace(/-/g, " ")}</span>
              ))}
              <span className="mono faint">{q.marks} mk</span>
            </span>
            <span className="gacard-state" aria-label={done ? "Reviewed" : "Not reviewed yet"}>
              {hasNote && <span title="You have a note here">✎</span>}
              {done ? "✓" : ""}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
