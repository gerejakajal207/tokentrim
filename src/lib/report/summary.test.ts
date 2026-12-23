import { describe, expect, it } from "vitest";
import { calculateWorkload, type WorkloadLine } from "@/lib/engine";
import { leverBars, percentSaved, verdictFor } from "./summary";

function line(overrides: Partial<WorkloadLine>): WorkloadLine {
  return {
    modelId: "claude-sonnet-5-5",
    requestsPerMonth: 10_000,
    inputTokens: 1_000,
    outputTokens: 200,
    task: "chat",
    requirement: "good-enough",
    repeatedPrefixShare: 0,
    deferrableShare: 0,
    ...overrides,
  };
}

describe("results page decisions", () => {
  it("shows the Meterline call to action only above $1k a month of savings", () => {
    // Fable 5.2, 864k chats: $34,560 today, so the saving is far above $1k.
    const big = calculateWorkload([
      line({
        modelId: "claude-fable-5-2",
        requestsPerMonth: 864_000,
        inputTokens: 3_000,
        outputTokens: 400,
      }),
    ]);
    expect(big.monthlySaving).toBeGreaterThan(1_000);
    expect(verdictFor(big)).toBe("meterline");

    // Sonnet 5.5, 10k chats: $40 today, so the saving is under $50.
    const small = calculateWorkload([line({})]);
    expect(small.monthlySaving).toBeLessThan(50);
    expect(verdictFor(small)).toBe("already-efficient");
  });

  it("uses the exact thresholds: over $1,000 for Meterline, under $50 for 'already efficient'", () => {
    const at = (monthlySaving: number) =>
      verdictFor({ ...calculateWorkload([line({})]), monthlySaving });
    expect(at(1_000)).toBe("worth-it");
    expect(at(1_000.01)).toBe("meterline");
    expect(at(50)).toBe("worth-it");
    expect(at(49.99)).toBe("already-efficient");
  });

  it("builds one chart bar per lever whose savings match the engine's totals", () => {
    const result = calculateWorkload([
      line({ requestsPerMonth: 864_000, repeatedPrefixShare: 0.6, deferrableShare: 0.4 }),
    ]);
    const bars = leverBars(result);
    expect(bars.map((b) => b.lever)).toEqual([
      "downgrade",
      "routing",
      "caching",
      "batch",
      "commitment",
    ]);
    const withoutCommitment = bars
      .filter((b) => b.lever !== "commitment")
      .reduce((sum, b) => sum + b.saving, 0);
    expect(withoutCommitment).toBeCloseTo(result.monthlySaving, 6);
    expect(percentSaved(200, 50)).toBe("75%");
    expect(percentSaved(0, 0)).toBe("0%");
  });
});
