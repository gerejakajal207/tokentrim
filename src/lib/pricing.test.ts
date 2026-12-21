import { describe, expect, it } from "vitest";
import {
  MODELS,
  getModel,
  modelsByProvider,
  type Provider,
} from "@/lib/pricing";

// These tests catch copying mistakes in the price table. They cannot check that a
// price matches the provider's website; PRICING_SOURCES.md records that by hand.

const PROVIDERS: Provider[] = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq",
];

describe("price table", () => {
  it("has positive, finite input and output prices for every model", () => {
    for (const m of MODELS) {
      for (const price of [m.inputPer1M, m.outputPer1M, m.cacheWritePer1M]) {
        expect(Number.isFinite(price), m.id).toBe(true);
        expect(price, m.id).toBeGreaterThan(0);
      }
    }
  });

  it("prices cached input below normal input, and cache writes at or above it", () => {
    for (const m of MODELS) {
      expect(m.cachedInputPer1M, m.id).toBeGreaterThan(0);
      expect(m.cachedInputPer1M, m.id).toBeLessThan(m.inputPer1M);
      expect(m.cacheWritePer1M, m.id).toBeGreaterThanOrEqual(m.inputPer1M);
      expect(m.cacheStoragePer1MPerHour, m.id).toBeGreaterThanOrEqual(0);
    }
  });

  it("stores batch / off-peak discounts as a fraction between 0 and 1", () => {
    for (const m of MODELS) {
      expect(m.deferredDiscount, m.id).toBeGreaterThan(0);
      expect(m.deferredDiscount, m.id).toBeLessThan(1);
    }
  });

  it("has unique model IDs", () => {
    const ids = MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("covers all six providers, each with a flagship that costs more than its smallest model", () => {
    for (const provider of PROVIDERS) {
      const models = modelsByProvider(provider);
      const flagship = models.find((m) => m.tier === "flagship");
      const small = models.find((m) => m.tier === "small");
      expect(flagship, provider).toBeDefined();
      expect(small, provider).toBeDefined();
      expect(small!.inputPer1M, provider).toBeLessThan(flagship!.inputPer1M);
      expect(small!.outputPer1M, provider).toBeLessThan(flagship!.outputPer1M);
    }
  });

  it("records a source URL and a check date for every model", () => {
    for (const m of MODELS) {
      expect(m.sourceUrl, m.id).toMatch(/^https:\/\//);
      expect(m.checkedOn, m.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe("getModel", () => {
  it("returns the model for a known ID", () => {
    expect(getModel("gpt-6-luna").outputPer1M).toBe(0.5);
  });

  it("throws on an unknown ID instead of returning undefined", () => {
    expect(() => getModel("gpt-4-typo")).toThrow(/Unknown model id/);
  });
});
