import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { CONTENT, SHELF, itemName, shelfItem } from "@/content/registry";
import { QuestionGrid } from "@/components/reflections/QuestionGrid";
import { WeekPills } from "@/components/reflections/WeekPills";
import { NoteBox } from "@/components/NoteBox";
import { SaveNudge } from "@/components/SaveNudge";

export const dynamicParams = false;
export function generateStaticParams() {
  return SHELF.filter((s) => CONTENT[s.slug]).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const it = shelfItem((await params).slug);
  return { title: it ? `Reflections · ${itemName(it)}` : "Not found" };
}

export default async function ReflectionsWeek({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = shelfItem(slug);
  const wc = CONTENT[slug];
  if (!item || !wc) notFound();
  const n = wc.gaQuestions.length;
  const marks = wc.gaQuestions.reduce((s, q) => s + q.marks, 0);
  const isWeek = item.kind === "ga";
  return (
    <div className="wrap">
      <WeekPills current={slug} />
      <div className="page-head refl-head">
        <span className="mono faint refl-kicker">{itemName(item)}{n ? ` · ${n} questions · ${wc.gaQuestions.some((q) => q.marksNote) ? "up to " : ""}${marks} marks` : ""}</span>
        <h1 className="serif refl-h1">{item.title}</h1>
        <p className="muted">
          {n ? "Each question has a one-line summary, a space for your own notes, and "
            + (Object.values(wc.lenses ?? {}).some((l) => l.official) ? "what it could be teaching: the official note in simpler words where there is one, and Claude’s guess where there isn’t." : "Claude’s guess at what it could be teaching.")
            : isWeek ? "This week’s GA questions will land here once the GA is done."
            : "Its questions aren’t on the public exam site, so this one is just a space for your notes."}
          {!n || isWeek ? "" : " Projects and the ROE have no guesses, just your notes."}
        </p>
        <div className="row">
          {isWeek && <Link href={`/w/${slug}`} className="btn ghost sm">Study {itemName(item)} →</Link>}
          {item.officialUrl && <a className="btn ghost sm" href={item.officialUrl} target="_blank" rel="noopener noreferrer">Official page ↗</a>}
        </div>
        <SaveNudge what="reflections" />
      </div>
      {n > 0 && <QuestionGrid slug={slug} questions={wc.gaQuestions.map((q) => ({ id: q.id, title: q.title, marks: q.marks, marksNote: q.marksNote }))} />}
      {!isWeek && (
        <section className="section" id="notes">
          <NoteBox scope={slug} title={`My notes for ${item.title}`} prompt="What you built or tried, what worked, what you would do differently, and anything worth remembering for the end term…" />
        </section>
      )}
    </div>
  );
}
