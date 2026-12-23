import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { CONTENT, SHELF, shelfItem, sourcesFor } from "@/content/registry";
import { AnswerKey } from "@/components/practice/AnswerKey";

export const dynamicParams = false;
export function generateStaticParams() {
  return SHELF.filter((s) => CONTENT[s.slug]?.practice.length).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: `Answers · ${shelfItem(slug)?.title ?? ""} practice paper` };
}

export default async function Answers({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = shelfItem(slug);
  const wc = CONTENT[slug];
  if (!item || !wc || !wc.practice.length) notFound();
  return (
    <div className="wrap">
      <div className="page-head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/shelf">Shelf</Link><span className="sep">/</span>
          <Link href={`/w/${slug}`}>Week {item.spineNumber}</Link><span className="sep">/</span>
          <Link href={`/w/${slug}/practice`}>Practice paper</Link><span className="sep">/</span><span>Answers</span>
        </nav>
        <h1 className="display" style={{ fontSize: "clamp(1.7rem,4.2vw,2.7rem)", margin: "6px 0 0" }}>Answer key & explanations</h1>
      </div>
      <AnswerKey
        slug={slug}
        questions={wc.practice}
        sources={Object.fromEntries(wc.practice.map((q) => [q.id, sourcesFor(wc, q)]))}
        gaTitles={Object.fromEntries(wc.gaQuestions.map((q) => [q.id, q.title]))}
      />
    </div>
  );
}
