"use client";
import type { ReactNode } from "react";
import { usePepper } from "./PepperProvider";

/** Shows its children only when someone is definitely not signed in. */
export function GuestOnly({ children }: { children: ReactNode }) {
  return usePepper().guest ? <>{children}</> : null;
}
