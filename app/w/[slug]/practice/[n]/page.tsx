import Link from "next/link";
import { notFound } from "next/navigation";
import { CONTENT, SHELF, shelfItem } from "@/content/registry";
import { requireStudent } from "@/lib/gate";
import { PracticeRunner } from "@/components/practice/Runner";

export function generateStaticParams() {
  return SHELF.filter((s) => CONTENT[s.slug]).flatMap((s) => CONTENT[s.slug].practice.map((_, i) => ({ slug: s.slug, n: String(i + 1) })));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; n: string }> }) {
  const { slug, n } = await params;
  return { title: `Practice Q${n} · ${shelfItem(slug)?.title ?? ""}` };
}

export default async function PracticeQ({ params }: { params: Promise<{ slug: string; n: string }> }) {
  const { slug, n } = await params;
  const item = shelfItem(slug);
  const wc = CONTENT[slug];
  const num = Number(n);
  if (!item || !wc || !Number.isInteger(num) || num < 1 || num > wc.practice.length) notFound();
  await requireStudent(`/w/${slug}/practice/${num}`);
  return (
    <div className="wrap">
      <div className="page-head tight">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Shelf</Link><span className="sep">/</span>
          <Link href={`/w/${slug}`}>Week {item.spineNumber}</Link><span className="sep">/</span>
          <Link href={`/w/${slug}/practice`}>Practice paper</Link><span className="sep">/</span><span>Q{num}</span>
        </nav>
      </div>
      <PracticeRunner key={num} slug={slug} n={num} />
    </div>
  );
}
