/**
 * The results page body. It only displays numbers the engine already worked
 * out, with no state or effects, so the same component can render in the form
 * (after "Calculate savings") and on the public share page.
 */

import type { LineResult, WorkloadResult } from "@/lib/engine";
import { formatCost } from "@/lib/format";
import { getModel } from "@/lib/pricing";
import {
  HONEST_THRESHOLD,
  METERLINE_CTA_THRESHOLD,
  leverBars,
  percentSaved,
  verdictFor,
} from "@/lib/report/summary";
import { REQUIREMENT_LABELS, TASK_LABELS } from "@/lib/workload/labels";

interface ResultsProps {
  result: WorkloadResult;
  /** Where the Meterline call to action points (the save-report form on the main page). */
  ctaHref?: string;
}

export function Results({ result, ctaHref = "#save-report" }: ResultsProps) {
  const verdict = verdictFor(result);
  return (
    <div className="flex flex-col gap-8 text-zinc-900">
      <Headline result={result} />

      {verdict === "meterline" && (
        <section className="rounded-lg border border-emerald-300 bg-emerald-50 p-5">
          <h3 className="text-lg font-semibold">
            You could save {formatCost(result.monthlySaving)} a month.
          </h3>
          <p className="mt-1 text-sm text-zinc-800">
            Savings above {formatCost(METERLINE_CTA_THRESHOLD)}/month are worth a proper look.
            Meterline&apos;s committed-capacity pricing could take about another{" "}
            {formatCost(result.optimisedCost - result.committedCost)} a month off, assuming a 20%
            discount.
          </p>
          <a
            href={ctaHref}
            className="mt-3 inline-block rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Talk to Meterline about these savings
          </a>
        </section>
      )}

      {verdict === "already-efficient" && (
        <section className="rounded-lg border border-zinc-300 bg-zinc-50 p-5">
          <h3 className="text-lg font-semibold">You&apos;re already running efficiently.</h3>
          <p className="mt-1 text-sm text-zinc-800">
            We found {formatCost(result.monthlySaving)} a month in savings, under{" "}
            {formatCost(HONEST_THRESHOLD)}. That&apos;s probably not worth the time it takes to
            switch models and re-test your prompts. We&apos;d leave things as they are.
          </p>
        </section>
      )}

      <LeverChart result={result} />

      <section>
        <h3 className="text-lg font-semibold">Workload by workload</h3>
        <div className="mt-3 flex flex-col gap-4">
          {result.lines.map((line, i) => (
            <LineCard key={i} index={i} line={line} />
          ))}
        </div>
      </section>

      <p className="text-xs text-zinc-600">
        Prices are list prices from each provider&apos;s official pricing page. Routing assumes 30%
        of requests are easy enough for a small model; caching assumes a 5-minute cache. Quality
        tiers come from public Arena leaderboards. Test any switch on your own prompts first.
      </p>
    </div>
  );
}

