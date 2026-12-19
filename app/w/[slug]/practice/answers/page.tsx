import Link from "next/link";
import { notFound } from "next/navigation";
import { CONTENT, shelfItem } from "@/content/registry";
import { requireStudent } from "@/lib/gate";
import { AnswerKey } from "@/components/practice/AnswerKey";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: `Answers · ${shelfItem(slug)?.title ?? ""} practice paper` };
}

export default async function Answers({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = shelfItem(slug);
  const wc = CONTENT[slug];
  if (!item || !wc) notFound();
  await requireStudent(`/w/${slug}/practice/answers`);
  return (
    <div className="wrap">
      <div className="page-head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Shelf</Link><span className="sep">/</span>
          <Link href={`/w/${slug}`}>Week {item.spineNumber}</Link><span className="sep">/</span>
          <Link href={`/w/${slug}/practice`}>Practice paper</Link><span className="sep">/</span><span>Answers</span>
        </nav>
        <h1 className="display" style={{ fontSize: "clamp(2.2rem,5vw,3.6rem)", margin: "6px 0 0" }}>Answer key & explanations</h1>
      </div>
      <AnswerKey slug={slug} />
    </div>
  );
}
