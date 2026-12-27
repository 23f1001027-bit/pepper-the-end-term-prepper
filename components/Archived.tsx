"use client";
import type { ReactNode } from "react";
import { archived } from "@/lib/dates";
import { usePepper } from "./PepperProvider";

/** Sits above everything once Pepper is archived. Shown by a class set before the first paint, so nothing jumps. */
export const ArchiveBanner = () => (
  <div className="archive-bar" role="note">
    <strong>This site is now archived.</strong> <span>Have a look around: the student, notes and tips are made-up samples, and nothing you do is saved.</span>
  </div>
);

/** One wording while Pepper is running, another once it's archived. */
export function IfArchived({ children, before = null }: { children?: ReactNode; before?: ReactNode }) {
  return <>{usePepper().loaded && archived ? children : before}</>;
}
