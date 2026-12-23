import { notFound } from "next/navigation";
import { EndTermPaper } from "@/components/endterm/Paper";
import { PAPERS, paperBySlug } from "@/content/endterm";

export const dynamicParams = false;
export function generateStaticParams() {
  return PAPERS.map((p) => ({ paper: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ paper: string }> }) {
  const p = paperBySlug((await params).paper);
  return { title: p ? `${p.title} · End-term practice` : "End-term practice" };
}

export default async function PaperPage({ params }: { params: Promise<{ paper: string }> }) {
  const paper = paperBySlug((await params).paper);
  if (!paper) notFound();
  return <EndTermPaper key={paper.slug} paper={paper} />;
}
