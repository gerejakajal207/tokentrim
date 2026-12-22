import { describe, expect, it } from "vitest";
import type { WorkloadLine } from "@/lib/engine";
import { WorkloadLineSchema, WorkloadSchema } from "@/lib/workload/schema";

const valid: WorkloadLine = {
  modelId: "claude-sonnet-5-5",
  requestsPerMonth: 40_000,
  inputTokens: 2_000,
  outputTokens: 300,
  task: "chat",
  requirement: "good-enough",
  repeatedPrefixShare: 0.6,
  deferrableShare: 0,
};

describe("workload schema", () => {
  it("accepts a valid line, and its output fits the engine's input type", () => {
    const parsed = WorkloadLineSchema.parse(valid);
    // Compile-time check: what the schema returns can go straight into the engine.
    const forEngine: WorkloadLine = parsed;
    expect(forEngine).toEqual(valid);
  });

  it("rejects unknown models, out-of-range shares and impossible counts", () => {
    const bad = [
      { ...valid, modelId: "gpt-9-imaginary" },
      { ...valid, repeatedPrefixShare: 60 }, // percent instead of a fraction
      { ...valid, requestsPerMonth: 0 },
      { ...valid, inputTokens: 1.5 },
      { ...valid, task: "translation" },
    ];
    for (const line of bad) {
      expect(WorkloadLineSchema.safeParse(line).success, JSON.stringify(line)).toBe(false);
    }
  });

  it("needs at least one line", () => {
    expect(WorkloadSchema.safeParse({ lines: [] }).success).toBe(false);
    expect(WorkloadSchema.safeParse({ lines: [valid] }).success).toBe(true);
  });
});
