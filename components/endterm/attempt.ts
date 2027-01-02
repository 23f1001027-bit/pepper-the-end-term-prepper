"use client";
import { useCallback, useRef } from "react";
import { usePepper } from "../PepperProvider";
import { K, hasAnswer } from "@/lib/progress";
import { writtenMarks } from "@/lib/feedback";
import { scorePaper, tidy } from "@/lib/scoring";
import { MINUTES, PART_MINUTES } from "@/content/endterm/meta";
import type { ETItem, ETPaper, ETQuestion, ETWritten } from "@/content/endterm/types";

export type Mode = "practice" | "exam";
/** What someone sits: the MCQs and MSQs, the written questions, or both. Attempts from before the written part have none, and mean "mcq". */
export type Part = "mcq" | "written" | "all";
export type Attempt = {
  mode: Mode;
  part?: Part;
  /** Time limit in seconds, if it isn't 90 minutes. */
  limit?: number;
  /** Scored with partial marks. Results from before that are brought up to date (lib/rescore.ts). */
  partial?: boolean;
  /** Marks for the written questions, so far. */
  w?: number;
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
/** `best` and `past` are about the MCQs and MSQs. `wbest` = the best written score of earlier attempts, `wdone` = finished the written part once. */
export type PaperValue = { cur?: Attempt | null; best?: Result; past?: Result[]; timedDone?: boolean; wbest?: number; wdone?: boolean };
export const writtenBest = (v: PaperValue) => (v.wdone ? Math.max(v.wbest ?? 0, v.cur?.w ?? 0) : null);

export const isWritten = (q: ETItem): q is ETWritten => q.type === "text";
export const isChoice = (q: ETItem): q is ETQuestion => q.type !== "text";
export const itemsOfPart = (p: ETPaper, part: Part): ETItem[] => [...(part === "written" ? [] : p.cases.flatMap((c) => c.questions)), ...(part === "mcq" ? [] : p.written)];
export const minutesOf = (part: Part) => (part === "all" ? MINUTES : PART_MINUTES);
export const marksOf = (qs: ETItem[]) => qs.reduce((s, q) => s + q.marks, 0);

/** What an attempt without a saved limit means. Older ones rely on it, so it stays at 90 minutes whatever MINUTES becomes. */
export const LIMIT_S = 90 * 60;
const limitOf = (cur: Attempt) => cur.limit ?? LIMIT_S;
export const secondsLeft = (cur: Attempt, now = Date.now()) => Math.max(0, limitOf(cur) - Math.floor((now - Date.parse(cur.startedAt)) / 1000));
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
export function useAttempt(key: string, qs: ETItem[]) {
  const { progress, setProgress, clearProgress } = usePepper();
  const value = (progress[key]?.value ?? {}) as PaperValue;
  const latest = useRef(value);
  latest.current = value;
  const all = useRef(progress);
  all.current = progress;

  const put = useCallback((next: PaperValue) => { latest.current = next; setProgress(key, next); }, [setProgress, key]);
  const patch = useCallback((fn: (c: Attempt) => Partial<Attempt>) => {
    const c = latest.current.cur;
    if (!c || c.submittedAt) return;
    put({ ...latest.current, cur: { ...c, ...fn(c) } });
  }, [put]);
  /** Marks for the written questions. `fresh` = an answer that was saved just now, so it may not be in `progress` yet. */
  const written = useCallback((fresh: Record<string, WrittenValue> = {}) => tidy(qs.filter(isWritten).reduce((s, q) => {
    const v = fresh[q.id] ?? (all.current[K.wa(q.id)]?.value as WrittenValue | undefined);
    return s + (writtenMarks(q, v?.t ?? "", v?.m) ?? (v?.m ?? []).reduce<number>((x, m) => x + (m ?? 0), 0));
  }, 0)), [qs]);

  const start = useCallback((mode: Mode, items: ETItem[], part: Part, minutes: number) => {
    put({ ...latest.current, cur: { mode, part, ...(minutes * 60 === LIMIT_S ? {} : { limit: minutes * 60 }), startedAt: new Date().toISOString(), at: 0, a: {}, seen: [items[0].id], mark: [], checked: [], t: {}, away: 0 } });
  }, [put]);

  /** Starts a running attempt over, in either mode. Everything in it goes; results of finished attempts are never touched. */
  const restart = useCallback((mode: Mode, minutes: number) => {
    const c = latest.current.cur;
    if (!c || c.submittedAt) return;
    const keys = qs.filter(isWritten).map((q) => K.wa(q.id));
    if (keys.length) clearProgress({ keys });
    start(mode, qs, c.part ?? "mcq", minutes);
  }, [start, clearProgress, qs]);

  const submit = useCallback((extra: Partial<Attempt> = {}, fresh?: Record<string, WrittenValue>) => {
    const v = latest.current;
    if (!v.cur || v.cur.submittedAt) return;
    const cur = { ...v.cur, ...extra };
    const spent = Object.values(cur.t).reduce((x, y) => x + y, 0);
    const used = cur.mode === "exam" ? limitOf(cur) - secondsLeft(cur) : spent;
    const at = new Date().toISOString();
    const next: PaperValue = { ...v, cur: { ...cur, submittedAt: at, used, partial: true } };
    const choice = qs.filter(isChoice);
    if (choice.length) {
      const s = scorePaper(choice, cur.a);
      const res: Result = { mode: cur.mode, at, score: s.autoScore, correctCount: s.correctCount, used };
      next.best = !v.best || res.score > v.best.score ? res : v.best;
      next.past = [...(v.past ?? []), res].slice(-8);
      next.timedDone = v.timedDone || cur.mode === "exam";
    }
    if (choice.length < qs.length) { next.cur!.w = written(fresh); next.wdone = true; }
    put(next);
  }, [put, qs, written]);

  /** Someone changed the marks they gave themselves. */
  const remark = useCallback((fresh: Record<string, WrittenValue>) => {
    const v = latest.current;
    if (v.cur?.submittedAt) put({ ...v, cur: { ...v.cur, w: written(fresh), partial: true } });
  }, [put, written]);

  const reset = useCallback(() => {
    const v = latest.current;
    put({ ...v, cur: null, ...(v.wdone ? { wbest: writtenBest(v) ?? 0 } : {}) });
    const keys = qs.filter(isWritten).map((q) => K.wa(q.id));
    if (keys.length) clearProgress({ keys });
  }, [put, clearProgress, qs]);
  return { value, cur: value.cur ?? null, start, patch, restart, submit, remark, reset };
}
export type WrittenValue = { t: string; m?: (number | null)[] };
