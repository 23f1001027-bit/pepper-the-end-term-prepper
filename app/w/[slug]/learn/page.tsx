import { HashSettle } from "@/components/HashSettle";
import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { CONTENT, SHELF, conceptSources, shelfItem } from "@/content/registry";
import { Rich, RichP } from "@/components/Rich";
import { Visual } from "@/components/visuals";
import { MiniQuiz } from "@/components/week/MiniQuiz";
import { MarkDone } from "@/components/week/MarkDone";
import { LearnTOC } from "@/components/week/LearnTOC";
import { NoteDock } from "@/components/week/NoteDock";
import { Sources } from "@/components/Sources";
import { SaveNudge } from "@/components/SaveNudge";
import { K } from "@/lib/progress";

export const dynamicParams = false;
export function generateStaticParams() {
  return SHELF.filter((s) => CONTENT[s.slug]?.concepts.length).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const it = shelfItem(slug);
  return { title: `Explainer · ${it?.title ?? slug}` };
}

export default async function Learn({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = shelfItem(slug);
  const wc = CONTENT[slug];
  if (!item || !wc || !wc.concepts.length) notFound();

  const must = wc.concepts.filter((c) => c.tier === "must");
  const ga = wc.concepts.filter((c) => c.tier === "ga");
  const good = wc.concepts.filter((c) => c.tier === "good");
  const mins = (cs: typeof must) => cs.reduce((t, c) => t + c.minutes, 0);
  const ordered = [...must, ...ga, ...good];

  const renderConcept = (c: (typeof ordered)[number], i: number) => {
    const next = ordered[i + 1];
    return (
      <article key={c.id} id={c.id} className={`concept tier-${c.tier}`} style={{ ["--c" as string]: `var(--${c.color})` }}>
        <header className="concept-head">
          <span className="concept-n pixel">{String(i + 1).padStart(2, "0")}</span>
          <div>
            <h2 className="display concept-title">{c.title}</h2>
            <p className="hand concept-kicker">{c.kicker}</p>
            <div className="row" style={{ gap: 8 }}>
              <span className={`tag sm ${c.tier === "must" ? "red" : "outline"}`}>{c.tier === "must" ? "must know" : c.tier === "ga" ? (c.ga?.every((r) => !r.startsWith("ga")) ? "from the projects" : "from the GA") : "good to know"}</span>
              <span className="tag sm outline">~{c.minutes} min</span>
            </div>
          </div>
        </header>

        <div className="concept-baby">
          <span className="tape tl" />
          <div className="prose"><RichP items={c.simple} /></div>
        </div>

        {c.visual && <div className="concept-visual"><Visual id={c.visual} /></div>}

        <div className="remember">
          <div className="concept-label">★ If you remember nothing else</div>
          <ul>{c.remember.map((r, k) => <li key={k}><Rich text={r} /></li>)}</ul>
        </div>

        <div className="terms">
          <div className="concept-label">Words, decoded</div>
          <dl>
            {c.terms.map((t) => (
              <div key={t.term} className="term">
                <dt>{t.term}</dt>
                <dd><Rich text={t.def} /></dd>
              </div>
            ))}
          </dl>
        </div>

        {c.deeper && c.deeper.length > 0 && (
          <details className="deeper">
            <summary><span className="mono">+ A little deeper</span> <span className="faint">(optional — skip it if you're short on time)</span></summary>
            <ul>{c.deeper.map((d, k) => <li key={k}><Rich text={d} /></li>)}</ul>
          </details>
        )}

        <div className="quizzes">
          {c.quiz.map((q, qi) => <MiniQuiz key={q.id} week={slug} quiz={q} n={qi + 1} />)}
        </div>

        {c.ga && (
          <p className="sources">
            <span className="mono sources-label">Shows up in</span>
            {c.ga.map((ref) => {
              const [w, id] = ref.split("/");
              const i = CONTENT[w].gaQuestions.findIndex((q) => q.id === id);
              return <Link key={ref} href={`/reflections/${ref}`}>{w === slug ? "GA " : w === "roe" ? "ROE " : /^p/.test(w) ? `Project ${Number(shelfItem(w)?.spineNumber)} ` : `GA${w.slice(2)} `}Q{i + 1}: {CONTENT[w].gaQuestions[i].title}</Link>;
            })}
          </p>
        )}

        <Sources items={conceptSources(slug, c.id)} />

        <div className="concept-foot">
          <MarkDone pkey={K.learn(slug, c.id)} label="Got it" doneLabel="Got it ✓" />
          <a href={next ? `#${next.id}` : `/w/${slug}/practice`} className="linkbtn">
            {next ? `Next: ${next.title} ↓` : "On to the practice paper →"}
          </a>
        </div>
      </article>
    );
  };

  return (
    <div className="wrap learn-wrap">
      <HashSettle />
      <div className="page-head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/shelf">Shelf</Link><span className="sep">/</span>
          <Link href={`/w/${slug}`}>Week {item.spineNumber}</Link><span className="sep">/</span><span>Explainer</span>
        </nav>
        <div className="learn-hero">
          <span className="hand muted" style={{ fontSize: "1.4rem" }}>no background needed</span>
          <h1 className="display learn-title">Week {item.spineNumber}, gently</h1>
          <p className="muted" style={{ maxWidth: 680 }}>
            Short explanations in plain words, a picture you can play with, and one quick check each.
            Start with the <strong>must-knows</strong> (about {mins(must)} minutes). {ga.length > 0 ? "Then see what the GA adds, and skim the rest if you have time." : "The rest is a bonus for when you have time."}
          </p>
          <p className="faint" style={{ maxWidth: 680, fontSize: ".85rem" }}>
            Written by Claude, an AI, at Ana’s request, using the official lessons only as a map of topics. {["ga7", "ga8"].includes(slug) ? "Where the GA says what a question teaches, that note is retold here in simpler words. " : ga.length > 0 && "This week’s GA has no official list of what it teaches, so the ideas taken from it are Claude’s reading. "}Not checked by the course team. Every idea links to its sources, so verify anything that matters.
          </p>
          <SaveNudge what="progress" />
        </div>
      </div>

      <div className="learn-layout">
        <aside className="learn-aside"><LearnTOC week={slug} concepts={ordered.map((c) => ({ id: c.id, title: c.title, color: c.color, added: c.added }))} splits={[must.length, must.length + ga.length]} /></aside>
        <div className="learn-main">
          <div className="tier-head"><span className="tag red">MUST KNOW</span><span className="faint mono">{must.length} ideas · ~{mins(must)} min</span></div>
          {must.map((c, i) => renderConcept(c, i))}
          {ga.length > 0 && (
            <>
              <div className="tier-head good">
                <span className="tag yellow">FROM THE GA{ga.some((c) => c.ga?.some((r) => !r.startsWith("ga"))) && " & PROJECTS"}</span>
                <span className="faint mono">{ga.length} ideas · ~{mins(ga)} min · what the graded work adds to the week</span>
              </div>
              {ga.map((c, i) => renderConcept(c, must.length + i))}
            </>
          )}
          {good.length > 0 && (
            <>
              <div className="tier-head good">
                <span className="tag outline">GOOD TO KNOW</span>
                <span className="faint mono">{good.length} ideas · ~{mins(good)} min · read these if you have time</span>
              </div>
              {good.map((c, i) => renderConcept(c, must.length + ga.length + i))}
            </>
          )}
          <div className="learn-end card hard">
            <h3 className="display" style={{ fontSize: "1.45rem" }}>That's the week.</h3>
            <p className="muted">Next, try the practice questions, or look back at the GA and jot down what each question taught you.</p>
            <div className="row">
              <Link href={`/w/${slug}/practice`} className="btn yellow">Practice →</Link>
              <Link href={`/reflections/${slug}`} className="btn ghost">Reflect on the GA →</Link>
            </div>
          </div>
        </div>
        <NoteDock week={slug} concepts={ordered.map((c) => ({ id: c.id, title: c.title, color: c.color }))} />
      </div>
    </div>
  );
}
