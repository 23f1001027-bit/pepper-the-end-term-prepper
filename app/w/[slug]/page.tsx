import Link from "next/link";
import { notFound } from "next/navigation";
import { SHELF, CONTENT, shelfItem } from "@/content/registry";
import { requireStudent } from "@/lib/gate";
import { CoverFront } from "@/components/Covers";
import { RichP, Rich } from "@/components/Rich";
import { WeekProgress } from "@/components/week/WeekProgress";
import { GAGrid } from "@/components/week/GAGrid";
import { NoteBox } from "@/components/NoteBox";

export function generateStaticParams() {
  return SHELF.filter((s) => CONTENT[s.slug]).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const it = shelfItem(slug);
  return { title: it ? `${it.kind === "ga" ? "Week " + it.spineNumber : it.title} · ${it.title}` : "Not found" };
}

export default async function WeekHub({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = shelfItem(slug);
  const wc = CONTENT[slug];
  if (!item || !wc) notFound();
  await requireStudent(`/w/${slug}`);

  const marks = wc.gaQuestions.reduce((s, q) => s + q.marks, 0);
  const paperMarks = wc.practice.reduce((s, q) => s + q.marks, 0);

  return (
    <div className="wrap">
      <div className="page-head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Shelf</Link><span className="sep">/</span><span>{item.kind === "ga" ? `Week ${item.spineNumber}` : item.title}</span>
        </nav>
        <div className="weekhead">
          <div className="weekhead-cover rise"><CoverFront item={item} compact /></div>
          <div className="weekhead-body rise d1">
            <div className="row">
              <span className="tag ink">{item.kind === "ga" ? `WEEK ${item.spineNumber}` : item.spineLabel}</span>
              <span className="tag outline">{item.schedule}</span>
            </div>
            <h1 className="display weekhead-title">{item.title}</h1>
            <p className="weekhead-sub hand">{item.tagline}</p>
            <div className="prose"><RichP items={wc.intro} /></div>
            <div className="row">
              <Link className="btn yellow" href={`/w/${slug}/learn`}>① Learn it</Link>
              <Link className="btn ghost" href={`#ga`}>② GA questions</Link>
              <Link className="btn ghost" href={`/w/${slug}/practice`}>③ Practice paper</Link>
            </div>
          </div>
          <div className="weekhead-side rise d2 card hard"><WeekProgress slug={slug} /></div>
        </div>
      </div>

      <section className="section" id="outcomes">
        <div className="section-title"><h2>What this week was teaching you</h2><span className="hand muted" style={{ fontSize: "1.2rem" }}>learning outcomes</span></div>
        <div className="outcomes">
          {wc.outcomes.map((o, i) => (
            <div key={o.title} className="outcome" style={{ ["--r" as string]: `${(i % 3) - 1}deg` }}>
              <span className="outcome-n pixel">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <strong>{o.title}</strong>
                <p className="muted"><Rich text={o.detail} /></p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section" id="learn">
        <div className="section-title"><h2>① The explainer</h2><span className="boxed-title">{wc.concepts.length} concepts · {wc.concepts.reduce((s, c) => s + c.quiz.length, 0)} mini-quizzes</span></div>
        <div className="concept-chips">
          {wc.concepts.map((c) => (
            <Link key={c.id} href={`/w/${slug}/learn#${c.id}`} className={`sticker chip-${c.color}`} style={{ ["--c" as string]: `var(--${c.color})` }}>{c.title}</Link>
          ))}
        </div>
      </section>

      <section className="section" id="ga">
        <div className="section-title"><h2>② Every GA question</h2><span className="boxed-title">{wc.gaQuestions.length} questions · {marks} marks</span></div>
        <p className="muted" style={{ maxWidth: 720 }}>Each one on its own page — what it asked, what it was really testing, how to think about it, the traps, and the end-term angle. Values in the real GA were personalised per student.</p>
        <GAGrid slug={slug} questions={wc.gaQuestions} concepts={wc.concepts} />
      </section>

      <section className="section" id="practice">
        <div className="section-title"><h2>③ Practice paper</h2></div>
        <Link href={`/w/${slug}/practice`} className="paper-card">
          <div className="paper-card-l">
            <span className="tag red">AI-GENERATED · NOT OFFICIAL</span>
            <h3 className="display" style={{ fontSize: "2rem", margin: "10px 0 6px" }}>Week {item.spineNumber} mock end-term</h3>
            <p className="muted">{wc.practice.length} questions · {paperMarks} marks · MCQ, MSQ, numeric & written · answers at the end</p>
            <span className="btn">Start paper →</span>
          </div>
          <div className="paper-card-r" aria-hidden>
            <div className="paper-sheet"><span /><span /><span /><span /><span /><b>A</b><b>B</b><b className="on">C</b><b>D</b></div>
          </div>
        </Link>
      </section>

      <section className="section" id="links">
        <div className="section-title"><h2>Useful links</h2></div>
        <div className="grid-3">
          {wc.links.map((g) => (
            <div key={g.group} className="card linkcard">
              <div className="eyebrow" style={{ marginBottom: 10 }}>{g.group}</div>
              <ul>
                {g.items.map((l) => (
                  <li key={l.url}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>
                    {l.note && <span className="faint"> — {l.note}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="section" id="notes">
        <div className="section-title"><h2>Week notes</h2></div>
        <NoteBox scope={slug} title={`My notes for ${item.kind === "ga" ? "Week " + item.spineNumber : item.title}`} prompt="The big picture: what clicked this week, what still feels shaky, what to revise before the end term…" />
      </section>
    </div>
  );
}
