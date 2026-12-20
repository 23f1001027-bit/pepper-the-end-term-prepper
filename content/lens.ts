import type { GALens } from "./types";

/** Compact builder: student point, student example, real-world point, real-world example. */
export const L = (sp: string, se: string, wp: string, we: string): GALens => ({
  student: { point: sp, example: se },
  world: { point: wp, example: we },
});
