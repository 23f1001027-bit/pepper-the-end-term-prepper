import { OUTLINE } from "@/content/outline.gen";
import { SHELF } from "@/content/shelf";
import type { NoteMap } from "./progress";
import { describeScope } from "./scopes";

/** All notes in the order of the course: week by week, and in the order things come up within a week. */
export function notesInOrder(notes: NoteMap) {
  const place = (scope: string) => {
    const [week, kind, id] = scope.split("/");
    const o = OUTLINE[week];
    const lists: Record<string, { id: string }[] | undefined> = { learn: o?.concepts, pq: o?.pq, ga: o?.ga };
    const at = (n: number) => (n < 0 ? 999 : n);
    return at(SHELF.findIndex((s) => s.slug === week)) * 1e6 + (kind ? at(["learn", "pq", "ga"].indexOf(kind)) + 1 : 0) * 1e3 + at(lists[kind]?.findIndex((x) => x.id === id) ?? -1);
  };
  return Object.entries(notes)
    .map(([scope, n]) => ({ scope, ...n, d: describeScope(scope) }))
    .sort((a, b) => place(a.scope) - place(b.scope));
}
