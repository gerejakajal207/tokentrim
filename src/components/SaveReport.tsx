"use client";

import { useId, useState } from "react";
import type { SaveResult } from "@/lib/report/save";
import type { Workload } from "@/lib/workload/schema";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "error"; message: string }
  | { kind: "saved"; url: string; message: string };

/** "Email me this report": saves it, emails it, and shows the share link. */
export function SaveReport({ workload }: { workload: Workload }) {
  const emailId = useId();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [copied, setCopied] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, workload }),
      });
      const body = (await res.json()) as SaveResult;
      setStatus(
        body.ok
          ? { kind: "saved", url: body.url, message: body.message }
          : { kind: "error", message: body.message },
      );
    } catch {
      setStatus({ kind: "error", message: "We couldn't reach the server. Please try again." });
    }
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // Clipboard blocked: the link is on screen to copy by hand.
    }
  }

  return (
    <section
      id="save-report"
      aria-labelledby={`${emailId}-title`}
      className="scroll-mt-6 rounded-lg border border-zinc-300 bg-white p-5 text-zinc-900"
    >
      <h3 id={`${emailId}-title`} className="text-lg font-semibold">
        Email me this report
      </h3>
      <p className="mt-1 text-sm text-zinc-700">
        Get the report in your inbox, with a link you can share with your team.
      </p>

      {status.kind === "saved" ? (
        <div role="status" className="mt-4 flex flex-col gap-3">
          <p className="text-sm text-emerald-800">{status.message}</p>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={status.url}
              className="break-all text-sm font-medium text-emerald-800 underline"
            >
              {status.url}
            </a>
            <button
              type="button"
              onClick={() => copy(status.url)}
              className="rounded-md border border-zinc-300 px-3 py-1 text-sm font-medium hover:bg-zinc-50"
            >
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-4 flex flex-col gap-2">
          <label htmlFor={emailId} className="text-sm font-medium">
            Work email
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id={emailId}
              type="email"
              required
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-w-0 flex-1 rounded-md border border-zinc-400 px-3 py-2 text-sm"
              placeholder="you@company.com"
            />
            <button
              type="submit"
              disabled={status.kind === "sending"}
              className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {status.kind === "sending" ? "Sending…" : "Email me the report"}
            </button>
          </div>
          <p className="text-xs text-zinc-600">
            We store your email and this report so we can send it and keep the share link working.
            Meterline may contact you about these savings. We won&apos;t add you to a mailing list.
          </p>
          {status.kind === "error" && (
            <p role="alert" className="text-sm text-red-700">
              {status.message}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
