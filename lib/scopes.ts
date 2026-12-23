import { SHELF } from "@/content/shelf";
import { OUTLINE } from "@/content/outline.gen";
import { plain } from "@/components/Rich";

/** Note scopes:  ga0 · ga0/learn/<concept> · ga0/ga/<qid> · ga0/pq/<pid> */
export function describeScope(scope: string): { week: string; label: string; href: string; kind: string } {
  const [week, kind, id] = scope.split("/");
  const item = SHELF.find((s) => s.slug === week);
  const wc = OUTLINE[week];
  const weekLabel = item ? (item.kind === "ga" ? `Week ${item.spineNumber} · ${item.title}` : item.title) : week;
  if (!kind) return { week: weekLabel, label: "Week notes", href: `/w/${week}#notes`, kind: "week" };
  if (kind === "learn") {
    const c = wc?.concepts.find((x) => x.id === id);
    return { week: weekLabel, label: `Explainer · ${c?.title ?? id}`, href: `/w/${week}/learn#${id}`, kind: "learn" };
  }
  if (kind === "ga") {
    const q = wc?.ga.find((x) => x.id === id);
    return { week: weekLabel, label: `Reflection · ${q?.title ?? id}`, href: `/reflections/${week}/${id}`, kind: "ga" };
  }
  if (kind === "pq") {
    const idx = wc?.pq.findIndex((x) => x.id === id) ?? -1;
    const p = idx >= 0 ? wc!.pq[idx] : undefined;
    return { week: weekLabel, label: `Practice Q${idx + 1} · ${p ? plain(p.topic) : id}`, href: `/w/${week}/practice/${idx + 1}`, kind: "pq" };
  }
  return { week: weekLabel, label: scope, href: `/w/${week}`, kind: "other" };
}
