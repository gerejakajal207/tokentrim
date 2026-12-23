"use client";

import { useEffect, useId, useRef, useState } from "react";
import { calculateWorkload, type WorkloadResult } from "@/lib/engine";
import { LEGACY_MODELS, modelsByProvider, type Provider } from "@/lib/pricing";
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
import type { IntakeResult } from "@/lib/intake/run";
import { Results } from "./Results";
import { SaveReport } from "./SaveReport";
import type { Workload } from "@/lib/workload/schema";
import { PROVIDER_LABELS, REQUIREMENT_LABELS, TASK_LABELS } from "@/lib/workload/labels";

const PROVIDERS = Object.keys(PROVIDER_LABELS) as Provider[];

export default function WorkloadForm() {
  const [lines, setLines] = useState<DraftLine[]>(() => [emptyLine()]);
  const [errors, setErrors] = useState<LineErrors[]>([]);
  const [result, setResult] = useState<WorkloadResult | null>(null);
  /** The checked workload behind `result`, sent to the server if the user saves the report. */
  const [workload, setWorkload] = useState<Workload | null>(null);
  const resultsRef = useRef<HTMLElement>(null);
  const [restored, setRestored] = useState(false);
  /** Per line, the fields the AI guessed. Cleared field by field as the user edits. */
  const [inferred, setInferred] = useState<DraftField[][]>([]);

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
    setInferred((current) =>
      current.map((fields, i) => (i === index ? fields.filter((f) => f !== field) : fields)),
    );
    setResult(null);
  }

  /** Replaces the form with the lines the AI extracted, for the user to review. */
  function fillFromIntake(filled: { draft: DraftLine; inferred: DraftField[] }[]) {
    setLines(filled.map((l) => l.draft));
    setInferred(filled.map((l) => l.inferred));
    setErrors([]);
    setResult(null);
  }

  function addLine() {
    setLines((current) => [...current, emptyLine()]);
    setResult(null);
  }

  function removeLine(index: number) {
    setLines((current) => current.filter((_, i) => i !== index));
    setErrors((current) => current.filter((_, i) => i !== index));
    setInferred((current) => current.filter((_, i) => i !== index));
    setResult(null);
  }

  function reset() {
    setLines([emptyLine()]);
    setErrors([]);
    setInferred([]);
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
    setWorkload({ lines: checked.lines });
    setResult(calculateWorkload(checked.lines));
  }

  // Bring the report into view (and give it focus for screen readers) when it appears.
  useEffect(() => {
    if (result) resultsRef.current?.focus();
  }, [result]);

  const errorCount = errors.reduce((n, e) => n + Object.keys(e).length, 0);

  const guessedCount = inferred.reduce((n, fields) => n + fields.length, 0);

  return (
    <div className="flex flex-col gap-8">
      <IntakeBox onFill={fillFromIntake} />
      <form onSubmit={calculate} noValidate className="flex flex-col gap-6">
        {guessedCount > 0 && (
          <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            We filled in the form from your description. Fields marked{" "}
            <span className="font-semibold">guessed</span> are our estimates: check them, then press
            Calculate savings.
          </p>
        )}
        {errorCount > 0 && (
          <p
            role="alert"
            className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800"
          >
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
            guessed={inferred[index] ?? []}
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

      </form>
      {result && (
        <section ref={resultsRef} aria-live="polite" tabIndex={-1} className="outline-none">
          <Results result={result} />
        </section>
      )}
      {result && workload && <SaveReport key={JSON.stringify(workload)} workload={workload} />}
    </div>
  );
}

/** The plain-English box. On success it fills the form; on any failure it explains and leaves the form as is. */
function IntakeBox({
  onFill,
}: {
  onFill: (lines: { draft: DraftLine; inferred: DraftField[] }[]) => void;
}) {
  const id = useId();
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const MAX = 2000;

  async function submit() {
    setStatus("loading");
    setMessage(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = (await res.json()) as IntakeResult;
      if (data.ok) {
        onFill(data.lines);
        setMessage({
          kind: "ok",
          text: `Found ${data.lines.length} workload${data.lines.length === 1 ? "" : "s"}. Review the form below.`,
        });
      } else {
        setMessage({ kind: "error", text: data.message });
      }
    } catch {
      setMessage({
        kind: "error",
        text: "We couldn't reach the AI helper. Please fill in the form below.",
      });
    } finally {
      setStatus("idle");
    }
  }

  return (
    <section className="flex flex-col gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-4">
      <label htmlFor={id} className="font-semibold text-zinc-900">
        Describe your workload in your own words
      </label>
      <p className="text-sm text-zinc-700">
        For example: &ldquo;Support bot on GPT-4-class models, about 40k chats a month, long system
        prompt, and a nightly job that tags 200k tickets.&rdquo; We&apos;ll fill in the form for you
        to check. Or skip this and fill in the form yourself.
      </p>
      <textarea
        id={id}
        rows={3}
        maxLength={MAX}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900"
      />
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={status === "loading" || text.trim().length === 0}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-700 disabled:opacity-50"
        >
          {status === "loading" ? "Reading your description…" : "Fill in the form for me"}
        </button>
        <span className="text-xs text-zinc-600">
          {text.length.toLocaleString("en-US")} / {MAX.toLocaleString("en-US")} characters
        </span>
      </div>
      <p
        role="status"
        className={message?.kind === "error" ? "text-sm text-red-700" : "text-sm text-emerald-800"}
      >
        {message?.text}
      </p>
    </section>
  );
}

interface LineFieldsProps {
  index: number;
  line: DraftLine;
  errors: LineErrors;
  /** Fields the AI estimated, shown with a "guessed" badge. */
  guessed: DraftField[];
  canRemove: boolean;
  onChange: (field: DraftField, value: string) => void;
  onRemove: () => void;
}

function LineFields({
  index,
  line,
  errors,
  guessed,
  canRemove,
  onChange,
  onRemove,
}: LineFieldsProps) {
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
        {guessed.includes(name) && (
          <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-900">
            guessed
          </span>
        )}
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
            <optgroup label="Older models (never recommended)">
              {LEGACY_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </optgroup>
          </select>,
        )}

        {field(
          "requestsPerMonth",
          "Requests per month",
          numberInput("requestsPerMonth", "e.g. 40,000"),
        )}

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
        {field(
          "outputTokens",
          "Average output tokens per request",
          numberInput("outputTokens", "e.g. 300"),
        )}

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
