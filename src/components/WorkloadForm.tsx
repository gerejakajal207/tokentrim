"use client";

import { useEffect, useId, useState } from "react";
import { calculateWorkload, type WorkloadResult } from "@/lib/engine";
import { formatUSD } from "@/lib/format";
import { modelsByProvider, type Provider } from "@/lib/pricing";
import type { QualityRequirement, TaskType } from "@/lib/tiers";
import {
  MAX_LINES,
  STORAGE_KEY,
  draftsToWorkload,
  emptyLine,
  parseSavedDrafts,
  type DraftField,
  type DraftLine,
  type LineErrors,
} from "@/lib/workload/draft";
import {
  PROVIDER_LABELS,
  REQUIREMENT_LABELS,
  TASK_LABELS,
} from "@/lib/workload/labels";

const PROVIDERS = Object.keys(PROVIDER_LABELS) as Provider[];

export default function WorkloadForm() {
  const [lines, setLines] = useState<DraftLine[]>(() => [emptyLine()]);
  const [errors, setErrors] = useState<LineErrors[]>([]);
  const [result, setResult] = useState<WorkloadResult | null>(null);
  const [restored, setRestored] = useState(false);

  // Restore the saved form once, after the page has loaded in the browser.
  // (localStorage doesn't exist on the server, so it can't be read during render.)
  useEffect(() => {
    const saved = parseSavedDrafts(window.localStorage.getItem(STORAGE_KEY));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from browser storage
    if (saved) setLines(saved);
    setRestored(true);
  }, []);

  // Save on every change, but only after restoring, so the empty first render
  // never overwrites what the user saved last time.
  useEffect(() => {
    if (restored) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, restored]);

  function update(index: number, field: DraftField, value: string) {
    setLines((current) =>
      current.map((line, i) => (i === index ? { ...line, [field]: value } : line)),
    );
    setResult(null);
  }

  function addLine() {
    setLines((current) => [...current, emptyLine()]);
    setResult(null);
  }

  function removeLine(index: number) {
    setLines((current) => current.filter((_, i) => i !== index));
    setErrors((current) => current.filter((_, i) => i !== index));
    setResult(null);
  }

  function reset() {
    setLines([emptyLine()]);
    setErrors([]);
    setResult(null);
  }

  function calculate(event: React.FormEvent) {
    event.preventDefault();
    const checked = draftsToWorkload(lines);
    if (!checked.ok) {
      setErrors(checked.errors);
      setResult(null);
      return;
    }
    setErrors([]);
    setResult(calculateWorkload(checked.lines));
  }

  const errorCount = errors.reduce((n, e) => n + Object.keys(e).length, 0);

  return (
    <form onSubmit={calculate} noValidate className="flex flex-col gap-6">
      {errorCount > 0 && (
        <p role="alert" className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          {errorCount === 1 ? "1 field needs" : `${errorCount} fields need`} fixing before we can
          calculate. They are marked below.
        </p>
      )}

      {lines.map((line, index) => (
        <LineFields
          key={index}
          index={index}
          line={line}
          errors={errors[index] ?? {}}
          canRemove={lines.length > 1}
          onChange={(field, value) => update(index, field, value)}
          onRemove={() => removeLine(index)}
        />
      ))}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={addLine}
          disabled={lines.length >= MAX_LINES}
          className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-50"
        >
          + Add another workload
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded-md px-4 py-2 text-sm font-medium text-zinc-700 underline-offset-2 hover:underline"
        >
          Start over
        </button>
        <button
          type="submit"
          className="ml-auto rounded-md bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Calculate savings
        </button>
      </div>

      {result && (
        <section aria-live="polite" className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-zinc-900">
          {/* Placeholder until the full results page (Day 6). */}
          <h2 className="font-semibold">Quick result</h2>
          <p className="mt-1 text-sm">
            Today: <strong>{formatUSD(result.currentCost)}/month</strong>. Optimised:{" "}
            <strong>{formatUSD(result.optimisedCost)}/month</strong>. That&apos;s{" "}
            <strong>{formatUSD(result.annualSaving)}</strong> a year.
          </p>
        </section>
      )}
    </form>
  );
}

