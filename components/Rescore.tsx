"use client";
import { useEffect, useRef } from "react";
import { archived } from "@/lib/dates";
import { usePepper } from "./PepperProvider";

/** Brings scores from before partial marks up to date, once per paper. Costs nothing if there are none. */
export function Rescore() {
  const { signedIn, loaded, progress, setProgress, toast } = usePepper();
  const busy = useRef(false);
  const latest = useRef(progress);
  latest.current = progress;
  const due = signedIn && loaded && !archived && Object.entries(progress).some(([k, { value: v }]) =>
    k.startsWith("paper:") ? v?.submittedAt && !v.partial : /^(et|wp):/.test(k) && v?.cur?.submittedAt && !v.cur.partial);
  useEffect(() => {
    if (!due || busy.current) return;
    busy.current = true;
    import("@/lib/rescore").then(({ rescore }) => {
      const all = rescore(latest.current);
      all.forEach((x) => setProgress(x.key, x.value));
      if (all.some((x) => x.gain > 0)) toast("Partly right answers now earn marks, so some of your scores went up.", "📈");
    }).catch(() => {}).finally(() => { busy.current = false; }); // offline: next visit
  }, [due, setProgress, toast]);
  return null;
}
