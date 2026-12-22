/**
 * Model price table used by the cost engine.
 *
 * Every number here is copied from an official pricing page and listed, with its
 * URL and the date it was checked, in PRICING_SOURCES.md. If you change a price
 * here, change it there too.
 *
 * All prices are US dollars per 1 million tokens, standard (non-batch) list price.
 */

export type Provider =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

/** Where a model sits in its own provider's line-up (by price, not by quality). */
export type ModelTier = "flagship" | "mid" | "small";

/**
 * How a provider discounts requests that can wait:
 * - "batch-api": a separate asynchronous Batch API.
 * - "off-peak": no batch API, but cheaper rates at off-peak hours (DeepSeek).
 */
export type DeferredDiscountKind = "batch-api" | "off-peak";

export interface ModelPrice {
  /** The model ID you send to the provider's API. Unique across the table. */
  id: string;
  /** Human-readable name shown in the UI. */
  name: string;
  provider: Provider;
  tier: ModelTier;
  /** Normal (uncached) input price. */
  inputPer1M: number;
  outputPer1M: number;
  /** Price for input tokens served from the cache (a "cache hit" / "cache read"). */
  cachedInputPer1M: number;
  /**
   * Price for input tokens written to the cache on a cache miss.
   * Equal to inputPer1M when the provider does not charge extra to write.
   * OpenAI uses its 30-minute write price; Anthropic its 5-minute write price.
   */
  cacheWritePer1M: number;
  /** Extra charge per 1M cached tokens per hour of storage (Gemini 3.1 Flash-Lite only). */
  cacheStoragePer1MPerHour: number;
  /** Fraction taken off for requests that can wait, e.g. 0.5 = 50% off. */
  deferredDiscount: number;
  deferredDiscountKind: DeferredDiscountKind;
  /**
   * Whether the deferred (batch / off-peak) discount applies on top of the cache
   * discount. False on Groq, where batch tokens are all billed at the batch rate.
   */
  deferredStacksWithCache: boolean;
  /** Official page the prices came from. */
  sourceUrl: string;
  /** Date the prices were checked, YYYY-MM-DD. */
  checkedOn: string;
  /**
   * An older model people may still run. It can be picked as "the model you use
   * today" but is never recommended, has no quality tier, and is never a routing target.
   */
  legacy?: true;
}

const CHECKED_ON = "2026-12-21";
const LEGACY_CHECKED_ON = "2026-12-22";

const OPENAI_URL = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC_URL = "https://claude.com/pricing#api";
const MISTRAL_URL = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK_URL = "https://api-docs.deepseek.com/quick_start/pricing/";
const GROQ_URL = "https://console.groq.com/docs/models";

