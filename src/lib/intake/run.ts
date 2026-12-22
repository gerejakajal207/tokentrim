/**
 * The intake, step by step. Kept apart from the route so tests can pass in a
 * fake LLM and an in-memory store. Every failure returns a reason and a
 * message for the user; the page then shows the manual form.
 */

import type { CallLlm } from "./gemini";
import {
  LIMITS,
  callCost,
  canSpend,
  checkRateLimit,
  recordSpend,
  type CounterStore,
} from "./limits";
import { parseIntakeOutput, type IntakeLine } from "./parse";

export type IntakeFailure =
  | "disabled"
  | "too-long"
  | "empty-input"
  | "rate-limited"
  | "cap-reached"
  | "llm-failed"
  | "bad-output"
  | "no-workload";

export type IntakeResult =
  { ok: true; lines: IntakeLine[] } | { ok: false; reason: IntakeFailure; message: string };

const MESSAGES: Record<IntakeFailure, string> = {
  disabled: "The AI helper is switched off right now. Please fill in the form below.",
  "too-long": `Please keep the description under ${LIMITS.maxInputChars.toLocaleString("en-US")} characters.`,
  "empty-input": "Describe your workload in a sentence or two first.",
  "rate-limited":
    "That's a lot of requests from you. Please wait a little, or fill in the form below.",
  "cap-reached":
    "The AI helper has used its budget for today and is back tomorrow. You can still fill in the form below.",
  "llm-failed": "The AI helper didn't answer in time. Please fill in the form below, or try again.",
  "bad-output": "We couldn't read that description reliably. Please fill in the form below.",
  "no-workload":
    "We couldn't find an LLM workload in that description. Try naming the model and how many requests you send.",
};

const fail = (reason: IntakeFailure): IntakeResult => ({
  ok: false,
  reason,
  message: MESSAGES[reason],
});

export interface IntakeDeps {
  enabled: boolean;
  store: CounterStore | null;
  callLlm: CallLlm | null;
  dailyCapUsd: number;
  now?: Date;
}

export async function runIntake(text: string, ip: string, deps: IntakeDeps): Promise<IntakeResult> {
  // No store means no way to enforce the cap, so the AI stays off.
  if (!deps.enabled || !deps.store || !deps.callLlm) return fail("disabled");
  const description = text.trim();
  if (description.length === 0) return fail("empty-input");
  if (description.length > LIMITS.maxInputChars) return fail("too-long");

  const now = deps.now ?? new Date();
  const capUsd = Math.min(deps.dailyCapUsd, 5); // the brief's ceiling, whatever the env says

  try {
    const limit = await checkRateLimit(deps.store, ip, now);
    if (!limit.ok) return fail("rate-limited");
    if (!(await canSpend(deps.store, capUsd, now))) return fail("cap-reached");
  } catch {
    return fail("disabled"); // Redis unreachable: fail closed
  }

  let reply;
  try {
    reply = await deps.callLlm(description);
  } catch (error) {
    // Logged without the visitor's text, so server logs hold no user data.
    console.error("intake: LLM call failed:", error instanceof Error ? error.message : error);
    return fail("llm-failed");
  }

  try {
    await recordSpend(deps.store, callCost(reply.inputTokens, reply.outputTokens), now);
  } catch {
    // The call already happened; the worst-case check above still bounded it.
  }

  const parsed = parseIntakeOutput(reply.text);
  if (!parsed.ok) return fail(parsed.reason === "empty" ? "no-workload" : "bad-output");
  return { ok: true, lines: parsed.lines };
}
