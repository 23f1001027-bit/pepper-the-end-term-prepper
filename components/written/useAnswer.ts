"use client";
import { useCallback } from "react";
import { usePepper } from "../PepperProvider";
import { K } from "@/lib/progress";
import type { WrittenValue } from "../endterm/attempt";

/** Written answers are saved one by one, so a long paper never becomes one huge save. */
export function useAnswers() {
  const { progress, setProgress } = usePepper();
  const read = useCallback((id: string): WrittenValue => (progress[K.wa(id)]?.value as WrittenValue | undefined) ?? { t: "" }, [progress]);
  const write = useCallback((id: string, v: WrittenValue) => setProgress(K.wa(id), v), [setProgress]);
  return { read, write };
}