export const MODELS: readonly ModelPrice[] = [
  // ---- OpenAI (short-context rates, up to 272k input tokens) ----
  {
    id: "gpt-6.3-astra",
    name: "GPT-6.3 Astra",
    provider: "openai",
    tier: "flagship",
    inputPer1M: 8.0,
    outputPer1M: 40.0,
    cachedInputPer1M: 0.4,
    cacheWritePer1M: 10.0,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: true,
    sourceUrl: OPENAI_URL,
    checkedOn: CHECKED_ON,
  },
  {
    id: "gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    provider: "openai",
    tier: "mid",
    inputPer1M: 2.0,
    outputPer1M: 10.0,
    cachedInputPer1M: 0.1,
    cacheWritePer1M: 2.5,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: true,
    sourceUrl: OPENAI_URL,
    checkedOn: CHECKED_ON,
  },
  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "openai",
    tier: "small",
    inputPer1M: 0.1,
    outputPer1M: 0.5,
    cachedInputPer1M: 0.01,
    cacheWritePer1M: 0.125,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: true,
    sourceUrl: OPENAI_URL,
    checkedOn: CHECKED_ON,
  },

  // ---- Anthropic (cache prices are for the 5-minute TTL) ----
  {
    id: "claude-fable-5-2",
    name: "Claude Fable 5.2",
    provider: "anthropic",
    tier: "flagship",
    inputPer1M: 8.0,
    outputPer1M: 40.0,
    cachedInputPer1M: 0.2,
    cacheWritePer1M: 10.0,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: true,
    sourceUrl: ANTHROPIC_URL,
    checkedOn: CHECKED_ON,
  },
  {
    id: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    provider: "anthropic",
    tier: "mid",
    inputPer1M: 2.0,
    outputPer1M: 10.0,
    cachedInputPer1M: 0.1,
    cacheWritePer1M: 2.5,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: true,
    sourceUrl: ANTHROPIC_URL,
    checkedOn: CHECKED_ON,
  },
  {
    // Prices for prompts up to 100K tokens; above that they are 5x higher.
    id: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    provider: "anthropic",
    tier: "small",
    inputPer1M: 0.1,
    outputPer1M: 0.5,
    cachedInputPer1M: 0.01,
    cacheWritePer1M: 0.125,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: true,
    sourceUrl: ANTHROPIC_URL,
    checkedOn: CHECKED_ON,
  },

  // ---- Google Gemini (each model has its own pricing page; implicit caching) ----
  {
    id: "gemini-4-carbon",
    name: "Gemini Carbon",
    provider: "google",
    tier: "flagship",
    inputPer1M: 4.0,
    outputPer1M: 20.0,
    cachedInputPer1M: 0.2,
    cacheWritePer1M: 4.0,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: true,
    sourceUrl: "https://aistudio.google.com/docs/models/gemini-4-carbon",
    checkedOn: CHECKED_ON,
  },
  {
    id: "gemini-helium",
    name: "Gemini Helium",
    provider: "google",
    tier: "mid",
    inputPer1M: 1.5,
    outputPer1M: 7.5,
    cachedInputPer1M: 0.075,
    cacheWritePer1M: 1.5,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: true,
    sourceUrl: "https://aistudio.google.com/docs/models/gemini-helium",
    checkedOn: CHECKED_ON,
  },
  {
    // Text/image/video input price; audio input costs $0.50.
    id: "gemini-3.1-flash-lite",
    name: "Gemini 3.1 Flash-Lite",
    provider: "google",
    tier: "small",
    inputPer1M: 0.25,
    outputPer1M: 1.5,
    cachedInputPer1M: 0.025,
    cacheWritePer1M: 0.25,
    cacheStoragePer1MPerHour: 1.0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: true,
    sourceUrl: "https://aistudio.google.com/docs/models/gemini-3.1-flash-lite",
    checkedOn: CHECKED_ON,
  },

  // ---- Mistral (global endpoint) ----
  {
    id: "mistral-large-4",
    name: "Mistral Large 4",
    provider: "mistral",
    tier: "flagship",
    inputPer1M: 0.7,
    outputPer1M: 2.1,
    cachedInputPer1M: 0.07,
    cacheWritePer1M: 0.7,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: true,
    sourceUrl: MISTRAL_URL,
    checkedOn: CHECKED_ON,
  },
  {
    id: "mistral-5-flash",
    name: "Mistral 5 Flash",
    provider: "mistral",
    tier: "mid",
    inputPer1M: 0.21,
    outputPer1M: 0.6,
    cachedInputPer1M: 0.025,
    cacheWritePer1M: 0.21,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: true,
    sourceUrl: MISTRAL_URL,
    checkedOn: CHECKED_ON,
  },
  {
    id: "mistral-5-nano",
    name: "Mistral 5 Nano",
    provider: "mistral",
    tier: "small",
    inputPer1M: 0.105,
    outputPer1M: 0.3,
    cachedInputPer1M: 0.0125,
    cacheWritePer1M: 0.105,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: true,
    sourceUrl: MISTRAL_URL,
    checkedOn: CHECKED_ON,
  },

  // ---- DeepSeek (peak rates as list price; off-peak is 50% off; only two models) ----
  {
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "deepseek",
    tier: "flagship",
    inputPer1M: 1.32,
    outputPer1M: 3.96,
    cachedInputPer1M: 0.044,
    cacheWritePer1M: 1.32,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "off-peak",
    deferredStacksWithCache: true,
    sourceUrl: DEEPSEEK_URL,
    checkedOn: CHECKED_ON,
  },
  {
    id: "deepseek-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "deepseek",
    tier: "small",
    inputPer1M: 0.3,
    outputPer1M: 1.2,
    cachedInputPer1M: 0.006,
    cacheWritePer1M: 0.3,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "off-peak",
    deferredStacksWithCache: true,
    sourceUrl: DEEPSEEK_URL,
    checkedOn: CHECKED_ON,
  },

  // ---- Open-weight on Groq (GPT-OSS; Llama has no public price; only two models) ----
  {
    id: "openai/gpt-oss-120b",
    name: "GPT-OSS 120B (Groq)",
    provider: "groq",
    tier: "flagship",
    inputPer1M: 0.33,
    outputPer1M: 0.71,
    cachedInputPer1M: 0.165,
    cacheWritePer1M: 0.33,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: false,
    sourceUrl: GROQ_URL,
    checkedOn: CHECKED_ON,
  },
  {
    id: "openai/gpt-oss-20b",
    name: "GPT-OSS 20B (Groq)",
    provider: "groq",
    tier: "small",
    inputPer1M: 0.17,
    outputPer1M: 0.36,
    cachedInputPer1M: 0.085,
    cacheWritePer1M: 0.17,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: false,
    sourceUrl: GROQ_URL,
    checkedOn: CHECKED_ON,
  },

  // ---- Older models: selectable as "today", never recommended (checked 2026-12-22) ----
  // OpenAI marks the GPT-4 models "Deprecated". They have no cache-write charge (write = input),
  // and their Batch prices list no cached-input rate, so batch does not stack with the cache.
  // tier is "mid" only to fill the field: legacy models are excluded from tiers and routing.
  {
    id: "gpt-4o",
    name: "GPT-4o",
    provider: "openai",
    tier: "mid",
    inputPer1M: 2.5,
    outputPer1M: 10.0,
    cachedInputPer1M: 1.25,
    cacheWritePer1M: 2.5,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: false,
    sourceUrl: OPENAI_URL,
    checkedOn: LEGACY_CHECKED_ON,
    legacy: true,
  },
  {
    id: "gpt-4o-mini",
    name: "GPT-4o mini",
    provider: "openai",
    tier: "mid",
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    cachedInputPer1M: 0.075,
    cacheWritePer1M: 0.15,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: false,
    sourceUrl: OPENAI_URL,
    checkedOn: LEGACY_CHECKED_ON,
    legacy: true,
  },
  {
    id: "gpt-4.1",
    name: "GPT-4.1",
    provider: "openai",
    tier: "mid",
    inputPer1M: 2.0,
    outputPer1M: 8.0,
    cachedInputPer1M: 0.5,
    cacheWritePer1M: 2.0,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: false,
    sourceUrl: OPENAI_URL,
    checkedOn: LEGACY_CHECKED_ON,
    legacy: true,
  },
  {
    id: "gpt-4.1-mini",
    name: "GPT-4.1 mini",
    provider: "openai",
    tier: "mid",
    inputPer1M: 0.4,
    outputPer1M: 1.6,
    cachedInputPer1M: 0.1,
    cacheWritePer1M: 0.4,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: false,
    sourceUrl: OPENAI_URL,
    checkedOn: LEGACY_CHECKED_ON,
    legacy: true,
  },
  {
    id: "gpt-5.4",
    name: "GPT-5.4",
    provider: "openai",
    tier: "mid",
    inputPer1M: 2.5,
    outputPer1M: 15.0,
    cachedInputPer1M: 0.25,
    cacheWritePer1M: 2.5,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: true,
    sourceUrl: OPENAI_URL,
    checkedOn: LEGACY_CHECKED_ON,
    legacy: true,
  },
  // Anthropic legacy models: 5-minute cache-write prices; 50% batch discount shown on the page.
  {
    id: "claude-sonnet-4-6",
    name: "Claude Sonnet 4.6",
    provider: "anthropic",
    tier: "mid",
    inputPer1M: 3.0,
    outputPer1M: 15.0,
    cachedInputPer1M: 0.3,
    cacheWritePer1M: 3.75,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: true,
    sourceUrl: ANTHROPIC_URL,
    checkedOn: LEGACY_CHECKED_ON,
    legacy: true,
  },
  {
    id: "claude-sonnet-4-5",
    name: "Claude Sonnet 4.5",
    provider: "anthropic",
    tier: "mid",
    inputPer1M: 3.0,
    outputPer1M: 15.0,
    cachedInputPer1M: 0.3,
    cacheWritePer1M: 3.75,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: true,
    sourceUrl: ANTHROPIC_URL,
    checkedOn: LEGACY_CHECKED_ON,
    legacy: true,
  },
  {
    id: "claude-opus-4-8",
    name: "Claude Opus 4.8",
    provider: "anthropic",
    tier: "mid",
    inputPer1M: 5.0,
    outputPer1M: 25.0,
    cachedInputPer1M: 0.5,
    cacheWritePer1M: 6.25,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: true,
    sourceUrl: ANTHROPIC_URL,
    checkedOn: LEGACY_CHECKED_ON,
    legacy: true,
  },
  {
    id: "claude-haiku-4-5",
    name: "Claude Haiku 4.5",
    provider: "anthropic",
    tier: "mid",
    inputPer1M: 1.0,
    outputPer1M: 5.0,
    cachedInputPer1M: 0.1,
    cacheWritePer1M: 1.25,
    cacheStoragePer1MPerHour: 0,
    deferredDiscount: 0.5,
    deferredDiscountKind: "batch-api",
    deferredStacksWithCache: true,
    sourceUrl: ANTHROPIC_URL,
    checkedOn: LEGACY_CHECKED_ON,
    legacy: true,
  },
];

/** Looks up a model by its API ID. Throws if the ID is unknown, so typos fail loudly. */
export function getModel(id: string): ModelPrice {
  const model = MODELS.find((m) => m.id === id);
  if (!model) {
    throw new Error(`Unknown model id: ${id}`);
  }
  return model;
}

/** Current models: the only ones the engine can recommend or route to. */
export const CURRENT_MODELS: readonly ModelPrice[] = MODELS.filter((m) => !m.legacy);

/** Older models, selectable as the model used today. */
export const LEGACY_MODELS: readonly ModelPrice[] = MODELS.filter((m) => m.legacy);

/** Current models from one provider, flagship first. */
export function modelsByProvider(provider: Provider): ModelPrice[] {
  const order: Record<ModelTier, number> = { flagship: 0, mid: 1, small: 2 };
  return CURRENT_MODELS.filter((m) => m.provider === provider).sort(
    (a, b) => order[a.tier] - order[b.tier],
  );
}