interface LineFieldsProps {
  index: number;
  line: DraftLine;
  errors: LineErrors;
  canRemove: boolean;
  onChange: (field: DraftField, value: string) => void;
  onRemove: () => void;
}

function LineFields({ index, line, errors, canRemove, onChange, onRemove }: LineFieldsProps) {
  const id = useId();
  const fieldId = (field: DraftField) => `${id}-${field}`;

  /** Props shared by every input: label link, error state and error text link. */
  const a11y = (field: DraftField) => ({
    id: fieldId(field),
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${fieldId(field)}-error` : undefined,
  });

  const inputClass =
    "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 aria-[invalid=true]:border-red-500";

  const field = (name: DraftField, label: string, control: React.ReactNode, hint?: string) => (
    <div className="flex flex-col gap-1">
      <label htmlFor={fieldId(name)} className="text-sm font-medium text-zinc-800">
        {label}
      </label>
      {control}
      {hint && !errors[name] && <p className="text-xs text-zinc-600">{hint}</p>}
      {errors[name] && (
        <p id={`${fieldId(name)}-error`} className="text-xs text-red-700">
          {errors[name]}
        </p>
      )}
    </div>
  );

  const numberInput = (name: DraftField, placeholder: string) => (
    <input
      {...a11y(name)}
      type="text"
      inputMode="numeric"
      placeholder={placeholder}
      value={line[name]}
      onChange={(e) => onChange(name, e.target.value)}
      className={inputClass}
    />
  );

  return (
    <fieldset className="rounded-lg border border-zinc-200 p-4">
      <legend className="px-1 text-sm font-semibold text-zinc-900">
        Workload {index + 1}
        {line.label.trim() && `: ${line.label.trim()}`}
      </legend>

      <div className="grid gap-4 sm:grid-cols-2">
        {field(
          "label",
          "Name (optional)",
          <input
            {...a11y("label")}
            type="text"
            placeholder="e.g. Support bot"
            maxLength={60}
            value={line.label}
            onChange={(e) => onChange("label", e.target.value)}
            className={inputClass}
          />,
        )}

        {field(
          "modelId",
          "Model you use today",
          <select
            {...a11y("modelId")}
            value={line.modelId}
            onChange={(e) => onChange("modelId", e.target.value)}
            className={inputClass}
          >
            {PROVIDERS.map((provider) => (
              <optgroup key={provider} label={PROVIDER_LABELS[provider]}>
                {modelsByProvider(provider).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>,
        )}

        {field("requestsPerMonth", "Requests per month", numberInput("requestsPerMonth", "e.g. 40,000"))}

        {field(
          "task",
          "Task type",
          <select
            {...a11y("task")}
            value={line.task}
            onChange={(e) => onChange("task", e.target.value as TaskType)}
            className={inputClass}
          >
            {Object.entries(TASK_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>,
        )}

        {field(
          "inputTokens",
          "Average input tokens per request",
          numberInput("inputTokens", "e.g. 2,000"),
          "Roughly 4 characters of English = 1 token.",
        )}
        {field("outputTokens", "Average output tokens per request", numberInput("outputTokens", "e.g. 300"))}

        {field(
          "requirement",
          "Quality you need",
          <select
            {...a11y("requirement")}
            value={line.requirement}
            onChange={(e) => onChange("requirement", e.target.value as QualityRequirement)}
            className={inputClass}
          >
            {Object.entries(REQUIREMENT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>,
        )}

        {field(
          "repeatedPrefixPercent",
          "% of each prompt that repeats",
          numberInput("repeatedPrefixPercent", "0–100"),
          "System prompt or shared context sent with every request. Used for caching.",
        )}

        {field(
          "deferrablePercent",
          "% of requests that can wait up to 24h",
          numberInput("deferrablePercent", "0–100"),
          "Nightly jobs, backfills, reports. Used for batch pricing.",
        )}
      </div>

      {canRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="mt-4 text-sm font-medium text-red-700 underline-offset-2 hover:underline"
        >
          Remove workload {index + 1}
        </button>
      )}
    </fieldset>
  );
}
