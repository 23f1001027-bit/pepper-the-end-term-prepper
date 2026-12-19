import Link from "next/link";
import { notFound } from "next/navigation";
import { CONTENT, shelfItem } from "@/content/registry";
import { requireStudent } from "@/lib/gate";
import { BKToggle } from "@/components/practice/BrokenKeyboard";
import { Palette } from "@/components/practice/Palette";
import { PaperControls } from "@/components/practice/PaperControls";
import { minutesFor } from "@/components/practice/paper";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: `Practice paper · ${shelfItem(slug)?.title ?? ""}` };
}

export default async function PracticeHome({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = shelfItem(slug);
  const wc = CONTENT[slug];
  if (!item || !wc) notFound();
  await requireStudent(`/w/${slug}/practice`);
  const qs = wc.practice;
  const marks = qs.reduce((s, q) => s + q.marks, 0);
  const count = (t: string) => qs.filter((q) => q.type === t).length;

  return (
    <div className="wrap">
      <div className="page-head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Shelf</Link><span className="sep">/</span>
          <Link href={`/w/${slug}`}>Week {item.spineNumber}</Link><span className="sep">/</span><span>Practice paper</span>
        </nav>
      </div>

      <div className="exam-sheet">
        <div className="exam-sheet-head">
          <div>
            <div className="eyebrow">Pepper mock end-term · {item.title}</div>
            <h1 className="display exam-title">Week {item.spineNumber} practice paper</h1>
          </div>
          <div className="exam-stamps">
            <span className="stamp red">NOT OFFICIAL</span>
            <span className="stamp">AI-GENERATED</span>
          </div>
        </div>

        <div className="exam-facts">
          <div><span className="pixel">{qs.length}</span><span>questions</span></div>
          <div><span className="pixel">{marks}</span><span>marks</span></div>
          <div><span className="pixel">~{minutesFor(marks)}</span><span>min (last ET pace)</span></div>
          <div><span className="pixel">{count("mcq")}/{count("msq")}/{count("numeric")}/{count("subjective")}</span><span>MCQ · MSQ · NUM · WRITTEN</span></div>
        </div>

        <div className="callout red strong-disclaimer">
          <strong>Read this first.</strong> None of these questions are official practice questions — not from the instructors, not from IITM.
          They were AI-generated purely for good ol’ self-initiated practice, modelled on the <em>style</em> of the May 2026 end-term.
          We vetted them carefully, but <strong>some may still be wrong</strong>. If an answer looks off, <strong>google it up yourself — read the docs,
          run the command. Don’t ask AI again.</strong>
        </div>

        <div className="grid-2 exam-rules">
          <div>
            <h3 className="boxed-title">Instructions</h3>
            <ol className="steps-list">
              <li>One question per page, like the real exam. Use the palette to jump around and ☆ mark for review.</li>
              <li><strong>MCQ</strong>: one correct option. <strong>MSQ</strong>: one or more correct — marks only for the exact set.</li>
              <li><strong>Numeric</strong>: type a number. <strong>Written</strong>: short, precise answers — you’ll self-grade with a rubric.</li>
              <li>Answers save as you go. Submit when done to unlock the answer key and explanations at the end.</li>
              <li>The last end-term had negative marking on some MCQs — practise only answering when you can justify it.</li>
              <li>Exam conditions: no AI, no tabs full of solutions. Just you, the docs in your head, and a terminal if you really need one.</li>
            </ol>
          </div>
          <div>
            <h3 className="boxed-title">Exam-hall settings</h3>
            <BKToggle />
            <p className="faint" style={{ fontSize: ".88rem", marginTop: 10 }}>
              Simulates the exam-centre keyboards from last term: written and numeric answers can only be typed on an on-screen keyboard.
              Tap <strong>?</strong> to read why.
            </p>
          </div>
        </div>

        <div className="exam-palette" id="submit">
          <h3 className="boxed-title">Your paper</h3>
          <Palette slug={slug} questions={qs} />
          <div className="row" style={{ marginTop: 18, justifyContent: "space-between" }}>
            <Link href={`/w/${slug}/practice/1`} className="btn yellow lg">Start / resume →</Link>
            <PaperControls slug={slug} questions={qs} />
          </div>
        </div>
      </div>
    </div>
  );
}
