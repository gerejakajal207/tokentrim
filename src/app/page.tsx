import WorkloadForm from "@/components/WorkloadForm";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-6 py-12">
      <header className="flex flex-col gap-4">
        <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">
          TokenTrim
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl">
          See how much you&apos;re overpaying for AI, in 30 seconds.
        </h1>
        <p className="text-lg text-zinc-700">
          Describe your LLM workload and get a cost breakdown: cheaper models
          that still meet your quality bar, the pricing levers you&apos;re
          missing, and your potential monthly and annual savings. No login.
        </p>
      </header>

      <WorkloadForm />
    </main>
  );
}
