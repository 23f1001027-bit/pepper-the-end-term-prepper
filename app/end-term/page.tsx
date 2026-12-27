import { AIDisclaimer } from "@/components/endterm/Disclaimer";
import { PaperCards } from "@/components/endterm/PaperCards";
import { SaveNudge } from "@/components/SaveNudge";
import { MINUTES, PAPERS, questionsOf } from "@/content/endterm";
import { PAST_PAPER } from "@/content/endterm/meta";

export const metadata = { title: "End-term practice" };

export default function EndTermHome() {
  const papers = PAPERS.map((p) => ({ slug: p.slug, n: p.n, title: p.title, blurb: p.blurb, color: p.color, cases: p.cases.map((c) => c.title), marks: questionsOf(p).reduce((s, q) => s + q.marks, 0) }));
  return (
    <div className="wrap et-hub">
      <header className="et-hub-head">
        <h1 className="serif">End-term practice</h1>
        <p className="muted">Four full papers across Weeks 0 to 8. The fourth is built around the GAs and projects. Everything starts with a situation, and there’s nothing to write: only MCQs and MSQs.</p>
      </header>
      <AIDisclaimer />
      <SaveNudge what="answers" />
      <PaperCards papers={papers} />
      <section className="et-format">
        <h2 className="serif">Same shape as the last end term</h2>
        <div className="et-facts"><span><b>30</b> questions</span><span><b>39</b> marks</span><span><b>{MINUTES}</b> minutes</span><span><b>22</b> MCQ × 1</span><span><b>7</b> MSQ × 2</span><span><b>1</b> MSQ × 3</span></div>
        <p className="muted">
          I matched the question types and marks of the <a href={PAST_PAPER} target="_blank" rel="noopener noreferrer">September 2026 past paper on btechi.in ↗</a>. The questions themselves are new, and written for this term’s weeks.
          This term’s exam may be set differently.
        </p>
      </section>
    </div>
  );
}
