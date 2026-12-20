import Link from "next/link";
import { notFound } from "next/navigation";
import { CONTENT, SHELF, shelfItem } from "@/content/registry";
import { RichP } from "@/components/Rich";
import { MarkDone } from "@/components/week/MarkDone";
import { NoteBox } from "@/components/NoteBox";
import { GALensBox } from "@/components/week/GALensBox";
import { K } from "@/lib/progress";

export function generateStaticParams() {
  return SHELF.filter((s) => CONTENT[s.slug]).flatMap((s) => CONTENT[s.slug].gaQuestions.map((q) => ({ slug: s.slug, qid: q.id })));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; qid: string }> }) {
  const { slug, qid } = await params;
  const q = CONTENT[slug]?.gaQuestions.find((x) => x.id === qid);
  return { title: q ? `${q.title} · ${shelfItem(slug)?.title}` : "Not found" };
}

export default async function GAQuestionPage({ params }: { params: Promise<{ slug: string; qid: string }> }) {
  const { slug, qid } = await params;
  const item = shelfItem(slug);
  const wc = CONTENT[slug];
  const idx = wc?.gaQuestions.findIndex((q) => q.id === qid) ?? -1;
  if (!item || !wc || idx < 0) notFound();

  const q = wc.gaQuestions[idx];
  const prev = wc.gaQuestions[idx - 1];
  const next = wc.gaQuestions[idx + 1];
  const total = wc.gaQuestions.length;

  return (
    <div className="wrap narrow-wide">
      <div className="page-head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Shelf</Link><span className="sep">/</span>
          <Link href={`/w/${slug}`}>{item.kind === "ga" ? `Week ${item.spineNumber}` : item.title}</Link><span className="sep">/</span>
          <Link href={`/w/${slug}#ga`}>{item.kind === "ga" ? "GA" : "Questions"}</Link><span className="sep">/</span><span>Q{idx + 1}</span>
        </nav>
      </div>

      <div className="gaq-layout">
        <div className="gaq-main">
          <header className="gaq-head">
            <div className="row">
              <span className="ticket"><span className="pixel">Q{String(idx + 1).padStart(2, "0")}</span><span className="mono">/{total}</span></span>
              <span className="tag outline">{q.marks ? `${q.marks} mark${q.marks === 1 ? "" : "s"}` : "no marks"}</span>
            </div>
            <h1 className="display gaq-title">{q.title}</h1>
          </header>

          <section className="gaq-block ask">
            <div className="gaq-label"><span className="tag ink">WHAT IT WAS ABOUT</span><span className="hand muted">a one-line summary in our own words</span></div>
            <div className="prose"><RichP items={q.ask} /></div>
            {item.officialUrl && (
              <p className="faint gaq-official">
                For the real question, open the <a href={item.officialUrl} target="_blank" rel="noopener noreferrer">official {item.kind === "ga" ? "GA" : "exam"} page ↗</a>.
              </p>
            )}
          </section>

          <NoteBox
            scope={`${slug}/ga/${q.id}`}
            title="What did you learn from this one?"
            prompt="However you solved it, whatever you picked up — in your own words."
          />

          {wc.lenses?.[q.id] && <GALensBox lens={wc.lenses[q.id]} />}

          <div className="gaq-actions">
            <MarkDone pkey={K.ga(slug, q.id)} field="reviewed" label="Mark as done" doneLabel="Done ✓" />
            {item.officialUrl && <a className="btn ghost sm" href={item.officialUrl} target="_blank" rel="noopener noreferrer">Official {item.kind === "ga" ? "GA" : "page"} ↗</a>}
          </div>

          <nav className="pager" aria-label="Question navigation">
            {prev ? <Link href={`/w/${slug}/ga/${prev.id}`} className="pager-btn"><span className="faint mono">← prev</span><span>{prev.title}</span></Link> : <span />}
            {next ? (
              <Link href={`/w/${slug}/ga/${next.id}`} className="pager-btn right"><span className="faint mono">next →</span><span>{next.title}</span></Link>
            ) : (
              <Link href={`/w/${slug}#ga`} className="pager-btn right"><span className="faint mono">all done →</span><span>Back to {item.kind === "ga" ? "the week" : item.title}</span></Link>
            )}
          </nav>
        </div>

        <aside className="gaq-aside">
          <div className="card">
            <div className="eyebrow">Jump to</div>
            <ol className="gaq-index">
              {wc.gaQuestions.map((x, i) => (
                <li key={x.id}>
                  <Link href={`/w/${slug}/ga/${x.id}`} className={x.id === q.id ? "cur" : ""}>
                    <span className="mono faint">{String(i + 1).padStart(2, "0")}</span> {x.title}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
