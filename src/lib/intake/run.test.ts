import { describe, expect, it, vi } from "vitest";
import type { CallLlm } from "./gemini";
import { LIMITS, WORST_CASE_CALL_COST, memoryStore, recordSpend } from "./limits";
import { runIntake, type IntakeDeps } from "./run";

const NOW = new Date("2026-12-22T10:00:00Z");

const validReply = JSON.stringify({
  isWorkload: true,
  lines: [
    {
      label: "Support bot",
      modelId: "claude-sonnet-5-5",
      requestsPerMonth: 40000,
      inputTokens: 1500,
      outputTokens: 300,
      task: "chat",
      requirement: "good-enough",
      repeatedPrefixPercent: 50,
      deferrablePercent: 0,
      inferred: [],
    },
  ],
});

function deps(overrides: Partial<IntakeDeps> = {}, text = validReply): IntakeDeps {
  const callLlm: CallLlm = vi.fn(async () => ({ text, inputTokens: 1200, outputTokens: 150 }));
  return { enabled: true, store: memoryStore(), callLlm, dailyCapUsd: 5, now: NOW, ...overrides };
}

describe("runIntake", () => {
  it("returns form lines when the model's reply is valid", async () => {
    const result = await runIntake("Support bot on Sonnet, 40k chats a month", "1.2.3.4", deps());
    expect(result.ok).toBe(true);
  });

  it("falls back to the manual form when the AI is off, the model fails, or its reply is broken", async () => {
    const off = await runIntake("anything", "ip", deps({ enabled: false }));
    expect(off).toMatchObject({ ok: false, reason: "disabled" });

    const noRedis = await runIntake("anything", "ip", deps({ store: null }));
    expect(noRedis).toMatchObject({ ok: false, reason: "disabled" });

    const timeout = await runIntake(
      "anything",
      "ip",
      deps({ callLlm: async () => Promise.reject(new Error("timeout")) }),
    );
    expect(timeout).toMatchObject({ ok: false, reason: "llm-failed" });

    const garbage = await runIntake("anything", "ip", deps({}, "not json at all"));
    expect(garbage).toMatchObject({ ok: false, reason: "bad-output" });
    if (!garbage.ok) expect(garbage.message).toMatch(/form below/);
  });

  it("refuses long or empty descriptions without calling the model", async () => {
    const d = deps();
    const long = await runIntake("x".repeat(LIMITS.maxInputChars + 1), "ip", d);
    expect(long).toMatchObject({ ok: false, reason: "too-long" });
    const empty = await runIntake("   ", "ip", d);
    expect(empty).toMatchObject({ ok: false, reason: "empty-input" });
    expect(d.callLlm).not.toHaveBeenCalled();
  });

  it("limits each IP to 5 requests a minute, without affecting other IPs", async () => {
    const d = deps();
    for (let i = 0; i < LIMITS.perIpPerMinute; i++) {
      expect((await runIntake("text", "1.1.1.1", d)).ok).toBe(true);
    }
    expect(await runIntake("text", "1.1.1.1", d)).toMatchObject({ reason: "rate-limited" });
    expect((await runIntake("text", "2.2.2.2", d)).ok).toBe(true);
    // A minute later the first IP can try again.
    const later = { ...d, now: new Date(NOW.getTime() + 60_000) };
    expect((await runIntake("text", "1.1.1.1", later)).ok).toBe(true);
  });

  it("stops calling the model once today's spend could pass the cap, and never above $5", async () => {
    const d = deps({ dailyCapUsd: 50 }); // env asks for $50; the code still caps at $5
    await recordSpend(d.store!, 5 - WORST_CASE_CALL_COST / 2, NOW);
    expect(await runIntake("text", "ip", d)).toMatchObject({ ok: false, reason: "cap-reached" });
    expect(d.callLlm).not.toHaveBeenCalled();
    // The next UTC day starts from zero.
    const tomorrow = { ...d, now: new Date("2026-12-23T00:00:01Z") };
    expect((await runIntake("text", "ip", tomorrow)).ok).toBe(true);
  });
});
