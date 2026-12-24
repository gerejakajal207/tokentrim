# Dev Log

> The technical side of the build, day by day: what changed in the code, in commit order. Hours, what I learned and what I was stuck on are in [BUILD_LOG.md](./BUILD_LOG.md). Dates are commit dates, so late-night pushes show the next day.

## 2026-12-20: project setup

- `chore: scaffold Next.js app with TypeScript, Tailwind and ESLint`
- `test: add Vitest with tests for the currency formatting helpers`
- `ci: run lint, type-check and tests on every push to main` (type-check runs `next typegen && tsc --noEmit`, because route types don't exist until they're generated)
- `chore: document required environment variables in .env.example`
- `docs: add README with quick start, env vars and decisions`, `docs: add stubs for the required project documents`, `docs: fill in build log for days 1-3 and add live URL`
- `feat: add /api/health endpoint for uptime checks`
- Deployed to Vercel: https://tokentrim-brown.vercel.app/

## 2026-12-21: prices, tiers and the cost engine

- `docs: record official model prices for 6 providers` (PRICING_SOURCES.md, each price with URL and check date)
- `feat: add typed model price table with sanity tests` (`src/lib/pricing.ts`)
- `feat: add quality tiers per task type from Arena leaderboards` (`src/lib/tiers.ts`, MODEL_TIERS.md)
- `feat: add cost engine with ordered levers and engine tests` (`src/lib/engine/`: downgrade → routing → caching → batch → 20% commitment, each starting from the cost the previous one left; a test proves nothing is counted twice)
- `docs: add day 4 build log entry`

## 2026-12-22: workload input and the AI intake

- `feat: add workload schema shared by the form and the AI intake` (one Zod schema, `src/lib/workload/schema.ts`)
- `feat: add multi-line workload form with saved state` (up to 10 lines, saved in localStorage)
- `feat: add plain-English intake with schema validation, limits and fallback` (`POST /api/intake`, Gemini 3.1 Flash-Lite with a JSON response schema, Zod check, 2,000-character limit, per-IP limits and a hard $5/day spend cap in Upstash Redis, manual form on any failure)
- `test: validate intake output against the workload schema`
- `feat: add older models as selectable but never recommended`
- `docs: add day 5 build log entry`

## 2026-12-23: results page

- `feat: add results page with breakdown, options and lever chart` (`src/components/Results.tsx`, `src/lib/report/summary.ts`: Meterline call to action above $1,000/month, honest message under $50)
- `docs: draft landing copy, metrics, GTM and unit economics`

## 2026-12-24: saving, sharing and the docs

- `feat: save reports and email them with Supabase and Resend` (`POST /api/reports`: the server recomputes the result instead of trusting the browser; 5 saves an hour and 20 a day per IP, 3 emails a day per inbox; fails closed if Redis is down; `supabase/migrations/0001_reports.sql` with Row Level Security)
- `feat: add public share link with OG image` (`/r/[id]`, noindex, no email shown; `opengraph-image.tsx`)
- `docs: document report saving, sharing and the reports table`
- `docs: add day 6 build log entry`
- Added the Supabase and Resend variables in Vercel and tested save, email and share on the live site.
- `docs: finish GTM, unit economics and retro`, `docs: add first customer conversation`, `docs: add README screenshots`, `docs: add demo video`, `docs: add day 7 build log entry`

## State at submission

- 52 unit tests (TESTS.md), CI green on every push to main.
- All 6 features from the brief are live.
- Not done: a mobile Lighthouse check, and customer conversations 2 and 3.
