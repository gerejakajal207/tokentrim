import { describe, expect, it } from "vitest";
import { CURRENT_MODELS } from "@/lib/pricing";
import {
  TASK_TYPES,
  TIERS,
  TIER_SOURCES,
  eligibleModels,
  meetsRequirement,
  tierOf,
} from "@/lib/tiers";

// These tests catch gaps and typos in the tier table. They cannot check that a
// tier matches the leaderboard; MODEL_TIERS.md records that by hand.

describe("tier table", () => {
  it("gives every current model a tier for every task type, and nothing else", () => {
    const priced = CURRENT_MODELS.map((m) => m.id).sort();
    for (const task of TASK_TYPES) {
      expect(Object.keys(TIERS[task]).sort(), task).toEqual(priced);
    }
  });

  it("has at least one frontier (tier 1) model for every task type", () => {
    for (const task of TASK_TYPES) {
      expect(eligibleModels(task, "frontier").length, task).toBeGreaterThan(0);
    }
  });

  it("records a source URL and a check date for every task type", () => {
    for (const task of TASK_TYPES) {
      expect(TIER_SOURCES[task].url, task).toMatch(/^https:\/\//);
      expect(TIER_SOURCES[task].checkedOn, task).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe("meetsRequirement", () => {
  it("lets each requirement accept its own tier and better, never worse", () => {
    // Claude Sonnet 5.5 is tier 2 for code.
    expect(tierOf("claude-sonnet-5-5", "code")).toBe(2);
    expect(meetsRequirement("claude-sonnet-5-5", "code", "frontier")).toBe(false);
    expect(meetsRequirement("claude-sonnet-5-5", "code", "good-enough")).toBe(true);
    expect(meetsRequirement("claude-sonnet-5-5", "code", "cheapest")).toBe(true);
  });

  it("throws on an unknown model ID instead of guessing a tier", () => {
    expect(() => tierOf("gpt-4o", "chat")).toThrow(/No tier/);
  });
});
