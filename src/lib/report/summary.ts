/**
 * Decisions the results page makes from the engine's numbers. Kept as pure
 * functions so the thresholds the brief sets ($1k and $50) are tested.
 */

import type { LeverName, WorkloadResult } from "@/lib/engine";

/** Above this monthly saving we show the Meterline call to action. */
export const METERLINE_CTA_THRESHOLD = 1_000;
/** Below this monthly saving we say honestly that switching isn't worth it. */
export const HONEST_THRESHOLD = 50;

export type Verdict = "meterline" | "worth-it" | "already-efficient";

/** Which message the results page leads with, from the monthly saving. */
export function verdictFor(result: WorkloadResult): Verdict {
  if (result.monthlySaving > METERLINE_CTA_THRESHOLD) return "meterline";
  if (result.monthlySaving < HONEST_THRESHOLD) return "already-efficient";
  return "worth-it";
}

/** Plain-English names for the levers, in the order the engine applies them. */
export const LEVER_LABELS: Record<LeverName, string> = {
  downgrade: "Switch to a cheaper model",
  routing: "Send easy requests to a small model",
  caching: "Cache the repeated prompt",
  batch: "Batch requests that can wait",
  commitment: "Meterline commitment (20%)",
};

export interface LeverBar {
  lever: LeverName;
  label: string;
  saving: number;
  /** Share of today's cost this lever saves, 0 to 1. */
  shareOfToday: number;
}

/** One bar per lever for the chart, in engine order, with its share of today's bill. */
export function leverBars(result: WorkloadResult): LeverBar[] {
  return (Object.keys(LEVER_LABELS) as LeverName[]).map((lever) => ({
    lever,
    label: LEVER_LABELS[lever],
    saving: result.leverTotals[lever],
    shareOfToday: result.currentCost > 0 ? result.leverTotals[lever] / result.currentCost : 0,
  }));
}

/** Percentage saved, rounded, e.g. 0.8734 -> "87%". */
export function percentSaved(today: number, after: number): string {
  if (today <= 0) return "0%";
  return `${Math.round(((today - after) / today) * 100)}%`;
}
