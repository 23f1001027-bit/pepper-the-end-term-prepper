import Link from "next/link";
import { notFound } from "next/navigation";
import { CONTENT, shelfItem } from "@/content/registry";
import { requireStudent } from "@/lib/gate";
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
  const warm = qs.filter((q) => q.section === "warm-up").length;
  const exam = qs.length - warm;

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
          <div><span className="pixel">~{minutesFor(marks)}</span><span>min, if you like a timer</span></div>
          <div><span className="pixel">{count("mcq")}/{count("msq")}</span><span>MCQ · MSQ</span></div>
        </div>

        <div className="callout red strong-disclaimer">
          <strong>Read this first.</strong> None of these questions are official practice questions — not from the instructors, not from IITM.
          They were AI-generated purely for good ol’ self-initiated practice, modelled on the <em>style</em> of the May 2026 end-term.
          We vetted them carefully, but <strong>some may still be wrong</strong>. If an answer looks off, <strong>google it up yourself — read the docs,
          run the command. Don’t ask AI again.</strong>
        </div>

        <div className="grid-2 exam-rules">
          <div>
            <h3 className="boxed-title">How it works</h3>
            <ol className="steps-list">
              <li>One question per page. Use the palette to jump around, and ☆ mark anything you want to come back to.</li>
              <li><strong>MCQ</strong>: pick one. <strong>MSQ</strong>: pick every right option — marks only for the exact set.</li>
              <li>Answers save as you go. Submit when you’re done to see your score and a short explanation for each one.</li>
              <li>The timer is only a guide. Going slower is completely fine.</li>
            </ol>
          </div>
          <div>
            <h3 className="boxed-title">Two parts</h3>
            <ol className="steps-list">
              <li><strong>Warm-up ({warm})</strong>: quick checks on the basics from the explainer. If you did the explainer, these should feel friendly.</li>
              <li><strong>Exam-style ({exam})</strong>: a short situation, then a question about it — closer to how the end term asks things.</li>
            </ol>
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
