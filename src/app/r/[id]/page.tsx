import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Results } from "@/components/Results";
import { loadReport } from "@/lib/report/load";

export const metadata: Metadata = {
  title: "A TokenTrim savings report",
  description: "How much this team could save on its LLM API bill, model by model.",
  // Shared reports are for the people they're sent to, not for search engines.
  robots: { index: false, follow: false },
};

export default function SharedReportPage({ params }: PageProps<"/r/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-12">
      <header className="flex flex-col gap-2">
        <Link href="/" className="text-sm font-medium uppercase tracking-wide text-emerald-700">
          TokenTrim
        </Link>
        <p className="text-sm text-zinc-600">A savings report someone shared with you.</p>
      </header>

      <Suspense fallback={<p className="text-zinc-700">Loading the report…</p>}>
        {params.then(({ id }) => (
          <SharedReport id={id} />
        ))}
      </Suspense>

      <section className="rounded-lg border border-zinc-300 bg-zinc-50 p-5 text-zinc-900">
        <h2 className="text-lg font-semibold">What about your own bill?</h2>
        <p className="mt-1 text-sm text-zinc-700">
          Describe your LLM workload and get the same breakdown in about 30 seconds. No login.
        </p>
        <Link
          href="/"
          className="mt-3 inline-block rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Check my LLM bill
        </Link>
      </section>
    </main>
  );
}

async function SharedReport({ id }: { id: string }) {
  const report = await loadReport(id);
  if (!report) notFound();
  const date = new Date(report.createdAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-zinc-600">Report made on {date}.</p>
      <Results result={report.result} ctaHref="/" />
    </div>
  );
}
