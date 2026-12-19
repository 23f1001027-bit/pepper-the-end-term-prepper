import Link from "next/link";
import { notFound } from "next/navigation";
import { CONTENT, SHELF, shelfItem } from "@/content/registry";
import { requireStudent } from "@/lib/gate";
import { Rich, RichP } from "@/components/Rich";
import { MarkDone } from "@/components/week/MarkDone";
import { NoteBox } from "@/components/NoteBox";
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
  await requireStudent(`/w/${slug}/ga/${qid}`);

  const q = wc.gaQuestions[idx];
  const prev = wc.gaQuestions[idx - 1];
  const next = wc.gaQuestions[idx + 1];
  const concepts = q.concepts.map((id) => wc.concepts.find((c) => c.id === id)).filter((c) => !!c);
  const related = wc.practice.filter((p) => p.relatedGA?.includes(q.id));
  const total = wc.gaQuestions.length;

  return (
    <div className="wrap narrow-wide">
      <div className="page-head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Shelf</Link><span className="sep">/</span>
          <Link href={`/w/${slug}`}>Week {item.spineNumber}</Link><span className="sep">/</span>
          <Link href={`/w/${slug}#ga`}>GA</Link><span className="sep">/</span><span>Q{idx + 1}</span>
        </nav>
      </div>

      <div className="gaq-layout">
        <div className="gaq-main">
          <header className="gaq-head">
            <div className="row">
              <span className="ticket"><span className="pixel">Q{String(idx + 1).padStart(2, "0")}</span><span className="mono">/{total}</span></span>
              <span className="tag outline">{q.marks} mark{q.marks === 1 ? "" : "s"}</span>
              <span className="tag outline mono">{q.id}</span>
            </div>
            <h1 className="display gaq-title">{q.title}</h1>
            <div className="row">
              {concepts.map((c) => (
                <Link key={c!.id} href={`/w/${slug}/learn#${c!.id}`} className={`sticker sm chip-${c!.color}`} style={{ ["--c" as string]: `var(--${c!.color})` }}>
                  {c!.title}
                </Link>
              ))}
            </div>
          </header>

          <section className="gaq-block ask">
            <div className="gaq-label"><span className="tag ink">THE ASK</span><span className="hand muted">paraphrased — your numbers were personalised</span></div>
            <div className="prose"><RichP items={q.ask} /></div>
          </section>

          <section className="gaq-block tests">
            <div className="gaq-label"><span className="tag yellow">WHAT IT WAS REALLY TESTING</span></div>
            <p className="gaq-tests"><Rich text={q.tests} /></p>
          </section>

          <section className="gaq-block">
            <div className="gaq-label"><span className="tag blue">HOW TO THINK ABOUT IT</span></div>
            <ol className="steps-list">
              {q.approach.map((a, i) => <li key={i}><Rich text={a} /></li>)}
            </ol>
            {q.code && (
              <figure className="codefig">
                <figcaption className="mono">{q.code.label}</figcaption>
                <pre><code>{q.code.text}</code></pre>
              </figure>
            )}
          </section>

          <section className="gaq-block gotchas">
            <div className="gaq-label"><span className="tag red">TRAPS PEOPLE FELL INTO</span></div>
            <ul className="trap-list">
              {q.gotchas.map((g, i) => <li key={i}><Rich text={g} /></li>)}
            </ul>
          </section>

          <section className="gaq-block et">
            <span className="stamp">END-TERM ANGLE</span>
            <p><Rich text={q.etAngle} /></p>
          </section>

          <div className="gaq-actions">
            <MarkDone pkey={K.ga(slug, q.id)} field="reviewed" label="Mark as reviewed" doneLabel="Reviewed ✓" />
            {item.officialUrl && <a className="btn ghost sm" href={item.officialUrl} target="_blank" rel="noopener noreferrer">Open the official GA ↗</a>}
          </div>

          <NoteBox scope={`${slug}/ga/${q.id}`} title="What did this question teach you?" prompt="Your approach, the command that finally worked, the trap you fell into… Make it public to help a classmate." />

          <nav className="pager" aria-label="Question navigation">
            {prev ? <Link href={`/w/${slug}/ga/${prev.id}`} className="pager-btn"><span className="faint mono">← prev</span><span>{prev.title}</span></Link> : <span />}
            {next ? (
              <Link href={`/w/${slug}/ga/${next.id}`} className="pager-btn right"><span className="faint mono">next →</span><span>{next.title}</span></Link>
            ) : (
              <Link href={`/w/${slug}/practice`} className="pager-btn right"><span className="faint mono">done with the GA →</span><span>Try the practice paper</span></Link>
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
          {related.length > 0 && (
            <div className="card" style={{ marginTop: 14 }}>
              <div className="eyebrow">Practice questions on this</div>
              <ul className="gaq-related">
                {related.map((p) => {
                  const n = wc.practice.indexOf(p) + 1;
                  return <li key={p.id}><Link href={`/w/${slug}/practice/${n}`}>Q{n} · {p.topic}</Link></li>;
                })}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
