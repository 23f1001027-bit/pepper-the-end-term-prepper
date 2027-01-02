import Link from "@/components/Link";
import { AIDisclaimer } from "@/components/endterm/Disclaimer";
import { PaperCards } from "@/components/endterm/PaperCards";
import { SaveNudge } from "@/components/SaveNudge";
import { KitchenCard } from "@/components/written/KitchenCard";
import { PAPERS, questionsOf } from "@/content/endterm";
import { MINUTES, PART_MINUTES, PAST_PAPER } from "@/content/endterm/meta";

export const metadata = { title: "End-term practice" };

export default function EndTermHome() {
  const papers = PAPERS.map((p) => ({ slug: p.slug, n: p.n, title: p.title, blurb: p.blurb, color: p.color, cases: p.cases.map((c) => c.title), marks: questionsOf(p).reduce((s, q) => s + q.marks, 0), writtenMarks: p.written.reduce((s, q) => s + q.marks, 0) }));
  return (
    <div className="wrap et-hub">
      <header className="et-hub-head">
        <h1 className="serif">End-term practice</h1>
        <p className="muted">Four full papers across Weeks 0 to 8. The fourth is built around the GAs and projects. Each has 30 MCQs and MSQs and 9 written questions. Sit it all at once, or one part at a time.</p>
      </header>
      <AIDisclaimer />
      <KitchenCard>Each paper has nine written questions. Learn how to answer them first, then warm up on a mini paper.</KitchenCard>
      <SaveNudge what="answers" />
      <PaperCards papers={papers} />
      <section className="et-format">
        <h2 className="serif">Same shape as the last end term</h2>
        <div className="et-facts"><span><b>39</b> questions</span><span><b>80</b> marks</span><span><b>{MINUTES}</b> minutes</span><span><b>22</b> MCQ × 1</span><span><b>7</b> MSQ × 2</span><span><b>1</b> MSQ × 3</span><span><b>9</b> written, 4 or 5 marks each</span></div>
        <p className="muted">
          I matched the question types, marks and word limits of the <a href={PAST_PAPER} target="_blank" rel="noopener noreferrer">September 2026 past paper on quizpractice.space ↗</a>. The questions themselves are new, and written for this term’s weeks.
          This term’s exam may be set differently.
        </p>
        <p className="muted">
          The real exam gives you <strong>{MINUTES} minutes for the whole paper</strong>, and so does timed mode here. That’s barely more than a minute for each mark. If you sit only one part, you get {PART_MINUTES}.
        </p>
      </section>
    </div>
  );
}
