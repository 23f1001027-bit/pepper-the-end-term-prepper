import { ANSWERS } from "@/content/answers.gen";
import type { PaperValue, WrittenValue } from "@/components/endterm/attempt";
import type { PaperState } from "@/components/practice/paper";
import { lettersIn } from "./feedback";
import { K, type ProgressMap } from "./progress";
import { credit, tidy } from "./scoring";

/**
 * Papers handed in before partial marks existed: adds the marks their half-right answers have since earned.
 * Scores only ever go up. Earlier attempts whose answers weren't kept stay as they were.
 */
export function rescore(progress: ProgressMap): { key: string; value: unknown; gain: number }[] {
  const out: { key: string; value: unknown; gain: number }[] = [];
  /** Only what's new: full marks were already counted. */
  const extra = (marks: number, right: string, picked: unknown, fixed = false) => {
    const got = Array.isArray(picked) ? credit(marks, right.split(""), picked as string[], fixed) : 0;
    return got < marks ? got : 0;
  };
  const written = (slug: string) => Object.entries(ANSWERS.written[slug] ?? {}).reduce((s, [id, [marks, right, fixed]]) => s + extra(marks, right, lettersIn((progress[K.wa(id)]?.value as WrittenValue | undefined)?.t ?? ""), !!fixed), 0);

  for (const [key, { value }] of Object.entries(progress)) {
    const [kind, slug] = key.split(":");
    if (kind === "paper") {
      const p = (value ?? {}) as PaperState;
      if (!p.submittedAt || p.partial) continue;
      let gain = 0;
      for (const [id, [marks, right, ga]] of Object.entries(ANSWERS.weekly[slug] ?? {}))
        if (!ga || p.counted?.includes(id)) gain += extra(marks, right, progress[K.pq(slug, id)]?.value?.answer);
      const max = p.autoMax ?? 0, before = p.autoScore ?? 0, autoScore = Math.min(max, tidy(before + gain));
      const best = Math.max(p.best ?? 0, max ? autoScore / max : 0);
      out.push({ key, value: { ...p, autoScore, best, partial: true }, gain: autoScore - before });
    } else if (kind === "et" || kind === "wp") {
      const v = (value ?? {}) as PaperValue, cur = v.cur;
      if (!cur?.submittedAt || cur.partial) continue;
      const next: PaperValue = { ...v, cur: { ...cur, partial: true } };
      const part = cur.part ?? "mcq";
      let gain = 0;
      if (part !== "written" && kind === "et") {
        for (const [id, [marks, right]] of Object.entries(ANSWERS.endterm[slug] ?? {})) gain += extra(marks, right, cur.a[id]);
        const mine = v.past?.find((r) => r.at === cur.submittedAt) ?? (v.best?.at === cur.submittedAt ? v.best : undefined);
        if (mine && gain) {
          const now = { ...mine, score: tidy(mine.score + gain) };
          next.past = v.past?.map((r) => (r.at === now.at ? now : r));
          if (!v.best || v.best.at === now.at || now.score > v.best.score) next.best = now;
        }
      }
      if (part !== "mcq") { const w = written(slug); gain += w; next.cur!.w = tidy((cur.w ?? 0) + w); }
      out.push({ key, value: next, gain });
    }
  }
  return out;
}
