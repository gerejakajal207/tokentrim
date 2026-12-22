/**
 * Abuse protection for the intake: per-IP rate limits and a hard daily spend
 * cap on our LLM key. Counters live in Redis (Upstash) because serverless
 * functions don't share memory. ARCHITECTURE.md documents the numbers.
 */

import { createHash } from "node:crypto";
import { getModel } from "@/lib/pricing";
import { INTAKE_MODEL_ID } from "./prompt";

export const LIMITS = {
  /** Longest description we accept, in characters (about 500 tokens). */
  maxInputChars: 2_000,
  perIpPerMinute: 5,
  perIpPerDay: 30,
  /** Cap on the model's reply, so one call has a known worst-case cost. */
  maxOutputTokens: 2_048,
  /** Our instructions plus the longest description, rounded up generously. */
  maxInputTokens: 3_000,
  timeoutMs: 8_000,
} as const;

/** The few Redis operations we need, so tests can swap in an in-memory store. */
export interface CounterStore {
  /** Adds `by` to a counter and sets it to expire; returns the new value. */
  incr(key: string, by: number, ttlSeconds: number): Promise<number>;
  get(key: string): Promise<number>;
}

/** Upstash Redis over its REST API (no extra dependency). */
export function upstashStore(url: string, token: string): CounterStore {
  async function pipeline(commands: (string | number)[][]): Promise<unknown[]> {
    const res = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(commands),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Upstash error ${res.status}`);
    const body = (await res.json()) as { result?: unknown; error?: string }[];
    return body.map((r) => {
      if (r.error) throw new Error(`Upstash error: ${r.error}`);
      return r.result;
    });
  }
  return {
    async incr(key, by, ttlSeconds) {
      const [value] = await pipeline([
        ["INCRBYFLOAT", key, by],
        ["EXPIRE", key, ttlSeconds],
      ]);
      return Number(value);
    },
    async get(key) {
      const [value] = await pipeline([["GET", key]]);
      return value == null ? 0 : Number(value);
    },
  };
}

/** For tests and local runs without Redis. Not shared between server instances. */
export function memoryStore(): CounterStore {
  const values = new Map<string, number>();
  return {
    async incr(key, by) {
      const next = (values.get(key) ?? 0) + by;
      values.set(key, next);
      return next;
    },
    async get(key) {
      return values.get(key) ?? 0;
    },
  };
}

/** We keep a hash, not the IP itself, so Redis never holds visitors' addresses. */
export function hashIp(ip: string): string {
  return createHash("sha256").update(`tokentrim:${ip}`).digest("hex").slice(0, 32);
}

const day = (now: Date) => now.toISOString().slice(0, 10); // UTC date
const minute = (now: Date) => now.toISOString().slice(0, 16);

/** Counts this request and says whether the IP is over either limit. */
export async function checkRateLimit(
  store: CounterStore,
  ip: string,
  now: Date,
): Promise<{ ok: true } | { ok: false; window: "minute" | "day" }> {
  const id = hashIp(ip);
  const perMinute = await store.incr(`rl:m:${id}:${minute(now)}`, 1, 60);
  if (perMinute > LIMITS.perIpPerMinute) return { ok: false, window: "minute" };
  const perDay = await store.incr(`rl:d:${id}:${day(now)}`, 1, 60 * 60 * 24);
  if (perDay > LIMITS.perIpPerDay) return { ok: false, window: "day" };
  return { ok: true };
}

/** US dollars for a call, at the intake model's list price from pricing.ts. */
export function callCost(inputTokens: number, outputTokens: number): number {
  const model = getModel(INTAKE_MODEL_ID);
  return (inputTokens * model.inputPer1M + outputTokens * model.outputPer1M) / 1_000_000;
}

/** The most one call can cost, given the input and output limits above. */
export const WORST_CASE_CALL_COST = callCost(LIMITS.maxInputTokens, LIMITS.maxOutputTokens);

const spendKey = (now: Date) => `spend:${day(now)}`;

/**
 * Whether one more call fits under today's cap, assuming the worst case.
 * Checking before the call (not after) is what makes the cap hard.
 */
export async function canSpend(store: CounterStore, capUsd: number, now: Date): Promise<boolean> {
  const spent = await store.get(spendKey(now));
  return spent + WORST_CASE_CALL_COST <= capUsd;
}

/** Records what a call actually cost. Kept for two days, then expires. */
export async function recordSpend(store: CounterStore, usd: number, now: Date): Promise<void> {
  await store.incr(spendKey(now), usd, 60 * 60 * 48);
}
