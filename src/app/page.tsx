// Day 3 placeholder landing page. The real workload form and results
// page replace this over the next days (see BUILD_LOG.md).
export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-6 px-6 py-16">
      <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">
        TokenTrim
      </p>
      <h1 className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl">
        See how much you&apos;re overpaying for AI, in 30 seconds.
      </h1>
      <p className="text-lg text-zinc-700">
        Describe your LLM workload and get a cost breakdown: cheaper models
        that still meet your quality bar, the pricing levers you&apos;re
        missing, and your potential monthly and annual savings.
      </p>
      <p className="text-sm text-zinc-600">Coming soon. No login required.</p>
    </main>
  );
}
