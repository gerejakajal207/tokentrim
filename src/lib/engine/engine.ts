/**
 * The cost engine. Pure functions only: the same input always gives the same
 * report, with no network calls and no LLM.
 *
 * Levers are applied one after another, each on the cost left by the ones
 * before it:
 *
 *   1. downgrade  -> pick the cheapest model that meets the quality requirement
 *   2. routing    -> send an assumed share of easy requests to a small model
 *   3. caching    -> cache the repeated prefix, priced on the models from 1 and 2
 *   4. batch      -> run the requests that can wait at the batch / off-peak rate
 *   5. commitment -> Meterline's flat 20% off whatever is left
 *
 * Model choice comes first because every other lever is priced per model:
 * caching savings on a model we are about to replace are not real. Each lever's
 * saving is "cost before" minus "cost after", so the savings always add up to
 * the total and nothing is counted twice. ARCHITECTURE.md explains the order.
 */

import { getModel, modelsByProvider, type ModelPrice } from "@/lib/pricing";
import { eligibleModels, meetsRequirement, tierOf } from "@/lib/tiers";
import type {
  LeverName,
  LeverStep,
  LineResult,
  ModelOption,
  Slice,
  WorkloadLine,
  WorkloadResult,
} from "./types";

/**
 * Assumed share of requests that are easy enough for a small model.
 * We cannot measure this from a form, so we pick a cautious figure and say so
 * on the report. The other 70% stay on the recommended model.
 */
export const ROUTING_SHARE = 0.3;

/** Meterline's committed-capacity discount, as stated in the brief: flat 20% off list. */
export const COMMITMENT_DISCOUNT = 0.2;

/**
 * Cache lifetime we assume for every provider: 5 minutes, the shortest default
 * among them (Anthropic). A shorter lifetime means fewer cache hits, so this
 * understates caching savings rather than overstating them.
 */
export const CACHE_WINDOW_MINUTES = 5;

const MINUTES_PER_MONTH = 30 * 24 * 60;
const HOURS_PER_MONTH = 30 * 24;
const PER_MILLION = 1_000_000;

/**
 * Share of prefix reads that hit the cache. With traffic spread evenly, the
 * first request in each cache window writes the prefix and the rest read it.
 * Fewer than one request per window means the cache has always expired.
 */
export function cacheHitRate(requestsPerMonth: number): number {
  const windows = MINUTES_PER_MONTH / CACHE_WINDOW_MINUTES;
  const perWindow = requestsPerMonth / windows;
  return perWindow > 1 ? 1 - 1 / perWindow : 0;
}

/** Monthly cost of a line at list price on one model: no caching, no batch. */
export function listCost(line: WorkloadLine, model: ModelPrice): number {
  const perRequest =
    (line.inputTokens * model.inputPer1M +
      line.outputTokens * model.outputPer1M) /
    PER_MILLION;
  return line.requestsPerMonth * perRequest;
}

interface SliceOptions {
  caching: boolean;
  batch: boolean;
}

/** Monthly cost of one slice of a line's traffic, with the chosen levers on. */
function sliceCost(line: WorkloadLine, slice: Slice, opts: SliceOptions): number {
  const model = getModel(slice.modelId);
  const requests = line.requestsPerMonth * slice.share;
  if (requests === 0) return 0;

  const listPerRequest =
    (line.inputTokens * model.inputPer1M +
      line.outputTokens * model.outputPer1M) /
    PER_MILLION;

  let perRequest = listPerRequest;
  let storage = 0;
  if (opts.caching) {
    const prefix = line.inputTokens * line.repeatedPrefixShare;
    const rest = line.inputTokens - prefix;
    const hit = cacheHitRate(requests);
    const prefixPrice =
      hit * model.cachedInputPer1M + (1 - hit) * model.cacheWritePer1M;
    perRequest =
      (rest * model.inputPer1M +
        prefix * prefixPrice +
        line.outputTokens * model.outputPer1M) /
      PER_MILLION;
    // Gemini 3.1 Flash-Lite charges for keeping the prefix in the cache.
    storage =
      (prefix / PER_MILLION) * model.cacheStoragePer1MPerHour * HOURS_PER_MONTH;
  }

  let deferredPerRequest = perRequest;
  if (opts.batch) {
    const discount = 1 - model.deferredDiscount;
    deferredPerRequest = model.deferredStacksWithCache
      ? perRequest * discount
      : // Groq: batch tokens are billed at the batch rate with no cache discount,
        // so a waiting request pays whichever of the two is cheaper.
        Math.min(perRequest, listPerRequest * discount);
  }

  const deferred = line.deferrableShare;
  return (
    requests * ((1 - deferred) * perRequest + deferred * deferredPerRequest) +
    storage
  );
}

