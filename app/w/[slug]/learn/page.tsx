import Link from "next/link";
import { notFound } from "next/navigation";
import { CONTENT, shelfItem } from "@/content/registry";
import { requireStudent } from "@/lib/gate";
import { Rich, RichP } from "@/components/Rich";
import { Visual } from "@/components/visuals";
import { MiniQuiz } from "@/components/week/MiniQuiz";
import { MarkDone } from "@/components/week/MarkDone";
import { LearnTOC } from "@/components/week/LearnTOC";
import { NoteBox } from "@/components/NoteBox";
import { K } from "@/lib/progress";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const it = shelfItem(slug);
  return { title: `Explainer · ${it?.title ?? slug}` };
}

export default async function Learn({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = shelfItem(slug);
  const wc = CONTENT[slug];
  if (!item || !wc) notFound();
  await requireStudent(`/w/${slug}/learn`);

  return (
    <div className="wrap">
      <div className="page-head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Shelf</Link><span className="sep">/</span>
          <Link href={`/w/${slug}`}>Week {item.spineNumber}</Link><span className="sep">/</span><span>Explainer</span>
        </nav>
        <div className="learn-hero">
          <span className="hand muted" style={{ fontSize: "1.4rem" }}>no coding background? perfect.</span>
          <h1 className="display learn-title">The {item.title} explainer</h1>
          <p className="muted" style={{ maxWidth: 700 }}>
            Every idea twice — <span className="hl">🍼 in plain words</span>, then <span className="hl">⚙ technically</span> — with a picture you can poke,
            key terms, and quick checks. Mark each one understood when it clicks.
          </p>
          <div className="legend">
            <span className="tag yellow">🍼 plain words</span>
            <span className="tag blue">⚙ technical</span>
            <span className="tag pink">🧪 quick checks</span>
            <span className="tag green">✎ your notes</span>
          </div>
        </div>
      </div>

      <div className="learn-layout">
        <aside className="learn-aside"><LearnTOC week={slug} concepts={wc.concepts} /></aside>
        <div className="learn-main">
          {wc.concepts.map((c, i) => (
            <article key={c.id} id={c.id} className="concept" style={{ ["--c" as string]: `var(--${c.color})` }}>
              <header className="concept-head">
                <span className="concept-n pixel">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h2 className="display concept-title">{c.title}</h2>
                  <p className="hand concept-kicker">{c.kicker}</p>
                </div>
              </header>

              <div className="concept-baby">
                <span className="tape tl" />
                <div className="concept-label">🍼 In plain words</div>
                <div className="prose"><RichP items={c.baby} /></div>
              </div>

              <div className="concept-visual"><Visual id={c.visual} /></div>

              <div className="concept-tech">
                <div className="concept-label">⚙ The technical version</div>
                <div className="prose"><RichP items={c.tech} /></div>
                {c.code && (
                  <figure className="codefig">
                    <figcaption className="mono">{c.code.label}</figcaption>
                    <pre><code>{c.code.text}</code></pre>
                  </figure>
                )}
              </div>

              <div className="terms">
                <div className="concept-label">🔑 Key terms</div>
                <dl>
                  {c.terms.map((t) => (
                    <div key={t.term} className="term">
                      <dt>{t.term}</dt>
                      <dd><Rich text={t.def} /></dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="quizzes">
                {c.quiz.map((q, qi) => <MiniQuiz key={q.id} week={slug} quiz={q} n={qi + 1} />)}
              </div>

              <div className="concept-foot">
                <MarkDone pkey={K.learn(slug, c.id)} />
                <a href={i + 1 < wc.concepts.length ? `#${wc.concepts[i + 1].id}` : `/w/${slug}#ga`} className="linkbtn">
                  {i + 1 < wc.concepts.length ? `Next: ${wc.concepts[i + 1].title} ↓` : "On to the GA questions →"}
                </a>
              </div>
              <NoteBox scope={`${slug}/learn/${c.id}`} title={`Notes · ${c.title}`} />
            </article>
          ))}
          <div className="learn-end card hard">
            <h3 className="display" style={{ fontSize: "1.8rem" }}>Explainer cleared?</h3>
            <p className="muted">Now see how each idea showed up in the actual GA, then test yourself on the practice paper.</p>
            <div className="row">
              <Link href={`/w/${slug}#ga`} className="btn yellow">GA questions →</Link>
              <Link href={`/w/${slug}/practice`} className="btn ghost">Practice paper →</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
