import { OUTLINE } from "@/content/outline.gen";
import { SHELF } from "@/content/shelf";
import type { NoteMap, ProgressMap } from "./progress";
import { describeScope } from "./scopes";

/**
 * Where someone was reading. It stays in this browser and is never sent anywhere, so it costs no database time.
 * id = the explainer section on screen, y = how far into it (0 to 1). Without an id, y is pixels from the top.
 */
export type Place = { path: string; id?: string; y: number; at: number };

/** One spot per account on a shared computer. It outlives signing out, so the key doesn't spell out whose it is. */
export function placeKey(email?: string) {
  if (!email) return "pepper-place:guest";
  let h = 5381;
  for (const ch of email.toLowerCase()) h = (Math.imul(h, 33) ^ ch.charCodeAt(0)) >>> 0;
  return `pepper-place:${h.toString(36)}`;
}

/** The Prompt Kitchen used to live at /written. */
export const movedPlace = (p: Place): Place => ({ ...p, path: p.path.replace(/^\/written(?=\/|$)/, "/prompt-kitchen") });

/** What to call a page someone can be sent back to. Null for the rest: home, lists, settings. */
export function describePlace({ path, id }: Pick<Place, "path" | "id">): { title: string; where: string } | null {
  const [a, b, c, d] = path.split("/").slice(1);
  if (a === "end-term" && /^[\w-]+$/.test(b ?? "")) return { title: `End-term paper ${b.replace(/\D/g, "") || b}`, where: "End-term practice" };
  if (a === "prompt-kitchen" && b === "lessons") return { title: "The lessons", where: "Prompt Kitchen" };
  if (a === "prompt-kitchen" && /^mini-\d$/.test(b ?? "")) return { title: `Mini paper ${b.slice(5)}`, where: "Prompt Kitchen" };
  const item = SHELF.find((s) => s.slug === b);
  if (!item || !OUTLINE[b]) return null;
  const week = describeScope(b).week;
  if (a === "reflections") {
    if (!c) return { title: "Reflections", where: week };
    const q = OUTLINE[b].ga.find((x) => x.id === c);
    return q ? { title: q.title, where: `${week} · Reflection` } : null;
  }
  if (a !== "w") return null;
  if (!c) return { title: item.title, where: item.kind === "ga" ? `Week ${item.spineNumber}` : "Project" };
  if (c === "learn") {
    const s = OUTLINE[b].concepts.find((x) => x.id === id);
    return { title: s?.title ?? "The explainer", where: `${week} · Explainer` };
  }
  if (c !== "practice") return null;
  return { title: d === "answers" ? "Practice paper answers" : d ? `Practice question ${d}` : "The practice paper", where: week };
}

/** A new device has no saved spot, but the account's latest answer or note shows roughly where it was. */
export function latestActivity(progress: ProgressMap, notes: NoteMap, before: number): Place | null {
  const spots: { at: number; href: string }[] = [];
  const add = (updatedAt: string, href: string | undefined) => {
    const at = Date.parse(updatedAt);
    if (href && at <= before) spots.push({ at, href });
  };
  for (const [scope, n] of Object.entries(notes)) add(n.updatedAt, describeScope(scope).href);
  for (const [key, p] of Object.entries(progress)) {
    const [kind, a, b] = key.split(":");
    if (kind === "learn") add(p.updatedAt, `/w/${a}/learn#${b}`);
    else if (kind === "quiz") add(p.updatedAt, `/w/${a}/learn#${OUTLINE[a]?.concepts.find((c) => c.quiz.includes(b))?.id ?? ""}`);
    else if (kind === "pq") { const i = OUTLINE[a]?.pq.findIndex((q) => q.id === b) ?? -1; if (i >= 0) add(p.updatedAt, `/w/${a}/practice/${i + 1}`); }
    else if (kind === "ga") add(p.updatedAt, `/reflections/${a}/${b}`);
    else if (kind === "et") add(p.updatedAt, `/end-term/${a}`);
    else if (kind === "wp") add(p.updatedAt, `/prompt-kitchen/${a}`);
    else if (kind === "wl") add(p.updatedAt, "/prompt-kitchen/lessons");
  }
  const top = spots.sort((x, y) => y.at - x.at)[0];
  if (!top) return null;
  const [path, id] = top.href.split("#");
  const place: Place = { path, y: 0, at: top.at, ...(path.endsWith("/learn") && id ? { id } : {}) };
  return describePlace(place) ? place : null;
}
