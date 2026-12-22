/**
 * What a valid workload looks like. Everything that reaches the cost engine
 * goes through this check first: the manual form, saved form state from
 * localStorage, and the LLM's output from the plain-English intake.
 */

import { z } from "zod";
import { MODELS } from "@/lib/pricing";
import type { QualityRequirement, TaskType } from "@/lib/tiers";

const MODEL_IDS = new Set(MODELS.map((m) => m.id));

const TASKS = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const satisfies readonly TaskType[];

const REQUIREMENTS = [
  "frontier",
  "good-enough",
  "cheapest",
] as const satisfies readonly QualityRequirement[];

/** Upper limits that catch typos (an extra zero or three) without blocking real workloads. */
export const LIMITS = {
  maxLines: 10,
  maxRequestsPerMonth: 10_000_000_000,
  maxTokensPerRequest: 2_000_000,
  maxLabelLength: 60,
} as const;

const share = z
  .number()
  .min(0, "must be between 0% and 100%")
  .max(1, "must be between 0% and 100%");

const tokens = z
  .number()
  .int("must be a whole number")
  .min(0, "can't be negative")
  .max(LIMITS.maxTokensPerRequest, "looks too large: check for an extra zero");

export const WorkloadLineSchema = z.object({
  label: z.string().trim().max(LIMITS.maxLabelLength).optional(),
  modelId: z.string().refine((id) => MODEL_IDS.has(id), "unknown model"),
  requestsPerMonth: z
    .number()
    .int("must be a whole number")
    .min(1, "must be at least 1")
    .max(LIMITS.maxRequestsPerMonth, "looks too large: check for an extra zero"),
  inputTokens: tokens,
  outputTokens: tokens,
  task: z.enum(TASKS),
  requirement: z.enum(REQUIREMENTS),
  repeatedPrefixShare: share,
  deferrableShare: share,
});

export const WorkloadSchema = z.object({
  lines: z
    .array(WorkloadLineSchema)
    .min(1, "add at least one line")
    .max(LIMITS.maxLines, `at most ${LIMITS.maxLines} lines`),
});

export type Workload = z.infer<typeof WorkloadSchema>;
