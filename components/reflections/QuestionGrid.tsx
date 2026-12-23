"use client";
import Link from "@/components/Link";
import { usePepper } from "../PepperProvider";
import { K } from "@/lib/progress";

export function QuestionGrid({ slug, questions }: { slug: string; questions: { id: string; title: string; marks: number; marksNote?: string }[] }) {
  const { progress, notes } = usePepper();
  return (
    <div className="gagrid">
      {questions.map((q, i) => {
        const done = progress[K.ga(slug, q.id)]?.value?.reviewed;
        const hasNote = !!notes[`${slug}/ga/${q.id}`];
        return (
          <Link key={q.id} href={`/reflections/${slug}/${q.id}`} className={`gacard ${done ? "done" : ""}`} style={{ ["--d" as string]: `${i * 25}ms` }}>
            <span className="gacard-n pixel">{String(i + 1).padStart(2, "0")}</span>
            <span className="gacard-title">{q.title}</span>
            <span className="gacard-meta">
              <span className="mono faint">{q.marksNote ? "varies" : q.marks ? `${q.marks} mk` : "no marks"}</span>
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
