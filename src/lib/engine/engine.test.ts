import { describe, expect, it } from "vitest";
import {
  calculateLine,
  calculateWorkload,
  cacheHitRate,
  type WorkloadLine,
} from "@/lib/engine";
import { getModel } from "@/lib/pricing";
import { tierOf } from "@/lib/tiers";

// Expected numbers are worked out by hand from the prices in pricing.ts, so a
// change to the engine's maths shows up as a failing test.

/** 864,000 requests a month = 100 per 5-minute cache window, so 99% cache hits. */
const BUSY = 864_000;

function line(overrides: Partial<WorkloadLine>): WorkloadLine {
  return {
    modelId: "claude-sonnet-5-5",
    requestsPerMonth: 10_000,
    inputTokens: 1_000,
    outputTokens: 200,
    task: "chat",
    requirement: "frontier",
    repeatedPrefixShare: 0,
    deferrableShare: 0,
    ...overrides,
  };
}

const lever = (r: ReturnType<typeof calculateLine>, name: string) =>
  r.levers.find((l) => l.lever === name)!;

describe("cost engine", () => {
  it("prices today's cost at list price from the price table", () => {
    // Sonnet 5.5: $2 in / $10 out per 1M. (1,000 x 2 + 200 x 10) / 1M = $0.004 a request.
    const r = calculateLine(line({}));
    expect(r.currentCost).toBeCloseTo(40, 6);
  });

  it("does not double-count: lever savings add up exactly to the total saving", () => {
    const r = calculateLine(
      line({
        modelId: "claude-fable-5-2",
        requestsPerMonth: BUSY,
        inputTokens: 3_000,
        outputTokens: 400,
        repeatedPrefixShare: 0.6,
        deferrableShare: 0.4,
      }),
    );
    // This line uses all five levers.
    expect(r.levers.map((l) => l.applied)).toEqual([true, true, true, true, true]);
    // Each lever starts from the cost the previous one left behind...
    for (let i = 1; i < r.levers.length; i++) {
      expect(r.levers[i].costBefore).toBe(r.levers[i - 1].costAfter);
    }
    // ...so the savings telescope to exactly current minus final.
    const total = r.levers.reduce((sum, l) => sum + l.saving, 0);
    expect(total).toBeCloseTo(r.currentCost - r.committedCost, 9);
    expect(r.levers[0].costBefore).toBe(r.currentCost);
    expect(r.levers[3].costAfter).toBe(r.optimisedCost);
  });

  it("prices caching on the recommended model, not the one being replaced", () => {
    // Fable 5.2 on chat, "good enough": the cheapest tier 1-2 model is GPT-6 Luna.
    const r = calculateLine(
      line({
        modelId: "claude-fable-5-2",
        requirement: "good-enough",
        requestsPerMonth: BUSY,
        inputTokens: 2_000,
        outputTokens: 100,
        repeatedPrefixShare: 0.5,
      }),
    );
    expect(r.recommendedModelId).toBe("gpt-6-luna");
    const caching = lever(r, "caching");
    // Luna list: (2,000 x 0.1 + 100 x 0.5) / 1M x 864,000 = $216.
    expect(caching.costBefore).toBeCloseTo(216, 6);
    // Luna cached: (1,000 x 0.1 + 1,000 x (0.99 x 0.01 + 0.01 x 0.125) + 100 x 0.5) / 1M
    // = $0.00016115 a request -> $139.2336.
    expect(caching.costAfter).toBeCloseTo(139.2336, 6);
  });

  it("keeps 'must stay frontier' lines on a tier 1 model", () => {
    const r = calculateLine(line({ modelId: "claude-fable-5-2", task: "code" }));
    expect(tierOf(r.recommendedModelId, "code")).toBe(1);
    // The main share of traffic (all but the routed easy requests) is on that model.
    expect(r.slices[0]).toEqual({ modelId: r.recommendedModelId, share: 0.7 });
    for (const option of r.options) expect(option.tier).toBe(1);
  });

  it("does not stack the batch discount on the cache discount on Groq", () => {
    // GPT-OSS 20B is Groq's smallest model, so no downgrade or routing applies.
    const r = calculateLine(
      line({
        modelId: "openai/gpt-oss-20b",
        requestsPerMonth: BUSY,
        inputTokens: 1_000,
        outputTokens: 100,
        repeatedPrefixShare: 0.5,
        deferrableShare: 1,
      }),
    );
    expect(r.recommendedModelId).toBe("openai/gpt-oss-20b");
    expect(lever(r, "routing").applied).toBe(false);
    // Cached: (500 x 0.17 + 500 x (0.99 x 0.085 + 0.01 x 0.17) + 100 x 0.36) / 1M
    // = $0.000163925 a request -> $141.6312.
    expect(lever(r, "batch").costBefore).toBeCloseTo(141.6312, 6);
    // Batch on Groq: list ($0.000206) x 50% = $0.000103 a request -> $88.992.
    // Stacking batch on the cache price would wrongly give $70.8156.
    expect(lever(r, "batch").costAfter).toBeCloseTo(88.992, 6);
  });

  it("skips caching when traffic is too low for the cache to stay warm", () => {
    // 1,000 requests a month is far below one per 5 minutes, so every read is a
    // write, and Luna's write price ($0.125) is above its input price ($0.10).
    expect(cacheHitRate(1_000)).toBe(0);
    const r = calculateLine(
      line({ modelId: "gpt-6-luna", requestsPerMonth: 1_000, repeatedPrefixShare: 0.5 }),
    );
    expect(lever(r, "caching").applied).toBe(false);
    expect(lever(r, "caching").saving).toBe(0);
  });

  it("says so honestly when a line is already efficient", () => {
    const r = calculateLine(line({ modelId: "gpt-6-luna" }));
    expect(r.optimisedCost).toBeCloseTo(r.currentCost, 9);
    expect(r.reason).toMatch(/already efficient/);
  });

  it("adds lines up and turns the monthly saving into an annual one", () => {
    const a = line({ modelId: "claude-fable-5-2", requirement: "good-enough" });
    const b = line({ modelId: "gpt-6.2-sol", task: "classification", requirement: "cheapest" });
    const w = calculateWorkload([a, b]);
    const [ra, rb] = [calculateLine(a), calculateLine(b)];
    expect(w.currentCost).toBeCloseTo(ra.currentCost + rb.currentCost, 9);
    expect(w.optimisedCost).toBeCloseTo(ra.optimisedCost + rb.optimisedCost, 9);
    expect(w.annualSaving).toBeCloseTo(w.monthlySaving * 12, 9);
    const leverSum = Object.values(w.leverTotals).reduce((s, x) => s + x, 0);
    expect(leverSum).toBeCloseTo(w.currentCost - w.committedCost, 9);
  });

  it("prices an older model as today's cost but never recommends one", () => {
    // GPT-4o: $2.50 in / $10 out. (1,000 x 2.5 + 200 x 10) / 1M = $0.0045 x 10,000 = $45.
    const r = calculateLine(line({ modelId: "gpt-4o" }));
    expect(r.currentCost).toBeCloseTo(45, 6);
    expect(r.currentMeetsRequirement).toBeNull();
    expect(getModel(r.recommendedModelId).legacy).toBeUndefined();
    for (const o of r.options) expect(getModel(o.modelId).legacy, o.modelId).toBeUndefined();
    for (const s of r.slices) expect(getModel(s.modelId).legacy, s.modelId).toBeUndefined();

    // GPT-4o mini ($0.15 / $0.60) is cheaper than every tier 1 chat model, so it stays,
    // and the note says we can't vouch for its quality.
    const cheap = calculateLine(line({ modelId: "gpt-4o-mini" }));
    expect(cheap.recommendedModelId).toBe("gpt-4o-mini");
    expect(lever(cheap, "downgrade").note).toMatch(/older model with no quality tier/);
  });

  it("rejects impossible input instead of returning a wrong number", () => {
    expect(() => calculateLine(line({ repeatedPrefixShare: 1.5 }))).toThrow(/between 0 and 1/);
    expect(() => calculateLine(line({ requestsPerMonth: -5 }))).toThrow(/0 or more/);
    expect(() => calculateLine(line({ modelId: "gpt-3.5-turbo" }))).toThrow(/Unknown model/);
  });
});
