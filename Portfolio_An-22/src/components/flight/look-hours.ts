// No imports, so scripts/check-look-hours.mjs can load this file directly.

export type LookName = "a" | "b" | "c" | "d";

/** Local hour at which each look starts (docs/LIGHTING.md, "Theo giờ trong ngày"). */
const STARTS = [
  [0, "a"],
  [5, "c"],
  [7, "d"],
  [17, "b"],
  [19, "a"],
] as const;

export function lookForHour(hour: number): LookName {
  return STARTS.findLast(([from]) => hour >= from)?.[1] ?? "a";
}
