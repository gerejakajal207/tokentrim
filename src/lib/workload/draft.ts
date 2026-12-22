/**
 * The form's own state ("drafts") and how it turns into a checked workload.
 *
 * A draft keeps what the user typed as text, so half-typed numbers like "" or
 * "4000." don't get lost or turned into 0. Shares are typed as percentages
 * (0–100) because that is how people think about them; the engine wants 0–1.
 * Only `draftsToWorkload` turns drafts into numbers, and everything it returns
 * has passed the workload schema.
 */

import type { WorkloadLine } from "@/lib/engine";
import type { QualityRequirement, TaskType } from "@/lib/tiers";
import { WorkloadLineSchema } from "./schema";

export interface DraftLine {
  label: string;
  modelId: string;
  requestsPerMonth: string;
  inputTokens: string;
  outputTokens: string;
  task: TaskType;
  requirement: QualityRequirement;
  /** Percent, 0–100. */
  repeatedPrefixPercent: string;
  /** Percent, 0–100. */
  deferrablePercent: string;
}

export type DraftField = keyof DraftLine;

/** Error message per field, for one line. */
export type LineErrors = Partial<Record<DraftField, string>>;

export type DraftResult =
  | { ok: true; lines: WorkloadLine[] }
  | { ok: false; errors: LineErrors[] };

export const MAX_LINES = 10;

export function emptyLine(): DraftLine {
  return {
    label: "",
    modelId: "claude-sonnet-5-5",
    requestsPerMonth: "",
    inputTokens: "",
    outputTokens: "",
    task: "chat",
    requirement: "good-enough",
    repeatedPrefixPercent: "0",
    deferrablePercent: "0",
  };
}

const NUMBER_FIELDS = [
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "repeatedPrefixPercent",
  "deferrablePercent",
] as const satisfies readonly DraftField[];

/** Schema field name -> the form field that shows its error. */
const FIELD_FOR: Record<string, DraftField> = {
  label: "label",
  modelId: "modelId",
  requestsPerMonth: "requestsPerMonth",
  inputTokens: "inputTokens",
  outputTokens: "outputTokens",
  task: "task",
  requirement: "requirement",
  repeatedPrefixShare: "repeatedPrefixPercent",
  deferrableShare: "deferrablePercent",
};

/** "4,000" and " 4000 " both mean 4000. Empty or not a number gives NaN. */
function toNumber(text: string): number {
  const cleaned = text.replace(/[,\s_]/g, "");
  return cleaned === "" ? NaN : Number(cleaned);
}

function draftToLine(draft: DraftLine): { line?: WorkloadLine; errors: LineErrors } {
  const errors: LineErrors = {};
  for (const field of NUMBER_FIELDS) {
    if (Number.isNaN(toNumber(draft[field]))) errors[field] = "Enter a number";
  }
  if (Object.keys(errors).length > 0) return { errors };

  const parsed = WorkloadLineSchema.safeParse({
    label: draft.label.trim() || undefined,
    modelId: draft.modelId,
    requestsPerMonth: toNumber(draft.requestsPerMonth),
    inputTokens: toNumber(draft.inputTokens),
    outputTokens: toNumber(draft.outputTokens),
    task: draft.task,
    requirement: draft.requirement,
    repeatedPrefixShare: toNumber(draft.repeatedPrefixPercent) / 100,
    deferrableShare: toNumber(draft.deferrablePercent) / 100,
  });
  if (parsed.success) return { line: parsed.data, errors };

  for (const issue of parsed.error.issues) {
    const field = FIELD_FOR[String(issue.path[0])];
    if (field && !errors[field]) errors[field] = issue.message;
  }
  return { errors };
}

/** Checks every line. Returns the workload only if all lines are valid. */
export function draftsToWorkload(drafts: DraftLine[]): DraftResult {
  const results = drafts.map(draftToLine);
  if (results.every((r) => r.line)) {
    return { ok: true, lines: results.map((r) => r.line!) };
  }
  return { ok: false, errors: results.map((r) => r.errors) };
}

// ---- Saving the form in the browser ----

export const STORAGE_KEY = "tokentrim:workload:v1";

const DRAFT_KEYS = Object.keys(emptyLine()) as DraftField[];

function isDraftLine(value: unknown): value is DraftLine {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return DRAFT_KEYS.every((key) => typeof record[key] === "string");
}

/**
 * Reads saved drafts from a JSON string. Anything broken or from an older
 * format gives null, so the form starts fresh instead of crashing.
 */
export function parseSavedDrafts(json: string | null): DraftLine[] | null {
  if (!json) return null;
  try {
    const value: unknown = JSON.parse(json);
    if (
      Array.isArray(value) &&
      value.length > 0 &&
      value.length <= MAX_LINES &&
      value.every(isDraftLine)
    ) {
      return value;
    }
  } catch {
    // Not JSON: fall through.
  }
  return null;
}
