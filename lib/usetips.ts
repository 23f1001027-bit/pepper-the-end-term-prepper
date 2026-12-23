"use client";
import { useMemo } from "react";
import { usePepper, type Votes } from "@/components/PepperProvider";
import type { Tip } from "@/components/TipVotes";
import { readJSON, votesKey } from "./browser";
import { getEvery } from "./saver";
import { getJSON } from "./getjson";

export const fetchTips = (query: string) => getJSON<{ notes: Tip[] }>(`/api/notes/public?${query}${getEvery() ? "&saver=1" : ""}`).then((d) => d.notes);

/** The shared list of tips can be some minutes old. This puts your own latest tips and votes on top of it. */
export function useOwnTips(tips: Tip[] | null, inHere: (scope: string) => boolean): Tip[] | null {
  const { user, notes } = usePepper();
  return useMemo(() => {
    if (!tips || !user) return tips;
    const votes = readJSON<Record<string, Votes & { at: number }>>(localStorage, votesKey(user.email)) ?? {};
    const seen = new Set<string>();
    const list = tips.flatMap((t) => {
      if (!t.mine) return votes[t.id] && Date.now() - votes[t.id].at < 65 * 60_000 ? { ...t, ...votes[t.id] } : t;
      const now = notes[t.scope];
      if (!now?.isPublic) return []; // just made private or deleted
      seen.add(t.scope);
      return { ...t, body: now.body };
    });
    const fresh = Object.entries(notes)
      .filter(([scope, n]) => n.isPublic && !seen.has(scope) && inHere(scope))
      .map(([scope, n]) => ({ id: `mine:${scope}`, scope, body: n.body, author: user.name ?? "you", updatedAt: n.updatedAt, mine: true, up: 0, down: 0, my: 0 }));
    return [...fresh, ...list];
  }, [tips, user, notes]); // eslint-disable-line react-hooks/exhaustive-deps
}