function Headline({ result }: { result: WorkloadResult }) {
  const stats = [
    { label: "You pay today", value: `${formatCost(result.currentCost)}/mo` },
    { label: "After optimising", value: `${formatCost(result.optimisedCost)}/mo` },
    {
      label: "You save",
      value: `${formatCost(result.monthlySaving)}/mo`,
      note: `${percentSaved(result.currentCost, result.optimisedCost)} less`,
    },
    { label: "Per year", value: formatCost(result.annualSaving) },
  ];
  return (
    <section>
      <h2 className="text-2xl font-bold tracking-tight">Your savings report</h2>
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border border-zinc-200 bg-white p-4">
            <dt className="text-xs font-medium text-zinc-600">{s.label}</dt>
            <dd className="mt-1 text-xl font-bold">{s.value}</dd>
            {s.note && <dd className="text-xs text-emerald-800">{s.note}</dd>}
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Horizontal bars: how much each lever saves, as a share of today's bill. */
function LeverChart({ result }: { result: WorkloadResult }) {
  const bars = leverBars(result);
  const biggest = Math.max(...bars.map((b) => b.saving), 0);
  return (
    <section>
      <h3 className="text-lg font-semibold">Where the savings come from</h3>
      <p className="text-sm text-zinc-700">
        Each lever is applied after the one above it, so the savings add up without counting
        anything twice.
      </p>
      <ul className="mt-3 flex flex-col gap-2">
        {bars.map((b) => (
          <li
            key={b.lever}
            className="grid grid-cols-[minmax(0,12rem)_1fr_auto] items-center gap-3"
          >
            <span className="text-sm text-zinc-800">{b.label}</span>
            <span className="h-4 rounded bg-zinc-100" aria-hidden="true">
              <span
                className={`block h-4 rounded ${b.lever === "commitment" ? "bg-emerald-400" : "bg-emerald-700"}`}
                style={{ width: biggest > 0 ? `${(b.saving / biggest) * 100}%` : "0%" }}
              />
            </span>
            <span className="text-right text-sm font-medium tabular-nums">
              {formatCost(b.saving)}
              <span className="ml-1 text-xs font-normal text-zinc-600">
                ({Math.round(b.shareOfToday * 100)}%)
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-zinc-600">
        The Meterline commitment is shown separately and isn&apos;t included in &ldquo;After
        optimising&rdquo;.
      </p>
    </section>
  );
}

function LineCard({ index, line }: { index: number; line: LineResult }) {
  const current = getModel(line.line.modelId);
  const recommended = getModel(line.recommendedModelId);
  const switched = recommended.id !== current.id;
  const saving = line.currentCost - line.optimisedCost;
  const title = line.line.label?.trim() || `Workload ${index + 1}`;

  return (
    <article className="rounded-lg border border-zinc-200 bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-semibold">{title}</h4>
        <p className="text-sm text-zinc-700">
          {TASK_LABELS[line.line.task]} · {REQUIREMENT_LABELS[line.line.requirement]}
        </p>
      </div>

      <p className="mt-2 text-base">
        {current.name}
        {switched && (
          <>
            {" "}
            <span aria-label="moves to">→</span> <strong>{recommended.name}</strong>
          </>
        )}
        {line.slices.length > 1 && (
          <span className="text-sm text-zinc-700">
            {" "}
            (+ {Math.round(line.slices[1].share * 100)}% of requests on{" "}
            {getModel(line.slices[1].modelId).name})
          </span>
        )}
      </p>
      <p className="mt-1 text-sm">
        {formatCost(line.currentCost)}/mo → <strong>{formatCost(line.optimisedCost)}/mo</strong>
        {saving > 0 && (
          <span className="text-emerald-800">
            {" "}
            · saves {formatCost(saving)}/mo ({percentSaved(line.currentCost, line.optimisedCost)})
          </span>
        )}
      </p>
      <p className="mt-2 text-sm text-zinc-800">{line.reason}</p>

      {line.currentMeetsRequirement === false && (
        <p className="mt-2 rounded bg-amber-50 p-2 text-sm text-amber-900">
          Heads up: {current.name} is below the quality level you asked for on this task, so the
          suggestion may cost more per request but meet your bar.
        </p>
      )}
      {line.currentMeetsRequirement === null && (
        <p className="mt-2 text-sm text-zinc-700">
          {current.name} is an older model, so we don&apos;t have a quality tier for it. The
          suggestions below are current models that meet your bar.
        </p>
      )}

      {line.options.length > 0 && (
        <div className="mt-3">
          <p className="text-sm font-medium">Cheapest models that meet your quality bar</p>
          <table className="mt-1 w-full text-left text-sm">
            <thead>
              <tr className="text-xs text-zinc-600">
                <th scope="col" className="py-1 font-medium">
                  Model
                </th>
                <th scope="col" className="py-1 font-medium">
                  Quality tier
                </th>
                <th scope="col" className="py-1 text-right font-medium">
                  List price / month
                </th>
              </tr>
            </thead>
            <tbody>
              {line.options.map((o) => (
                <tr key={o.modelId} className="border-t border-zinc-100">
                  <td className="py-1">{o.name}</td>
                  <td className="py-1">Tier {o.tier}</td>
                  <td className="py-1 text-right tabular-nums">{formatCost(o.monthlyCost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
}
