"use client";
import Link from "@/components/Link";
import { usePepper } from "../PepperProvider";
import { K } from "@/lib/progress";
import type { PaperValue } from "./attempt";

export type CardInfo = { slug: string; n: number; title: string; blurb: string; color: string; cases: string[]; marks: number };

export function PaperCards({ papers }: { papers: CardInfo[] }) {
  const { progress } = usePepper();
  return (
    <ul className="et-cards">
      {papers.map((p) => {
        const { cur, best } = (progress[K.et(p.slug)]?.value ?? {}) as PaperValue;
        const state = cur && !cur.submittedAt ? `In progress · ${cur.mode === "exam" ? "clock running" : "practice"}` : cur ? "Finished" : best ? "Taken before" : "Not started";
        return (
          <li key={p.slug}>
            <Link href={`/end-term/${p.slug}`} className={`et-card ${p.color}`}>
              <span className="et-tape" aria-hidden />
              <span className="et-card-n">Paper {p.n}</span>
              <strong className="serif">{p.title}</strong>
              <span className="et-card-blurb">{p.blurb}</span>
              <span className="et-chips">{p.cases.map((c) => <i key={c}>{c}</i>)}</span>
              <span className="et-card-foot"><span>{state}{best && <> · best <b>{best.score}/{p.marks}</b></>}</span><b>{cur ? (cur.submittedAt ? "see result" : "continue") : "open"} ↗</b></span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
