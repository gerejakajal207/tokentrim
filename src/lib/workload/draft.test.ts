import { describe, expect, it } from "vitest";
import {
  draftsToWorkload,
  emptyLine,
  parseSavedDrafts,
  type DraftLine,
} from "@/lib/workload/draft";

const filled: DraftLine = {
  ...emptyLine(),
  requestsPerMonth: "40,000",
  inputTokens: "2000",
  outputTokens: "300",
  repeatedPrefixPercent: "60",
  deferrablePercent: "25",
};

describe("form drafts", () => {
  it("turns typed text into engine numbers, with percentages as fractions", () => {
    const result = draftsToWorkload([filled]);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lines[0]).toMatchObject({
      requestsPerMonth: 40_000,
      inputTokens: 2_000,
      outputTokens: 300,
      repeatedPrefixShare: 0.6,
      deferrableShare: 0.25,
    });
  });

  it("puts an error on each field that is empty or out of range", () => {
    const result = draftsToWorkload([
      filled,
      { ...filled, inputTokens: "", repeatedPrefixPercent: "150" },
    ]);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0]).toEqual({});
    expect(result.errors[1].inputTokens).toBe("Enter a number");

    const outOfRange = draftsToWorkload([{ ...filled, repeatedPrefixPercent: "150" }]);
    expect(outOfRange.ok).toBe(false);
    if (outOfRange.ok) return;
    expect(outOfRange.errors[0].repeatedPrefixPercent).toMatch(/between 0% and 100%/);
  });

  it("restores saved drafts, and starts fresh if the saved data is broken", () => {
    expect(parseSavedDrafts(JSON.stringify([filled]))).toEqual([filled]);
    expect(parseSavedDrafts(null)).toBeNull();
    expect(parseSavedDrafts("{not json")).toBeNull();
    expect(parseSavedDrafts(JSON.stringify([{ modelId: 42 }]))).toBeNull();
    expect(parseSavedDrafts("[]")).toBeNull();
  });
});
