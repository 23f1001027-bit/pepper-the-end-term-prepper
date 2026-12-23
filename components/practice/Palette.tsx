"use client";
import Link from "@/components/Link";
import { usePepper } from "../PepperProvider";
import { K, hasAnswer } from "@/lib/progress";
import { SECTION_LABEL, TYPE_LABEL } from "./paper";
import type { PracticeQuestion } from "@/content/types";

export function Palette({ slug, questions, current }: { slug: string; questions: PracticeQuestion[]; current?: number }) {
  const { progress } = usePepper();
  let answered = 0, flagged = 0;
  const cells = questions.map((q, i) => {
    const v = progress[K.pq(slug, q.id)]?.value;
    const a = hasAnswer(v?.answer);
    const f = !!v?.flag;
    if (a) answered++;
    if (f) flagged++;
    return {
      section: q.section,
      el: (
      <Link
        key={q.id}
        href={`/w/${slug}/practice/${i + 1}`}
        className={`pal-cell ${a ? "is-ans" : ""} ${f ? "is-flag" : ""} ${current === i + 1 ? "is-cur" : ""}`}
        title={`Q${i + 1} · ${TYPE_LABEL[q.type].short} · ${q.marks} mk${a ? " · answered" : ""}${f ? " · marked for review" : ""}`}
      >
        {i + 1}
      </Link>
      ),
    };
  });
  const sections = [...new Set(questions.map((q) => q.section))];
  return (
    <div className="palette">
      {sections.map((sec) => (
        <div key={sec} className="pal-section">
          <div className="pal-section-label mono">{SECTION_LABEL[sec]}</div>
          <div className="pal-grid">{cells.filter((c) => c.section === sec).map((c) => c.el)}</div>
        </div>
      ))}
      <div className="pal-legend mono">
        <span><i className="pal-dot is-ans" /> answered {answered}</span>
        <span><i className="pal-dot" /> left {questions.length - answered}</span>
        <span><i className="pal-dot is-flag" /> review {flagged}</span>
      </div>
    </div>
  );
}
