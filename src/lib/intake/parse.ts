/**
 * Checks the LLM's reply. Nothing from the model reaches the form until it has
 * passed this check: valid JSON, the exact shape we asked for, and values the
 * workload schema accepts. Anything else is a failure and the user gets the
 * manual form instead.
 */

import { z } from "zod";
import { draftsToWorkload, type DraftLine } from "@/lib/workload/draft";
import { WorkloadLineSchema } from "@/lib/workload/schema";
import { INFERABLE_FIELDS } from "./prompt";

const IntakeLineSchema = z.object({
  label: z.string().max(200),
  modelId: WorkloadLineSchema.shape.modelId,
  requestsPerMonth: WorkloadLineSchema.shape.requestsPerMonth,
  inputTokens: WorkloadLineSchema.shape.inputTokens,
  outputTokens: WorkloadLineSchema.shape.outputTokens,
  task: WorkloadLineSchema.shape.task,
  requirement: WorkloadLineSchema.shape.requirement,
  repeatedPrefixPercent: z.number().min(0).max(100),
  deferrablePercent: z.number().min(0).max(100),
  inferred: z.array(z.enum(INFERABLE_FIELDS)),
});

export const IntakeOutputSchema = z.object({
  isWorkload: z.boolean(),
  lines: z.array(IntakeLineSchema).max(10),
});

export type InferredField = (typeof INFERABLE_FIELDS)[number];

export interface IntakeLine {
  draft: DraftLine;
  inferred: InferredField[];
}

export type ParseResult =
  { ok: true; lines: IntakeLine[] } | { ok: false; reason: "not-json" | "invalid" | "empty" };

/** Turns the model's raw text into form lines, or says why it can't. */
export function parseIntakeOutput(raw: string): ParseResult {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { ok: false, reason: "not-json" };
  }

  const parsed = IntakeOutputSchema.safeParse(json);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  if (!parsed.data.isWorkload || parsed.data.lines.length === 0) {
    return { ok: false, reason: "empty" };
  }

  const lines: IntakeLine[] = parsed.data.lines.map((l) => ({
    draft: {
      label: l.label.trim().slice(0, 60),
      modelId: l.modelId,
      requestsPerMonth: String(l.requestsPerMonth),
      inputTokens: String(l.inputTokens),
      outputTokens: String(l.outputTokens),
      task: l.task,
      requirement: l.requirement,
      repeatedPrefixPercent: String(Math.round(l.repeatedPrefixPercent)),
      deferrablePercent: String(Math.round(l.deferrablePercent)),
    },
    inferred: [...new Set(l.inferred)],
  }));

  // Final gate: the same check the manual form uses before calculating.
  if (!draftsToWorkload(lines.map((l) => l.draft)).ok) {
    return { ok: false, reason: "invalid" };
  }
  return { ok: true, lines };
}
