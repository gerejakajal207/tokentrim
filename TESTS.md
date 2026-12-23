# Tests

All tests use [Vitest](https://vitest.dev) and run in CI on every push to `main` (see `.github/workflows/ci.yml`).

## How to run

```bash
npm install
npm test             # run all tests once
npm run test:watch   # re-run on file changes
npx vitest run src/lib/format.test.ts   # run one file
```

## Test list

The brief requires at least 8 tests: 5+ on the cost engine (including one proving levers aren't double-counted) and 2+ on validating LLM output.

| # | File | Test | What it covers |
| --- | --- | --- | --- |
| 1 | `src/lib/format.test.ts` | rounds to whole dollars and adds thousands separators | `formatUSD` output format |
| 2 | `src/lib/format.test.ts` | formats zero | `formatUSD` edge case |
| 3 | `src/lib/format.test.ts` | rejects NaN and Infinity instead of printing them | `formatUSD` refuses bad numbers |
| 4 | `src/lib/format.test.ts` | multiplies a monthly amount by 12 | `toAnnual` |
| 5 | `src/app/api/health/route.test.ts` | responds 200 with { status: 'ok' } as JSON | `GET /api/health` health-check route |
| 6 | `src/lib/pricing.test.ts` | has positive, finite input and output prices for every model | price table: no zero, negative or NaN prices |
| 7 | `src/lib/pricing.test.ts` | prices cached input below normal input, and cache writes at or above it | price table: cache prices are consistent |
| 8 | `src/lib/pricing.test.ts` | stores batch / off-peak discounts as a fraction between 0 and 1 | price table: discounts typed as 0.5, not 50 |
| 9 | `src/lib/pricing.test.ts` | has unique model IDs | price table: no duplicate IDs |
| 10 | `src/lib/pricing.test.ts` | covers all six providers, each with a flagship that costs more than its smallest model | price table: all 6 providers present, tiers not swapped |
| 11 | `src/lib/pricing.test.ts` | records a source URL and a check date for every model | price table: every price traces to a source |
| 12 | `src/lib/pricing.test.ts` | returns the model for a known ID | `getModel` lookup |
| 13 | `src/lib/pricing.test.ts` | throws on an unknown ID instead of returning undefined | `getModel` fails loudly on typos |
| 14 | `src/lib/tiers.test.ts` | gives every priced model a tier for every task type, and nothing else | tier table: no model missing, no stray IDs |
| 15 | `src/lib/tiers.test.ts` | has at least one frontier (tier 1) model for every task type | tier table: "must stay frontier" always has an option |
| 16 | `src/lib/tiers.test.ts` | records a source URL and a check date for every task type | tier table: every placement traces to a leaderboard |
| 17 | `src/lib/tiers.test.ts` | lets each requirement accept its own tier and better, never worse | `meetsRequirement` tier logic |
| 18 | `src/lib/tiers.test.ts` | throws on an unknown model ID instead of guessing a tier | `tierOf` fails loudly on typos |
| 19 | `src/lib/engine/engine.test.ts` | prices today's cost at list price from the price table | engine: current monthly cost, checked by hand |
| 20 | `src/lib/engine/engine.test.ts` | does not double-count: lever savings add up exactly to the total saving | engine: all five levers fire, each starts where the last stopped, savings sum to current minus final |
| 21 | `src/lib/engine/engine.test.ts` | prices caching on the recommended model, not the one being replaced | engine: caching uses the new model's cache prices |
| 22 | `src/lib/engine/engine.test.ts` | keeps 'must stay frontier' lines on a tier 1 model | engine: quality requirement respected by downgrade and options |
| 23 | `src/lib/engine/engine.test.ts` | does not stack the batch discount on the cache discount on Groq | engine: provider-specific batch rule |
| 24 | `src/lib/engine/engine.test.ts` | skips caching when traffic is too low for the cache to stay warm | engine: cache hit rate from volume; no fake savings |
| 25 | `src/lib/engine/engine.test.ts` | says so honestly when a line is already efficient | engine: no invented savings |
| 26 | `src/lib/engine/engine.test.ts` | adds lines up and turns the monthly saving into an annual one | engine: workload totals and per-lever totals |
| 27 | `src/lib/engine/engine.test.ts` | rejects impossible input instead of returning a wrong number | engine: input checks (shares 0–1, no negatives, known model) |
| 28 | `src/lib/workload/schema.test.ts` | accepts a valid line, and its output fits the engine's input type | workload schema: valid data passes and matches `WorkloadLine` |
| 29 | `src/lib/workload/schema.test.ts` | rejects unknown models, out-of-range shares and impossible counts | workload schema: bad form or LLM data never reaches the engine |
| 30 | `src/lib/workload/schema.test.ts` | needs at least one line | workload schema: empty workload rejected |
| 31 | `src/lib/workload/draft.test.ts` | turns typed text into engine numbers, with percentages as fractions | form: "40,000" → 40000, 60% → 0.6 |
| 32 | `src/lib/workload/draft.test.ts` | puts an error on each field that is empty or out of range | form: per-field error messages |
| 33 | `src/lib/workload/draft.test.ts` | restores saved drafts, and starts fresh if the saved data is broken | form: localStorage state survives reloads, broken data ignored |
| 34 | `src/lib/intake/parse.test.ts` | turns a valid reply into form lines and keeps the guessed fields | LLM output validation: valid JSON passes, "inferred" kept for the badges |
| 35 | `src/lib/intake/parse.test.ts` | rejects replies that are not JSON, miss fields, or hold values we don't accept | LLM output validation: prose, missing field, unknown model, negative, decimal, >100%, bad task, bad inferred name, 11 lines |
| 36 | `src/lib/intake/parse.test.ts` | reports an empty reply separately, so the user gets a clearer message | LLM output validation: "not a workload" |
| 37 | `src/lib/intake/run.test.ts` | returns form lines when the model's reply is valid | intake end to end with a fake LLM |
| 38 | `src/lib/intake/run.test.ts` | falls back to the manual form when the AI is off, the model fails, or its reply is broken | fallback: AI off, no Redis, timeout, garbage reply |
| 39 | `src/lib/intake/run.test.ts` | refuses long or empty descriptions without calling the model | max input length |
| 40 | `src/lib/intake/run.test.ts` | limits each IP to 5 requests a minute, without affecting other IPs | per-IP rate limit |
| 41 | `src/lib/intake/run.test.ts` | stops calling the model once today's spend could pass the cap, and never above $5 | hard daily spend cap |
| 42 | `src/lib/engine/engine.test.ts` | prices an older model as today's cost but never recommends one | engine: legacy models priced (GPT-4o $45), never recommended, routed to, or listed as options |
| 43 | `src/lib/report/summary.test.ts` | shows the Meterline call to action only above $1k a month of savings | results page: Meterline CTA (> $1k) and honest message (< $50) on real engine output |
| 44 | `src/lib/report/summary.test.ts` | uses the exact thresholds: over $1,000 for Meterline, under $50 for 'already efficient' | results page: boundaries at exactly $1,000 and $50 |
| 45 | `src/lib/report/summary.test.ts` | builds one chart bar per lever whose savings match the engine's totals | lever chart: 5 bars, in engine order, adding up to the monthly saving |
| 46 | `src/lib/format.test.ts` | keeps cents under $100 and rounds to whole dollars above | results page: small bills don't all show as "$0" |
| 47 | `src/lib/report/save.test.ts` | recomputes the result on the server, stores it, and emails the share link | email capture: server ignores numbers sent by the browser, saves, emails the link |
| 48 | `src/lib/report/save.test.ts` | rejects a bad email or workload without saving anything | email capture: input validation |
| 49 | `src/lib/report/save.test.ts` | limits how often one inbox can be emailed | email capture: 3 emails a day per inbox, across IPs |
| 50 | `src/lib/report/save.test.ts` | is switched off without a database or rate limiter, and fails closed if Redis is down | email capture: fails closed |
| 51 | `src/lib/report/save.test.ts` | keeps the report and the link if the email fails to send | email capture: Resend failure doesn't lose the report |
| 52 | `src/lib/report/save.test.ts` | escapes user text in the HTML and includes the link | report email: no HTML injection from workload names |