function totalCost(line: WorkloadLine, slices: Slice[], opts: SliceOptions[]): number {
  return slices.reduce((sum, s, i) => sum + sliceCost(line, s, opts[i]), 0);
}

function step(
  lever: LeverName,
  costBefore: number,
  costAfter: number,
  note: string,
): LeverStep {
  const applied = costAfter < costBefore;
  return {
    lever,
    applied,
    costBefore,
    costAfter: applied ? costAfter : costBefore,
    saving: applied ? costBefore - costAfter : 0,
    note,
  };
}

function checkLine(line: WorkloadLine): void {
  getModel(line.modelId); // throws on an unknown model
  const counts = {
    requestsPerMonth: line.requestsPerMonth,
    inputTokens: line.inputTokens,
    outputTokens: line.outputTokens,
  };
  for (const [name, value] of Object.entries(counts)) {
    if (!Number.isFinite(value) || value < 0) {
      throw new Error(`${name} must be a number of 0 or more, got ${value}`);
    }
  }
  const shares = {
    repeatedPrefixShare: line.repeatedPrefixShare,
    deferrableShare: line.deferrableShare,
  };
  for (const [name, value] of Object.entries(shares)) {
    if (!Number.isFinite(value) || value < 0 || value > 1) {
      throw new Error(`${name} must be between 0 and 1, got ${value}`);
    }
  }
}

const percent = (x: number) => `${Math.round(x * 100)}%`;

