/**
 * Loads a saved report for the public share page and its Open Graph image.
 * A saved report never changes, so the result is cached ("use cache").
 */

import { isReportId, supabaseStore, type PublicReport } from "./store";

export async function loadReport(id: string): Promise<PublicReport | null> {
  "use cache";
  if (!isReportId(id)) return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return supabaseStore(url, key).get(id);
}
