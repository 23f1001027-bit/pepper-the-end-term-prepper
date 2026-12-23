"use client";
import { useMemo } from "react";
import { usePepper } from "@/components/PepperProvider";
import type { Tip } from "@/components/TipVotes";
import { ownVotes, type OwnVote } from "./browser";
import { getJSON } from "./getjson";

export const fetchTips = (query: string) => getJSON<{ notes: Tip[] }>(`/api/notes/public?${query}`).then((d) => d.notes);

const withVote = (t: Tip, v?: OwnVote): Tip =>
  !v || !(v.waiting || Date.now() - v.at < 3 * 3_600_000) ? t
  : { ...t, my: v.my, up: t.up - +(t.my === 1) + +(v.my === 1), down: t.down - +(t.my === -1) + +(v.my === -1) };

/** The shared list of tips can be some minutes old. This puts your own latest tips and votes on top of it. */
export function useOwnTips(tips: Tip[] | null, inHere: (scope: string) => boolean): Tip[] | null {
  const { user, notes } = usePepper();
  return useMemo(() => {
    if (!tips || !user) return tips;
    const votes = ownVotes(user.email);
    const seen = new Set<string>();
    const list = tips.flatMap((t) => {
      if (!t.mine) return withVote(t, votes[t.id]);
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
