"use client";
import Link from "@/components/Link";
import { usePepper } from "../PepperProvider";
import { K } from "@/lib/progress";
import { writtenBest, type PaperValue } from "./attempt";

export type CardInfo = { slug: string; n: number; title: string; blurb: string; color: string; cases: string[]; marks: number; writtenMarks: number };

export function PaperCards({ papers, mini = false }: { papers: CardInfo[]; mini?: boolean }) {
  const { progress } = usePepper();
  return (
    <ul className="et-cards">
      {papers.map((p) => {
        const value = (progress[mini ? K.mini(p.slug) : K.et(p.slug)]?.value ?? {}) as PaperValue;
        const { cur, best } = value, wbest = writtenBest(value);
        const state = cur && !cur.submittedAt ? `In progress · ${cur.mode === "exam" ? "clock running" : "practice"}` : cur ? "Finished" : best || wbest !== null ? "Taken before" : "Not started";
        return (
          <li key={p.slug}>
            <Link href={`/${mini ? "prompt-kitchen" : "end-term"}/${p.slug}`} className={`et-card ${p.color}`}>
              <span className="et-tape" aria-hidden />
              <span className="et-card-n">{mini ? "Mini paper" : "Paper"} {p.n}</span>
              <strong className="serif">{p.title}</strong>
              <span className="et-card-blurb">{p.blurb}</span>
              <span className="et-chips">{p.cases.map((c) => <i key={c}>{c}</i>)}</span>
              <span className="et-card-foot"><span>{state}{best && <> · best <b>{best.score}/{p.marks}</b></>}{wbest !== null && <> · {best ? "written" : "best"} <b>{wbest}/{p.writtenMarks}</b></>}</span><b>{cur ? (cur.submittedAt ? "see result" : "continue") : "open"} ↗</b></span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
