import Link from "@/components/Link";
import { AIDisclaimer, WrittenDisclaimer } from "@/components/endterm/Disclaimer";
import { PaperCards } from "@/components/endterm/PaperCards";
import { SaveNudge } from "@/components/SaveNudge";
import { LessonCards } from "@/components/written/Lessons";
import { MINIS } from "@/content/endterm";
import { MINI_MINUTES, PAST_PAPER } from "@/content/endterm/meta";
import { TASKS, TASK_ORDER } from "@/content/endterm/tasks";

export const metadata = { title: "Prompt Kitchen" };

export default function WrittenHome() {
  const minis = MINIS.map((p) => ({ slug: p.slug, n: p.n, title: p.title, blurb: p.blurb, color: p.color, cases: p.written.map((q) => TASKS[q.kind].label), marks: 0, writtenMarks: p.written.reduce((s, q) => s + q.marks, 0) }));
  return (
    <div className="wrap et-hub">
      <header className="et-hub-head">
        <h1 className="serif">Prompt Kitchen</h1>
        <p className="muted">The place to practise subjective questions. The last paper asked students to write prompts, checks and short decisions, not only pick options. Learn how in seven short lessons, then try the mini papers.</p>
        <div className="et-go"><Link href="/prompt-kitchen/lessons" className="btn yellow">Start the lessons →</Link><a href="#minis" className="btn ghost">Mini papers</a></div>
      </header>
      <WrittenDisclaimer />
      <SaveNudge what="answers" />

      <section>
        <h2 className="serif">1. Short lessons</h2>
        <LessonCards />
      </section>

      <section id="minis">
        <h2 className="serif">2. Mini papers</h2>
        <p className="muted">Four written questions each. Take your time in practice mode, or try the {MINI_MINUTES}-minute timer.</p>
        <PaperCards papers={minis} mini />
      </section>

      <section>
        <h2 className="serif">How feedback works</h2>
        <ol className="wl-how">
          <li><strong>Write, then press “Get feedback”.</strong> Pepper points out what’s missing, over the limit or picked wrongly. Fix it, and check again.</li>
          <li><strong>Mark yourself.</strong> Give yourself marks for each point, then compare with one good answer.</li>
          <li><strong>Run your prompt.</strong> Prompt questions come with three unseen texts. Send your prompt to an AI, paste the reply back, and see if it’s right.</li>
          <li><strong>Ask your own AI.</strong> Choose it from the list next to a question. One button opens it with the question and your answer, ready to be marked. Some sites need you to paste it yourself. You can also copy just the question and your answer, and paste them anywhere.</li>
        </ol>
      </section>

      <section className="et-format">
        <h2 className="serif">What the last paper asked for</h2>
        <div className="wr-table"><table>
          <thead><tr><th scope="col">Task</th><th scope="col">Marks</th><th scope="col">Word limit</th></tr></thead>
          <tbody>{TASK_ORDER.map((k) => <tr key={k}><th scope="row">{TASKS[k].label}</th><td>{TASKS[k].marks}</td><td>{TASKS[k].words}</td></tr>)}</tbody>
        </table></div>
        <p className="muted">These are the kinds of tasks, marks and limits in the <a href={PAST_PAPER} target="_blank" rel="noopener noreferrer">September 2026 paper on quizpractice.space ↗</a>. My questions use new situations. For all nine kinds in one go, sit the written part of a <Link href="/end-term">full paper</Link>.</p>
      </section>
      <AIDisclaimer short />
    </div>
  );
}
