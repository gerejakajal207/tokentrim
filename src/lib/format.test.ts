import { describe, expect, it } from "vitest";
import { formatUSD, toAnnual } from "@/lib/format";

describe("formatUSD", () => {
  it("rounds to whole dollars and adds thousands separators", () => {
    expect(formatUSD(1234.5)).toBe("$1,235");
  });

  it("formats zero", () => {
    expect(formatUSD(0)).toBe("$0");
  });

  it("rejects NaN and Infinity instead of printing them", () => {
    expect(() => formatUSD(Number.NaN)).toThrow(RangeError);
    expect(() => formatUSD(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe("toAnnual", () => {
  it("multiplies a monthly amount by 12", () => {
    expect(toAnnual(100)).toBe(1200);
  });
});
