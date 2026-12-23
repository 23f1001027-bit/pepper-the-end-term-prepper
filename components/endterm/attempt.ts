"use client";
import { useCallback, useRef } from "react";
import { usePepper } from "../PepperProvider";
import { K, hasAnswer } from "@/lib/progress";
import { scorePaper } from "@/lib/scoring";
import { MINUTES } from "@/content/endterm/meta";
import type { ETQuestion } from "@/content/endterm/types";

export type Mode = "practice" | "exam";
export type Attempt = {
  mode: Mode;
  startedAt: string;
  /** Question being looked at, from 0. */
  at: number;
  a: Record<string, string | string[]>;
  seen: string[];
  mark: string[];
  /** Practice mode: questions whose answer has been revealed (and is therefore locked). */
  checked: string[];
  /** Seconds spent on each question. */
  t: Record<string, number>;
  /** Exam mode: times the tab was left. */
  away: number;
  submittedAt?: string;
  timeUp?: boolean;
  used?: number;
};
export type Result = { mode: Mode; at: string; score: number; correctCount: number; used: number };
export type PaperValue = { cur?: Attempt | null; best?: Result; past?: Result[]; timedDone?: boolean };

export const LIMIT_S = MINUTES * 60;
export const secondsLeft = (cur: Attempt, now = Date.now()) => Math.max(0, LIMIT_S - Math.floor((now - Date.parse(cur.startedAt)) / 1000));
export const mmss = (s: number) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = Math.floor(s % 60);
  return `${h ? `${h}:${String(m).padStart(2, "0")}` : m}:${String(x).padStart(2, "0")}`;
};

export type CellState = "unseen" | "blank" | "answered" | "marked" | "both";
export const CELL_LABEL: Record<CellState, string> = {
  unseen: "Not visited", blank: "Not answered", answered: "Answered", marked: "Marked for review", both: "Answered & marked (counts)",
};
export function cellState(cur: Attempt, id: string): CellState {
  const ans = hasAnswer(cur.a[id]), mark = cur.mark.includes(id);
  if (mark) return ans ? "both" : "marked";
  if (ans) return "answered";
  return cur.seen.includes(id) ? "blank" : "unseen";
}

/** One attempt per paper, kept like all other progress: on the account if signed in, in memory if not. */
export function useAttempt(slug: string, qs: ETQuestion[]) {
  const { progress, setProgress } = usePepper();
  const value = (progress[K.et(slug)]?.value ?? {}) as PaperValue;
  const latest = useRef(value);
  latest.current = value;

  const put = useCallback((next: PaperValue) => { latest.current = next; setProgress(K.et(slug), next); }, [setProgress, slug]);
  const patch = useCallback((fn: (c: Attempt) => Partial<Attempt>) => {
    const c = latest.current.cur;
    if (!c || c.submittedAt) return;
    put({ ...latest.current, cur: { ...c, ...fn(c) } });
  }, [put]);

  const start = useCallback((mode: Mode) => {
    put({ ...latest.current, cur: { mode, startedAt: new Date().toISOString(), at: 0, a: {}, seen: [qs[0].id], mark: [], checked: [], t: {}, away: 0 } });
  }, [put, qs]);

  const submit = useCallback((extra: Partial<Attempt> = {}) => {
    const v = latest.current;
    if (!v.cur || v.cur.submittedAt) return;
    const cur = { ...v.cur, ...extra };
    const s = scorePaper(qs, cur.a);
    const spent = Object.values(cur.t).reduce((x, y) => x + y, 0);
    const used = cur.mode === "exam" ? LIMIT_S - secondsLeft(cur) : spent;
    const res: Result = { mode: cur.mode, at: new Date().toISOString(), score: s.autoScore, correctCount: s.correctCount, used };
    put({
      cur: { ...cur, submittedAt: res.at, used },
      best: !v.best || res.score > v.best.score ? res : v.best,
      past: [...(v.past ?? []), res].slice(-8),
      timedDone: v.timedDone || cur.mode === "exam",
    });
  }, [put, qs]);

  const reset = useCallback(() => put({ ...latest.current, cur: null }), [put]);
  return { value, cur: value.cur ?? null, start, patch, submit, reset };
}
