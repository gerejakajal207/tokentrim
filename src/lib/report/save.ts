/**
 * "Email me this report", step by step. Kept apart from the route so tests can
 * pass in fakes. The browser sends only the email and the workload; the server
 * runs the engine itself, so nobody can store or email made-up numbers.
 */

import { z } from "zod";
import { calculateWorkload } from "@/lib/engine";
import { hashIp, type CounterStore } from "@/lib/intake/limits";
import { WorkloadSchema } from "@/lib/workload/schema";
import { buildReportEmail, type SendEmail } from "./email";
import type { ReportStore } from "./store";
import { verdictFor } from "./summary";

export const SAVE_LIMITS = {
  perIpPerHour: 5,
  perIpPerDay: 20,
  /** So nobody can use us to flood someone else's inbox. */
  perEmailPerDay: 3,
} as const;

export const SaveRequestSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  workload: WorkloadSchema,
});

export type SaveFailure = "disabled" | "invalid" | "rate-limited" | "save-failed";

export type SaveResult =
  | { ok: true; id: string; url: string; emailed: boolean; message: string }
  | { ok: false; reason: SaveFailure; message: string };

const MESSAGES: Record<SaveFailure, string> = {
  disabled: "Saving reports is switched off right now. Your report is still on this page.",
  invalid: "Please enter a valid email address.",
  "rate-limited": "You've saved a lot of reports in a short time. Please try again later.",
  "save-failed": "We couldn't save your report just now. Please try again in a minute.",
};

const fail = (reason: SaveFailure): SaveResult => ({
  ok: false,
  reason,
  message: MESSAGES[reason],
});

export interface SaveDeps {
  reports: ReportStore | null;
  counters: CounterStore | null;
  sendEmail: SendEmail | null;
  /** e.g. https://tokentrim-brown.vercel.app, for the share link. */
  siteUrl: string;
  now?: Date;
}

async function withinLimits(store: CounterStore, ip: string, email: string, now: Date) {
  const iso = now.toISOString();
  const hour = iso.slice(0, 13);
  const day = iso.slice(0, 10);
  const ipId = hashIp(ip);
  const emailId = hashIp(`email:${email}`);
  if ((await store.incr(`save:h:${ipId}:${hour}`, 1, 60 * 60)) > SAVE_LIMITS.perIpPerHour)
    return false;
  if ((await store.incr(`save:d:${ipId}:${day}`, 1, 60 * 60 * 24)) > SAVE_LIMITS.perIpPerDay)
    return false;
  if ((await store.incr(`save:e:${emailId}:${day}`, 1, 60 * 60 * 24)) > SAVE_LIMITS.perEmailPerDay)
    return false;
  return true;
}

export async function saveReport(body: unknown, ip: string, deps: SaveDeps): Promise<SaveResult> {
  // Without a database or a rate limiter we can't save safely, so we don't.
  if (!deps.reports || !deps.counters) return fail("disabled");

  const parsed = SaveRequestSchema.safeParse(body);
  if (!parsed.success) return fail("invalid");
  const { email, workload } = parsed.data;
  const now = deps.now ?? new Date();

  try {
    if (!(await withinLimits(deps.counters, ip, email, now))) return fail("rate-limited");
  } catch (error) {
    // Fail closed: if Redis is down we can't enforce the limits.
    console.error("save: rate limiter unavailable", error instanceof Error ? error.message : error);
    return fail("save-failed");
  }

  const result = calculateWorkload(workload.lines);
  let id: string;
  try {
    id = await deps.reports.insert({ email, workload, result, verdict: verdictFor(result) });
  } catch (error) {
    console.error("save: insert failed", error instanceof Error ? error.message : error);
    return fail("save-failed");
  }

  const url = `${deps.siteUrl.replace(/\/+$/, "")}/r/${id}`;
  if (!deps.sendEmail) {
    return {
      ok: true,
      id,
      url,
      emailed: false,
      message: "Report saved. Email is switched off, so copy the link below.",
    };
  }
  try {
    await deps.sendEmail(email, buildReportEmail(result, url), `report-${id}`);
    return { ok: true, id, url, emailed: true, message: `We've emailed the report to ${email}.` };
  } catch (error) {
    // The report is saved, so the share link still works; say the email didn't go.
    console.error("save: email failed", error instanceof Error ? error.message : error);
    return {
      ok: true,
      id,
      url,
      emailed: false,
      message: "Your report is saved, but the email didn't send. Copy the link below instead.",
    };
  }
}
