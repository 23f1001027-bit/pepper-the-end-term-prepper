import { KitchenCard } from "@/components/written/KitchenCard";
import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { SHELF, CONTENT, shelfItem } from "@/content/registry";
import { CoverFront } from "@/components/Covers";
import { RichP, Rich } from "@/components/Rich";
import { WeekProgress } from "@/components/week/WeekProgress";
import { SaveNudge } from "@/components/SaveNudge";
import { NoteBox } from "@/components/NoteBox";

export const dynamicParams = false;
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

  const paperMarks = wc.practice.reduce((s, q) => s + q.marks, 0);
  const must = wc.concepts.filter((c) => c.tier === "must");
  const ga = wc.concepts.filter((c) => c.tier === "ga");
  const good = wc.concepts.filter((c) => c.tier === "good");
  const mins = (cs: typeof wc.concepts) => cs.reduce((s, c) => s + c.minutes, 0);
  const warm = wc.practice.filter((q) => q.section === "warm-up").length;
  // Projects and the ROE: just a notes space here; their questions live in Reflections.
  const qOnly = wc.concepts.length === 0 && wc.practice.length === 0;
  const name = item.kind === "ga" ? `Week ${item.spineNumber}` : item.title;

  return (
    <div className="wrap">
      <div className="page-head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/shelf">Shelf</Link><span className="sep">/</span><span>{item.kind === "ga" ? `Week ${item.spineNumber}` : item.title}</span>
        </nav>
        <div className="weekhead">
          <div className="weekhead-cover rise"><CoverFront item={item} compact /></div>
          <div className="weekhead-body rise d1">
            <div className="row">
              <span className="tag ink">{item.kind === "ga" ? `WEEK ${item.spineNumber}` : item.spineLabel}</span>
              {item.schedule && <span className="tag outline">{item.schedule}</span>}
            </div>
            <h1 className="display weekhead-title">{item.title}</h1>
            <p className="weekhead-sub hand">{item.tagline}</p>
            <div className="prose"><RichP items={wc.intro} /></div>
            {qOnly ? (
              <div className="row">
                {wc.gaQuestions.length > 0 && <Link className="btn yellow" href={`/reflections/${slug}`}>Reflect on the questions →</Link>}
                <Link className={`btn ${wc.gaQuestions.length ? "ghost" : "yellow"}`} href="#notes">✎ Notes</Link>
                {item.officialUrl && <a className="btn ghost" href={item.officialUrl} target="_blank" rel="noopener noreferrer">Official page ↗</a>}
              </div>
            ) : (
              <div className="row">
                <Link className="btn yellow" href={`/w/${slug}/learn`}>① Learn it</Link>
                <Link className="btn ghost" href={`/w/${slug}/practice`}>② Practice paper</Link>
              </div>
            )}
          </div>
          <div className="weekhead-side rise d2 card hard"><WeekProgress slug={slug} /></div>
        </div>
        <SaveNudge what={qOnly ? "reflections" : "progress"} />
      </div>

      {!qOnly && (<>
      <section className="section" id="outcomes">
        <div className="section-title"><h2>By the end of this week, you can…</h2></div>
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

      <section className="section" id="path">
        <div className="section-title"><h2>Your path</h2><span className="hand muted" style={{ fontSize: "1.2rem" }}>one step at a time</span></div>
        <ol className="path">
          <li>
            <Link href={`/w/${slug}/learn`} className="path-step">
              <span className="path-n pixel">1</span>
              <span className="path-body">
                <strong>Read the must-knows</strong>
                <span className="muted">{must.length} short ideas · about {mins(must)} min · one tiny quiz each</span>
              </span>
            </Link>
          </li>
          <li>
            <Link href={`/w/${slug}/practice`} className="path-step">
              <span className="path-n pixel">2</span>
              <span className="path-body">
                <strong>Try the warm-up questions</strong>
                <span className="muted">the first {warm} questions of the practice paper · about 10 min</span>
              </span>
            </Link>
          </li>
          {ga.length > 0 && (
            <li>
              <Link href={`/w/${slug}/learn#${ga[0].id}`} className="path-step">
                <span className="path-n pixel">3</span>
                <span className="path-body">
                  <strong>See what the GA adds</strong>
                  <span className="muted">{ga.length} short ideas from the graded work · about {mins(ga)} min</span>
                </span>
              </Link>
            </li>
          )}
          <li>
            <Link href={`/w/${slug}/learn#${good[0]?.id ?? ""}`} className="path-step optional">
              <span className="path-n pixel">{ga.length ? 4 : 3}</span>
              <span className="path-body">
                <strong>If you have energy: the good-to-knows</strong>
                <span className="muted">{good.length} more ideas · about {mins(good)} min · skip freely</span>
              </span>
            </Link>
          </li>
        </ol>
      </section>

      <section className="section" id="learn">
        <div className="section-title"><h2>① The explainer</h2><span className="boxed-title">{wc.concepts.length} ideas · ~{mins(wc.concepts)} min total</span></div>
        <div className="tier-row">
          <span className="tier-label">Must know</span>
          <div className="concept-chips">
            {must.map((c) => (
              <Link key={c.id} href={`/w/${slug}/learn#${c.id}`} className={`sticker chip-${c.color}`} style={{ ["--c" as string]: `var(--${c.color})` }}>{c.title}</Link>
            ))}
          </div>
        </div>
        {ga.length > 0 && (
          <div className="tier-row">
            <span className="tier-label">From the GA</span>
            <div className="concept-chips">
              {ga.map((c) => (
                <Link key={c.id} href={`/w/${slug}/learn#${c.id}`} className={`sticker chip-${c.color}`} style={{ ["--c" as string]: `var(--${c.color})` }}>{c.title}</Link>
              ))}
            </div>
          </div>
        )}
        <div className="tier-row">
          <span className="tier-label muted">Good to know</span>
          <div className="concept-chips soft">
            {good.map((c) => (
              <Link key={c.id} href={`/w/${slug}/learn#${c.id}`} className="sticker chip-plain">{c.title}</Link>
            ))}
          </div>
        </div>
      </section>

      </>)}

      {!qOnly && wc.practice.length > 0 && (
      <section className="section" id="practice">
        <div className="section-title"><h2>② Practice paper</h2></div>
        <Link href={`/w/${slug}/practice`} className="paper-card">
          <div className="paper-card-l">
            <span className="tag red">AI-GENERATED · NOT OFFICIAL</span>
            <h3 className="display" style={{ fontSize: "1.5rem", margin: "10px 0 6px" }}>Week {item.spineNumber} mock end-term</h3>
            <p className="muted">{wc.practice.length} questions · {paperMarks} marks · warm-up, exam-style{wc.practice.some((q) => q.section === "ga") && ", then the GA"} · MCQ & MSQ · answers at the end</p>
            <span className="btn">Start paper →</span>
          </div>
          <div className="paper-card-r" aria-hidden>
            <div className="paper-sheet"><span /><span /><span /><span /><span /><b>A</b><b>B</b><b className="on">C</b><b>D</b></div>
          </div>
        </Link>
        {slug === "ga3" && <KitchenCard>This week is about prompts, and the exam may ask you to write one. Practise that here.</KitchenCard>}
      </section>
      )}

      {wc.links.length > 0 && (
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
      )}

      <section className="section" id="notes">
        <div className="section-title"><h2>{item.kind === "ga" ? "Week notes" : "Notes"}</h2></div>
        <NoteBox scope={slug} title={`My notes for ${name}`} prompt={item.kind === "ga" ? "The big picture: what clicked this week, what still feels shaky, what to revise before the end term…" : "What you built or tried, what worked, what you would do differently, and anything worth remembering for the end term…"} />
      </section>
    </div>
  );
}
