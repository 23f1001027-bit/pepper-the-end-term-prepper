import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { CONTENT, SHELF, itemName, shelfItem } from "@/content/registry";
import { RichP } from "@/components/Rich";
import { MarkDone } from "@/components/week/MarkDone";
import { NoteBox } from "@/components/NoteBox";
import { GALensBox } from "@/components/reflections/GALensBox";
import { WeekPills } from "@/components/reflections/WeekPills";
import { SaveNudge } from "@/components/SaveNudge";
import { K } from "@/lib/progress";

export const dynamicParams = false;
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
  const ideas = Object.values(CONTENT).flatMap((w) => w.concepts.filter((c) => c.ga?.includes(`${slug}/${qid}`)).map((c) => ({ week: w.slug, id: c.id, title: c.title })));

  return (
    <div className="wrap narrow-wide">
      <WeekPills current={slug} />
      <div className="page-head tight">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/reflections">Reflections</Link><span className="sep">/</span>
          <Link href={`/reflections/${slug}`}>{itemName(item)}</Link><span className="sep">/</span><span>Q{idx + 1}</span>
        </nav>
      </div>

      <div className="gaq-layout">
        <div className="gaq-main">
          <header className="gaq-head">
            <div className="row">
              <span className="ticket"><span className="pixel">Q{String(idx + 1).padStart(2, "0")}</span><span className="mono">/{total}</span></span>
              <span className="tag outline">{q.marksNote ?? (q.marks ? `${q.marks} mark${q.marks === 1 ? "" : "s"}` : "no marks")}</span>
            </div>
            <h1 className="display gaq-title">{q.title}</h1>
          </header>

          <section className="gaq-block ask">
            <div className="gaq-label"><span className="tag ink">WHAT IT WAS ABOUT</span><span className="hand muted">a one-line summary, not the official wording</span></div>
            <div className="prose"><RichP items={q.ask} /></div>
            {item.officialUrl && (
              <p className="faint gaq-official">
                For the real question, open the <a href={item.officialUrl} target="_blank" rel="noopener noreferrer">official {item.kind === "ga" ? "GA" : "exam"} page ↗</a>.
              </p>
            )}
          </section>

          <SaveNudge what="reflections" compact />
          <NoteBox
            scope={`${slug}/ga/${q.id}`}
            title="What did you learn from this one?"
            prompt="However you solved it, whatever you picked up — in your own words."
          />

          {wc.lenses?.[q.id] && <GALensBox lens={wc.lenses[q.id]} officialUrl={item.officialUrl} week={itemName(item)} slug={slug} />}

          {ideas.length > 0 && (
            <p className="sources gaq-ideas">
              <span className="mono sources-label">Read up on it</span>
              {ideas.map((c) => <Link key={c.week + c.id} href={`/w/${c.week}/learn#${c.id}`}>{c.title} (Week {Number(c.week.slice(2))})</Link>)}
            </p>
          )}

          <div className="gaq-actions">
            <MarkDone pkey={K.ga(slug, q.id)} field="reviewed" label="Mark as done" doneLabel="Done ✓" />
            {item.officialUrl && <a className="btn ghost sm" href={item.officialUrl} target="_blank" rel="noopener noreferrer">Official {item.kind === "ga" ? "GA" : "page"} ↗</a>}
          </div>

          <nav className="pager" aria-label="Question navigation">
            {prev ? <Link href={`/reflections/${slug}/${prev.id}`} className="pager-btn"><span className="faint mono">← prev</span><span>{prev.title}</span></Link> : <span />}
            {next ? (
              <Link href={`/reflections/${slug}/${next.id}`} className="pager-btn right"><span className="faint mono">next →</span><span>{next.title}</span></Link>
            ) : (
              <Link href={`/reflections/${slug}`} className="pager-btn right"><span className="faint mono">all done →</span><span>Back to {itemName(item)}</span></Link>
            )}
          </nav>
        </div>

        <aside className="gaq-aside">
          <div className="card">
            <div className="eyebrow">Jump to</div>
            <ol className="gaq-index">
              {wc.gaQuestions.map((x, i) => (
                <li key={x.id}>
                  <Link href={`/reflections/${slug}/${x.id}`} className={x.id === q.id ? "cur" : ""}>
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
