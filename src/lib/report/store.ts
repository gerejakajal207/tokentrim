/**
 * Saved reports in Supabase (Postgres), over its REST API so we need no extra
 * dependency. The table is in supabase/migrations/0001_reports.sql. Row Level
 * Security is on with no policies, so only the server's secret key can read
 * or write; the browser never talks to Supabase directly.
 */

import type { WorkloadResult } from "@/lib/engine";
import type { Workload } from "@/lib/workload/schema";
import type { Verdict } from "./summary";

export interface NewReport {
  email: string;
  workload: Workload;
  result: WorkloadResult;
  verdict: Verdict;
}

/** What the public share page may see: never the email address. */
export interface PublicReport {
  id: string;
  createdAt: string;
  result: WorkloadResult;
}

export interface ReportStore {
  insert(report: NewReport): Promise<string>;
  get(id: string): Promise<PublicReport | null>;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isReportId(id: string): boolean {
  return UUID.test(id);
}

export function supabaseStore(url: string, secretKey: string): ReportStore {
  const base = `${url.replace(/\/+$/, "")}/rest/v1/reports`;
  const headers = {
    apikey: secretKey,
    Authorization: `Bearer ${secretKey}`,
    "Content-Type": "application/json",
  };

  return {
    async insert(report) {
      const res = await fetch(`${base}?select=id`, {
        method: "POST",
        headers: { ...headers, Prefer: "return=representation" },
        body: JSON.stringify({
          email: report.email,
          workload: report.workload,
          result: report.result,
          monthly_saving: Math.round(report.result.monthlySaving * 100) / 100,
          verdict: report.verdict,
        }),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`Supabase insert failed: ${res.status}`);
      const rows = (await res.json()) as { id: string }[];
      if (!rows[0]?.id) throw new Error("Supabase insert returned no id");
      return rows[0].id;
    },

    async get(id) {
      if (!isReportId(id)) return null;
      // Select only the columns the public page needs; the email stays in the table.
      const res = await fetch(`${base}?id=eq.${id}&select=id,created_at,result`, {
        headers,
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`Supabase read failed: ${res.status}`);
      const rows = (await res.json()) as {
        id: string;
        created_at: string;
        result: WorkloadResult;
      }[];
      const row = rows[0];
      return row ? { id: row.id, createdAt: row.created_at, result: row.result } : null;
    },
  };
}

/** For tests: keeps rows in memory. */
export function memoryReportStore(): ReportStore & { rows: Map<string, NewReport> } {
  const rows = new Map<string, NewReport>();
  return {
    rows,
    async insert(report) {
      const id = crypto.randomUUID();
      rows.set(id, report);
      return id;
    },
    async get(id) {
      const row = rows.get(id);
      return row ? { id, createdAt: new Date(0).toISOString(), result: row.result } : null;
    },
  };
}
