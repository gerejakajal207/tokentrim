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
| | _TODO_ `src/lib/engine/*.test.ts` | _cost engine tests (5+)_ | _current cost, downgrade, caching, batch, routing, commitment, no double-counting_ |
| | _TODO_ `src/lib/intake/*.test.ts` | _LLM output validation tests (2+)_ | _valid JSON passes, invalid/missing fields rejected, fallback_ |
