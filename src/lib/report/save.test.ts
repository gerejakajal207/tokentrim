import { describe, expect, it, vi } from "vitest";
import { calculateWorkload, type WorkloadLine } from "@/lib/engine";
import { memoryStore, type CounterStore } from "@/lib/intake/limits";
import { buildReportEmail, type SendEmail } from "./email";
import { SAVE_LIMITS, saveReport, type SaveDeps } from "./save";
import { memoryReportStore } from "./store";

const NOW = new Date("2026-12-23T10:00:00Z");

const line: WorkloadLine = {
  label: "Support <bot>",
  modelId: "claude-fable-5-2",
  requestsPerMonth: 864_000,
  inputTokens: 3_000,
  outputTokens: 400,
  task: "chat",
  requirement: "good-enough",
  repeatedPrefixShare: 0.6,
  deferrableShare: 0.4,
};

function deps(overrides: Partial<SaveDeps> = {}) {
  const reports = memoryReportStore();
  const sendEmail = vi.fn<SendEmail>(async () => {});
  const all: SaveDeps = {
    reports,
    counters: memoryStore(),
    sendEmail,
    siteUrl: "https://tokentrim.example/",
    now: NOW,
    ...overrides,
  };
  return { deps: all, reports, sendEmail };
}

const body = (email = "Dev@Example.com") => ({ email, workload: { lines: [line] } });

describe("saving and emailing a report", () => {
  it("recomputes the result on the server, stores it, and emails the share link", async () => {
    const { deps: d, reports, sendEmail } = deps();
    // A made-up result from the browser is ignored: only email and workload are read.
    const res = await saveReport({ ...body(), result: { monthlySaving: 1e9 } }, "1.2.3.4", d);

    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.emailed).toBe(true);
    expect(res.url).toBe(`https://tokentrim.example/r/${res.id}`);

    const saved = reports.rows.get(res.id)!;
    expect(saved.email).toBe("dev@example.com");
    expect(saved.result).toEqual(calculateWorkload([line]));
    expect(saved.verdict).toBe("meterline");

    expect(sendEmail).toHaveBeenCalledOnce();
    const [to, email, key] = sendEmail.mock.calls[0];
    expect(to).toBe("dev@example.com");
    expect(email.text).toContain(res.url);
    expect(key).toBe(`report-${res.id}`);
  });

  it("rejects a bad email or workload without saving anything", async () => {
    const { deps: d, reports } = deps();
    expect(await saveReport(body("not-an-email"), "ip", d)).toMatchObject({
      ok: false,
      reason: "invalid",
    });
    expect(
      await saveReport(
        { email: "a@b.co", workload: { lines: [{ ...line, modelId: "gpt-3.5-turbo" }] } },
        "ip",
        d,
      ),
    ).toMatchObject({ ok: false, reason: "invalid" });
    expect(await saveReport("junk", "ip", d)).toMatchObject({ ok: false, reason: "invalid" });
    expect(reports.rows.size).toBe(0);
  });

  it("limits how often one inbox can be emailed", async () => {
    const { deps: d } = deps();
    for (let i = 0; i < SAVE_LIMITS.perEmailPerDay; i++) {
      // Different IPs, same inbox.
      expect((await saveReport(body(), `10.0.0.${i}`, d)).ok).toBe(true);
    }
    expect(await saveReport(body(), "10.0.0.99", d)).toMatchObject({
      ok: false,
      reason: "rate-limited",
    });
  });

  it("is switched off without a database or rate limiter, and fails closed if Redis is down", async () => {
    expect(await saveReport(body(), "ip", deps({ reports: null }).deps)).toMatchObject({
      reason: "disabled",
    });
    expect(await saveReport(body(), "ip", deps({ counters: null }).deps)).toMatchObject({
      reason: "disabled",
    });

    const broken: CounterStore = {
      incr: async () => {
        throw new Error("down");
      },
      get: async () => 0,
    };
    const { deps: d, reports } = deps({ counters: broken });
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await saveReport(body(), "ip", d)).toMatchObject({ ok: false, reason: "save-failed" });
    expect(reports.rows.size).toBe(0);
  });

  it("keeps the report and the link if the email fails to send", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { deps: d, reports } = deps({
      sendEmail: async () => {
        throw new Error("Resend error 500");
      },
    });
    const res = await saveReport(body(), "ip", d);
    expect(res).toMatchObject({ ok: true, emailed: false });
    expect(reports.rows.size).toBe(1);
  });
});

describe("the report email", () => {
  it("escapes user text in the HTML and includes the link", () => {
    const email = buildReportEmail(calculateWorkload([line]), "https://tokentrim.example/r/abc");
    expect(email.subject).toMatch(/^Your TokenTrim report: save \$/);
    expect(email.html).toContain("Support &lt;bot&gt;");
    expect(email.html).not.toContain("<bot>");
    expect(email.html).toContain('href="https://tokentrim.example/r/abc"');
    expect(email.text).toContain("Full report: https://tokentrim.example/r/abc");
  });
});