/** Runs all five levers on one workload line. */
export function calculateLine(line: WorkloadLine): LineResult {
  checkLine(line);
  const current = getModel(line.modelId);
  const currentCost = listCost(line, current);

  // The cheapest models that meet the requirement, at list price for this line.
  const ranked: ModelOption[] = eligibleModels(line.task, line.requirement)
    .map((id) => getModel(id))
    .map((m) => ({
      modelId: m.id,
      name: m.name,
      tier: tierOf(m.id, line.task),
      monthlyCost: listCost(line, m),
    }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost);

  // 1. Downgrade: move to the cheapest eligible model, only if it costs less.
  const cheapest = ranked[0];
  const downgrade = cheapest.monthlyCost < currentCost;
  const recommended = downgrade ? getModel(cheapest.modelId) : current;
  const afterDowngrade = listCost(line, recommended);
  const downgradeStep = step(
    "downgrade",
    currentCost,
    afterDowngrade,
    downgrade
      ? `Switch to ${recommended.name}, the cheapest model that is tier ${tierOf(recommended.id, line.task)} for ${line.task}.`
      : current.legacy
        ? `${current.name} is an older model with no quality tier, and it already costs less than every current model that meets the requirement.`
        : `${current.name} is already the cheapest model that meets the requirement.`,
  );

  // 2. Routing: easy requests go to the same provider's smallest model.
  const small = modelsByProvider(recommended.provider).find(
    (m) => m.tier === "small",
  );
  let slices: Slice[] = [{ modelId: recommended.id, share: 1 }];
  if (small && small.id !== recommended.id) {
    const routed: Slice[] = [
      { modelId: recommended.id, share: 1 - ROUTING_SHARE },
      { modelId: small.id, share: ROUTING_SHARE },
    ];
    const off = { caching: false, batch: false };
    if (totalCost(line, routed, [off, off]) < afterDowngrade) slices = routed;
  }
  const routing = slices.length > 1;
  const noLevers = slices.map(() => ({ caching: false, batch: false }));
  const afterRouting = totalCost(line, slices, noLevers);
  const routingStep = step(
    "routing",
    afterDowngrade,
    afterRouting,
    routing
      ? `Send an assumed ${percent(ROUTING_SHARE)} of easy requests to ${small!.name}.`
      : `No cheaper small model from ${recommended.name}'s provider to route to.`,
  );

  // 3. Caching, per slice, on the models chosen above. Kept only where it saves.
  const withCache = slices.map((s) => {
    const on = sliceCost(line, s, { caching: true, batch: false });
    const off = sliceCost(line, s, { caching: false, batch: false });
    return on < off;
  });
  const cacheOpts = withCache.map((caching) => ({ caching, batch: false }));
  const afterCaching = totalCost(line, slices, cacheOpts);
  const cachingStep = step(
    "caching",
    afterRouting,
    afterCaching,
    line.repeatedPrefixShare === 0
      ? "No repeated prefix to cache."
      : withCache.some(Boolean)
        ? `Cache the repeated ${percent(line.repeatedPrefixShare)} of each prompt.`
        : "Too few requests per cache window for caching to pay off.",
  );

  // 4. Batch / off-peak for the share of requests that can wait.
  const batchOpts = withCache.map((caching) => ({ caching, batch: true }));
  const afterBatch = totalCost(line, slices, batchOpts);
  const batchStep = step(
    "batch",
    afterCaching,
    afterBatch,
    line.deferrableShare === 0
      ? "No requests can wait, so no batch discount."
      : `Run the ${percent(line.deferrableShare)} of requests that can wait at the batch or off-peak rate.`,
  );

  // 5. Meterline's commitment discount on whatever is left.
  const committedCost = afterBatch * (1 - COMMITMENT_DISCOUNT);
  const commitmentStep = step(
    "commitment",
    afterBatch,
    committedCost,
    `Meterline committed capacity: an assumed flat ${percent(COMMITMENT_DISCOUNT)} off list price.`,
  );

  const levers = [downgradeStep, routingStep, cachingStep, batchStep, commitmentStep];
  const usedNotes = levers
    .filter((l) => l.applied && l.lever !== "commitment")
    .map((l) => l.note);

  return {
    line,
    currentCost,
    currentMeetsRequirement: current.legacy
      ? null
      : meetsRequirement(current.id, line.task, line.requirement),
    recommendedModelId: recommended.id,
    slices,
    levers,
    optimisedCost: afterBatch,
    committedCost,
    options: ranked.slice(0, 3),
    reason:
      usedNotes.length > 0
        ? usedNotes.join(" ")
        : "This line is already efficient: no lever lowers its cost.",
  };
}

/** Runs the engine on every line and adds up the totals. */
export function calculateWorkload(lines: WorkloadLine[]): WorkloadResult {
  const results = lines.map(calculateLine);
  const sum = (pick: (r: LineResult) => number) =>
    results.reduce((total, r) => total + pick(r), 0);

  const leverTotals: Record<LeverName, number> = {
    downgrade: 0,
    routing: 0,
    caching: 0,
    batch: 0,
    commitment: 0,
  };
  for (const r of results) {
    for (const l of r.levers) leverTotals[l.lever] += l.saving;
  }

  const currentCost = sum((r) => r.currentCost);
  const optimisedCost = sum((r) => r.optimisedCost);
  const monthlySaving = currentCost - optimisedCost;
  return {
    lines: results,
    currentCost,
    optimisedCost,
    committedCost: sum((r) => r.committedCost),
    monthlySaving,
    annualSaving: monthlySaving * 12,
    leverTotals,
  };
}
