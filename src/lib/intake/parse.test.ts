import { describe, expect, it } from "vitest";
import { parseIntakeOutput } from "./parse";

/** A reply shaped like the one Gemini gave for "support bot + nightly tagging". */
const goodLine = {
  label: "Support bot",
  modelId: "claude-sonnet-5-5",
  requestsPerMonth: 40000,
  inputTokens: 1500,
  outputTokens: 300,
  task: "chat",
  requirement: "good-enough",
  repeatedPrefixPercent: 50,
  deferrablePercent: 0,
  inferred: ["inputTokens", "outputTokens", "repeatedPrefixPercent"],
};

const reply = (lines: unknown[]) => JSON.stringify({ isWorkload: lines.length > 0, lines });

describe("parseIntakeOutput", () => {
  it("turns a valid reply into form lines and keeps the guessed fields", () => {
    const result = parseIntakeOutput(
      reply([goodLine, { ...goodLine, label: "Tagging", deferrablePercent: 100, inferred: [] }]),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lines).toHaveLength(2);
    expect(result.lines[0].draft).toMatchObject({
      modelId: "claude-sonnet-5-5",
      requestsPerMonth: "40000",
      repeatedPrefixPercent: "50",
    });
    expect(result.lines[0].inferred).toEqual([
      "inputTokens",
      "outputTokens",
      "repeatedPrefixPercent",
    ]);
    expect(result.lines[1].draft.deferrablePercent).toBe("100");
  });

  it("rejects replies that are not JSON, miss fields, or hold values we don't accept", () => {
    expect(parseIntakeOutput("Sure! Here is your workload: ...")).toEqual({
      ok: false,
      reason: "not-json",
    });
    const missingTask: Partial<typeof goodLine> = { ...goodLine };
    delete missingTask.task;
    const broken = [
      missingTask, // a required field is missing
      { ...goodLine, modelId: "gpt-3.5-turbo" }, // a model we don't price
      { ...goodLine, requestsPerMonth: -5 }, // negative traffic
      { ...goodLine, inputTokens: 12.5 }, // not a whole number
      { ...goodLine, repeatedPrefixPercent: 140 }, // more than 100%
      { ...goodLine, task: "translation" }, // not one of our task types
      { ...goodLine, inferred: ["price"] }, // flags a field that doesn't exist
    ];
    for (const line of broken) {
      expect(parseIntakeOutput(reply([line]))).toEqual({ ok: false, reason: "invalid" });
    }
    expect(parseIntakeOutput(reply(Array(11).fill(goodLine)))).toEqual({
      ok: false,
      reason: "invalid",
    });
  });

  it("reports an empty reply separately, so the user gets a clearer message", () => {
    expect(parseIntakeOutput(reply([]))).toEqual({ ok: false, reason: "empty" });
  });
});
