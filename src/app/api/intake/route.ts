import { geminiCaller } from "@/lib/intake/gemini";
import { LIMITS, upstashStore } from "@/lib/intake/limits";
import { runIntake, type IntakeFailure } from "@/lib/intake/run";

const STATUS: Record<IntakeFailure, number> = {
  disabled: 503,
  "too-long": 413,
  "empty-input": 400,
  "rate-limited": 429,
  "cap-reached": 503,
  "llm-failed": 502,
  "bad-output": 502,
  "no-workload": 422,
};

/** POST /api/intake  { text }  ->  { ok, lines } or { ok: false, reason, message } */
export async function POST(request: Request): Promise<Response> {
  let text = "";
  try {
    const body: unknown = await request.json();
    if (body && typeof body === "object" && "text" in body && typeof body.text === "string") {
      // Cut very long bodies before any work; runIntake rejects them with a message.
      text = body.text.slice(0, LIMITS.maxInputChars + 1);
    }
  } catch {
    // Not JSON: treated as empty input below.
  }

  const { LLM_API_KEY, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN } = process.env;
  // Vercel puts the visitor's IP first in x-forwarded-for.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  const result = await runIntake(text, ip, {
    enabled: process.env.AI_INTAKE_ENABLED !== "false",
    store:
      UPSTASH_REDIS_REST_URL && UPSTASH_REDIS_REST_TOKEN
        ? upstashStore(UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN)
        : null,
    callLlm: LLM_API_KEY ? geminiCaller(LLM_API_KEY) : null,
    dailyCapUsd: Number(process.env.LLM_DAILY_SPEND_CAP_USD ?? 5) || 5,
  });

  return Response.json(result, { status: result.ok ? 200 : STATUS[result.reason] });
}
