/**
 * The report email, and sending it with Resend's REST API. The email is short
 * on purpose: the headline numbers, one line per workload line, and the share
 * link for the full report.
 */

import type { WorkloadResult } from "@/lib/engine";
import { formatCost } from "@/lib/format";
import { getModel } from "@/lib/pricing";
import { percentSaved, verdictFor } from "./summary";

export interface ReportEmail {
  subject: string;
  html: string;
  text: string;
}

const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

export function buildReportEmail(result: WorkloadResult, link: string): ReportEmail {
  const saving = formatCost(result.monthlySaving);
  const verdict = verdictFor(result);
  const subject =
    verdict === "already-efficient"
      ? "Your TokenTrim report: you're already running efficiently"
      : `Your TokenTrim report: save ${saving} a month on your LLM bill`;

  const summary = [
    `Today: ${formatCost(result.currentCost)}/month`,
    `After optimising: ${formatCost(result.optimisedCost)}/month`,
    `You save: ${saving}/month (${percentSaved(result.currentCost, result.optimisedCost)} less), ${formatCost(result.annualSaving)} a year`,
  ];
  const lines = result.lines.map((l) => {
    const label = l.line.label ? `${l.line.label}: ` : "";
    const from = getModel(l.line.modelId).name;
    const to = getModel(l.recommendedModelId).name;
    const move = from === to ? `stay on ${from}` : `${from} → ${to}`;
    return `${label}${move}, ${formatCost(l.currentCost)} → ${formatCost(l.optimisedCost)}/month`;
  });
  const footer =
    "Estimates use public list prices and the assumptions shown in the full report. Test any model switch on your own prompts first.";

  const text = [
    "Your TokenTrim savings report",
    "",
    ...summary,
    "",
    ...lines.map((l) => `- ${l}`),
    "",
    `Full report: ${link}`,
    "",
    footer,
  ].join("\n");

  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#18181b;line-height:1.5;max-width:560px">
<h1 style="font-size:20px">Your TokenTrim savings report</h1>
<p>${summary.map(escapeHtml).join("<br>")}</p>
<ul>${lines.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>
<p><a href="${escapeHtml(link)}" style="background:#047857;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none;display:inline-block">See the full report</a></p>
<p style="font-size:12px;color:#52525b">${escapeHtml(footer)}</p>
</body></html>`;

  return { subject, html, text };
}

export type SendEmail = (to: string, email: ReportEmail, idempotencyKey: string) => Promise<void>;

export function resendSender(apiKey: string, from: string): SendEmail {
  return async (to, email, idempotencyKey) => {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        // Resend drops a repeat with the same key, so a retry never sends twice.
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify({ from, to: [to], ...email }),
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Resend error ${res.status}`);
  };
}
