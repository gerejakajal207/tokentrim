import { upstashStore } from "@/lib/intake/limits";
import { resendSender } from "@/lib/report/email";
import { saveReport, type SaveFailure } from "@/lib/report/save";
import { supabaseStore } from "@/lib/report/store";

const STATUS: Record<SaveFailure, number> = {
  disabled: 503,
  invalid: 400,
  "rate-limited": 429,
  "save-failed": 502,
};

/** POST /api/reports  { email, workload }  ->  { ok, id, url, emailed, message } */
export async function POST(request: Request): Promise<Response> {
  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    // Not JSON: rejected as invalid below.
  }

  const env = process.env;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  const result = await saveReport(body, ip, {
    reports:
      env.NEXT_PUBLIC_SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY
        ? supabaseStore(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY)
        : null,
    counters:
      env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
        ? upstashStore(env.UPSTASH_REDIS_REST_URL, env.UPSTASH_REDIS_REST_TOKEN)
        : null,
    sendEmail:
      env.RESEND_API_KEY && env.EMAIL_FROM
        ? resendSender(env.RESEND_API_KEY, env.EMAIL_FROM)
        : null,
    siteUrl: new URL(request.url).origin,
  });

  return Response.json(result, { status: result.ok ? 200 : STATUS[result.reason] });
}
