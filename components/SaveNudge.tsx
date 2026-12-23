"use client";
import Link from "@/components/Link";
import { usePathname } from "next/navigation";
import { usePepper } from "./PepperProvider";

const WHAT = {
  progress: "your progress",
  answers: "your answers and score",
  reflections: "your reflections and notes",
  all: "your progress, answers, notes and scores",
};

/** Guests only: a plain warning that nothing is being kept. Disappears once signed in, returns after signing out. */
export function SaveNudge({ what = "all", compact = false }: { what?: keyof typeof WHAT; compact?: boolean }) {
  const { guest } = usePepper();
  const path = usePathname();
  if (!guest) return null;
  return (
    <div className={`savenudge ${compact ? "compact" : ""}`} role="note">
      <span aria-hidden>💾</span>
      <p>
        <strong>Nothing here is being saved.</strong> You’re not signed in, so {WHAT[what]} will be gone when you refresh or leave.{" "}
        <Link href={`/signin?next=${encodeURIComponent(path || "/shelf")}`}>Sign in to save it</Link>
      </p>
    </div>
  );
}
