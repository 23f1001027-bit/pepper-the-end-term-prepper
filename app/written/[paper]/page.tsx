import { notFound } from "next/navigation";
import { EndTermPaper } from "@/components/endterm/Paper";
import { MINIS } from "@/content/endterm";

export const dynamicParams = false;
export function generateStaticParams() {
  return MINIS.map((p) => ({ paper: p.slug }));
}

const find = async (params: Promise<{ paper: string }>) => { const { paper } = await params; return MINIS.find((p) => p.slug === paper); };

export async function generateMetadata({ params }: { params: Promise<{ paper: string }> }) {
  const p = await find(params);
  return { title: p ? `${p.title} · Written answers` : "Written answers" };
}

export default async function MiniPage({ params }: { params: Promise<{ paper: string }> }) {
  const paper = await find(params);
  if (!paper) notFound();
  return <EndTermPaper key={paper.slug} paper={paper} mini />;
}
