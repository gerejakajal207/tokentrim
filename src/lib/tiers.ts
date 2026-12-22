/**
 * Quality tiers per task type, used by the cost engine to decide which cheaper
 * models still meet the user's quality requirement.
 *
 * Every placement comes from a public Arena leaderboard. MODEL_TIERS.md lists the
 * board for each task type, each model's score, the tier rule and the judgment
 * calls. If you change a tier here, change it there too.
 */

import { CURRENT_MODELS } from "@/lib/pricing";

export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export const TASK_TYPES: readonly TaskType[] = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
];

/** 1 = frontier, 2 = strong, 3 = good enough (or not on the board). */
export type QualityTier = 1 | 2 | 3;

/** What the user told us about how good the answers must be. */
export type QualityRequirement = "frontier" | "good-enough" | "cheapest";

/** The worst tier each requirement accepts. */
const WORST_ALLOWED: Record<QualityRequirement, QualityTier> = {
  frontier: 1,
  "good-enough": 2,
  cheapest: 3,
};

export interface TierSource {
  board: string;
  url: string;
  checkedOn: string;
}

const CHECKED_ON = "2026-12-21";

export const TIER_SOURCES: Record<TaskType, TierSource> = {
  chat: {
    board: "Arena Text, Overall",
    url: "https://arena.ai/leaderboard/chat/text",
    checkedOn: CHECKED_ON,
  },
  classification: {
    board: "Arena Text, Instruction Following",
    url: "https://arena.ai/leaderboard/chat/text/instruction-following",
    checkedOn: CHECKED_ON,
  },
  summarisation: {
    board: "Arena Text, Longer Query",
    url: "https://arena.ai/leaderboard/chat/text/longer-query",
    checkedOn: CHECKED_ON,
  },
  code: {
    board: "Arena Text, Coding",
    url: "https://arena.ai/leaderboard/chat/text/coding",
    checkedOn: CHECKED_ON,
  },
  rag: {
    board: "Arena Text, Longer Query",
    url: "https://arena.ai/leaderboard/chat/text/longer-query",
    checkedOn: CHECKED_ON,
  },
  agentic: {
    board: "Agent Arena Index",
    url: "https://arena.ai/leaderboard/agent",
    checkedOn: CHECKED_ON,
  },
};

// Summarisation and RAG use the same board, so they share one table.
const LONGER_QUERY: Record<string, QualityTier> = {
  "gemini-4-carbon": 1,
  "gpt-6.3-astra": 1,
  "claude-fable-5-2": 1,
  "gemini-helium": 1,
  "claude-sonnet-5-5": 2,
  "deepseek-v4-pro": 2,
  "gpt-6.2-sol": 2,
  "deepseek-flash": 2,
  "gpt-6-luna": 2,
  "mistral-5-flash": 2,
  "gemini-3.1-flash-lite": 3,
  "mistral-large-4": 3,
  "claude-haiku-5-5": 3,
  "mistral-5-nano": 3,
  "openai/gpt-oss-120b": 3,
  "openai/gpt-oss-20b": 3,
};

export const TIERS: Record<TaskType, Readonly<Record<string, QualityTier>>> = {
  chat: {
    "gpt-6.3-astra": 1,
    "gemini-4-carbon": 1,
    "claude-fable-5-2": 1,
    "gemini-helium": 1,
    "claude-sonnet-5-5": 2,
    "gpt-6.2-sol": 2,
    "deepseek-v4-pro": 2,
    "mistral-5-flash": 2,
    "gpt-6-luna": 2,
    "deepseek-flash": 2,
    "gemini-3.1-flash-lite": 2,
    "mistral-5-nano": 3,
    "mistral-large-4": 3,
    "claude-haiku-5-5": 3,
    "openai/gpt-oss-120b": 3,
    "openai/gpt-oss-20b": 3,
  },
  classification: {
    "gemini-4-carbon": 1,
    "gpt-6.3-astra": 1,
    "claude-fable-5-2": 1,
    "gemini-helium": 1,
    "claude-sonnet-5-5": 1,
    "deepseek-v4-pro": 2,
    "gpt-6.2-sol": 2,
    "mistral-5-flash": 2,
    "gpt-6-luna": 2,
    "deepseek-flash": 2,
    "mistral-large-4": 2,
    "claude-haiku-5-5": 2,
    "mistral-5-nano": 2,
    "gemini-3.1-flash-lite": 3,
    "openai/gpt-oss-120b": 3,
    "openai/gpt-oss-20b": 3,
  },
  summarisation: LONGER_QUERY,
  code: {
    "gpt-6.3-astra": 1,
    "gemini-4-carbon": 1,
    "gemini-helium": 1,
    "claude-fable-5-2": 1,
    "gpt-6.2-sol": 2,
    "claude-sonnet-5-5": 2,
    "mistral-5-nano": 2,
    "mistral-5-flash": 2,
    "deepseek-v4-pro": 2,
    "gpt-6-luna": 2,
    "claude-haiku-5-5": 2,
    "mistral-large-4": 2,
    "deepseek-flash": 2,
    "gemini-3.1-flash-lite": 3,
    "openai/gpt-oss-120b": 3,
    "openai/gpt-oss-20b": 3,
  },
  rag: LONGER_QUERY,
  agentic: {
    "claude-fable-5-2": 1,
    "gpt-6.3-astra": 1,
    "gemini-4-carbon": 1,
    "claude-sonnet-5-5": 1,
    "gemini-helium": 1,
    "gpt-6.2-sol": 2,
    "mistral-5-flash": 2,
    "deepseek-flash": 2,
    "claude-haiku-5-5": 2,
    "gpt-6-luna": 3,
    "mistral-5-nano": 3,
    "mistral-large-4": 3,
    "deepseek-v4-pro": 3,
    "gemini-3.1-flash-lite": 3,
    "openai/gpt-oss-120b": 3,
    "openai/gpt-oss-20b": 3,
  },
};

/** The quality tier of a model for a task type. Throws on an unknown model ID. */
export function tierOf(modelId: string, task: TaskType): QualityTier {
  const tier = TIERS[task][modelId];
  if (tier === undefined) {
    throw new Error(`No tier for model "${modelId}" on task "${task}"`);
  }
  return tier;
}

/** Whether a model is good enough for the task at the user's quality requirement. */
export function meetsRequirement(
  modelId: string,
  task: TaskType,
  requirement: QualityRequirement,
): boolean {
  return tierOf(modelId, task) <= WORST_ALLOWED[requirement];
}

/** IDs of every current (non-legacy) model that meets the requirement for the task. */
export function eligibleModels(
  task: TaskType,
  requirement: QualityRequirement,
): string[] {
  return CURRENT_MODELS.filter((m) => meetsRequirement(m.id, task, requirement)).map(
    (m) => m.id,
  );
}
