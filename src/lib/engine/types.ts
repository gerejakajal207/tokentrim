import type { QualityRequirement, QualityTier, TaskType } from "@/lib/tiers";

/** One line of a workload, e.g. "support chat on Claude Sonnet 5.5". */
export interface WorkloadLine {
  /** Optional label shown in the report, e.g. "Support bot". */
  label?: string;
  /** Current model, as an ID from the price table. */
  modelId: string;
  requestsPerMonth: number;
  /** Average input tokens per request. */
  inputTokens: number;
  /** Average output tokens per request. */
  outputTokens: number;
  task: TaskType;
  requirement: QualityRequirement;
  /** Share of input tokens that is a repeated prefix (system prompt, shared context), 0 to 1. */
  repeatedPrefixShare: number;
  /** Share of requests that can wait up to 24 hours, 0 to 1. */
  deferrableShare: number;
}

/** The levers, in the order the engine applies them. */
export type LeverName =
  | "downgrade"
  | "routing"
  | "caching"
  | "batch"
  | "commitment";

export interface LeverStep {
  lever: LeverName;
  /** Whether the lever changed anything for this line. */
  applied: boolean;
  /** Monthly cost before this lever, after all earlier ones. */
  costBefore: number;
  costAfter: number;
  /** costBefore - costAfter. Never negative: a lever that would cost more is not applied. */
  saving: number;
  /** One short sentence on what the lever did or why it was skipped. */
  note: string;
}

/** A model the line could run on, for the "top 3 options" comparison. */
export interface ModelOption {
  modelId: string;
  name: string;
  tier: QualityTier;
  /** Monthly cost at list price for this line's volume, before caching or batch. */
  monthlyCost: number;
}

/** Part of a line's traffic running on one model (routing splits a line in two). */
export interface Slice {
  modelId: string;
  /** Share of the line's requests, 0 to 1. */
  share: number;
}

export interface LineResult {
  line: WorkloadLine;
  /** What the line costs today: list price, no caching, no batch. */
  currentCost: number;
  /**
   * Whether today's model is good enough for the requirement (tiers.ts).
   * null for an older (legacy) model, which has no quality tier.
   */
  currentMeetsRequirement: boolean | null;
  /** Model the line moves to after the downgrade lever (may be the current model). */
  recommendedModelId: string;
  /** Where the traffic ends up after routing. */
  slices: Slice[];
  /** The five levers in order. Their savings add up to currentCost - committedCost. */
  levers: LeverStep[];
  /** Cost after downgrade, routing, caching and batch. */
  optimisedCost: number;
  /** optimisedCost with Meterline's 20% commitment discount on top. */
  committedCost: number;
  /** The three cheapest models that meet the requirement, cheapest first. */
  options: ModelOption[];
  /** One sentence for the report. */
  reason: string;
}

export interface WorkloadResult {
  lines: LineResult[];
  currentCost: number;
  optimisedCost: number;
  committedCost: number;
  /** currentCost - optimisedCost (without the Meterline discount). */
  monthlySaving: number;
  annualSaving: number;
  /** Total saving per lever across all lines. */
  leverTotals: Record<LeverName, number>;
}
