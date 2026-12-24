# TokenTrim

**See how much you're overpaying for AI, in 30 seconds.**

TokenTrim is a free web app that tells engineering teams how much they could save on their LLM API bill. You describe your workload (in a form, or in plain English), and TokenTrim shows what you spend today, which cheaper models still meet your quality bar, which pricing levers you're missing (prompt caching, batch pricing, routing, committed capacity), and your potential monthly and annual savings. It's built for the engineer or founder who picked one model at launch, never revisited it, and now watches the API bill grow every month.

**Live app:** https://tokentrim-brown.vercel.app/
**Demo video:** [docs/demo/tokentrim-demo.mp4](./docs/demo/tokentrim-demo.mp4) (38 seconds, no sound: a quick walk-through of the live app)

---

## Screenshots


| Workload input | Results (shared report page) | Shared link preview |
| --- | --- | --- |
| ![Workload input form](./docs/screenshots/1-input.png) | ![Savings report](./docs/screenshots/2-results.png) | ![Link preview image of a shared report](./docs/screenshots/3-shared-report-preview.png) |

---

## Why the name "TokenTrim"

LLM APIs bill by the token, and the tool's whole job is to trim that bill. The name says what the product does in two words, it's easy to say and spell, it fits in a tweet or a Product Hunt title, and the alliteration makes it easy to remember. It was also free as a GitHub repo name and a Vercel subdomain. Other names considered: BillShrink (clearer to non-engineers, but less specific to LLMs), Overpaying.ai (catchy, but sounds negative), and ModelMath (accurate, but sounds like homework).

---

## Features

| # | Feature | Status |
| --- | --- | --- |
| 1 | Multi-line workload input (6 providers, flagship / mid / small models, plus 9 older models you can pick as "today"), saved across reloads | Done |
| 2 | Plain-English intake: LLM turns a description into workload lines, validated with a schema, guessed fields marked, with a manual fallback | Done |
| 3 | Deterministic cost engine: downgrade, routing, caching, batch and committed-capacity levers, with no double-counting | Done |
| 4 | Results page: headline savings, per-line breakdown with reasons, top 3 options, lever chart, Meterline call to action above $1k, honest message under $50 | Done |
| 5 | Email capture to Supabase, report email via Resend, rate limiting and a daily LLM spend cap | Done |
| 6 | Public shareable report URL with a dynamic Open Graph image | Done |

---

## Tech stack

- **Next.js (App Router) + TypeScript** for pages and server routes in one project
- **Tailwind CSS** for styling
- **Zod** to validate LLM output and form data
- **Supabase** (Postgres) to store leads and saved reports
- **Resend** for the transactional report email
- **Upstash Redis** for per-IP rate limiting and the daily LLM spend counter
- **Vitest** for unit tests
- **GitHub Actions** for CI, **Vercel** for hosting

The reasons for each choice are in [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## Quick start

### Prerequisites

- Node.js 22 or newer (`node -v` to check)
- npm (comes with Node.js)

### Install and run locally

```bash
git clone https://github.com/gerejakajal207/tokentrim.git
cd tokentrim
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run dev
```

Open http://localhost:3000.

### Useful scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate Next.js route types, then run the TypeScript compiler without emitting files |
| `npm test` | Run all Vitest tests once |
| `npm run test:watch` | Run tests in watch mode |

### Deploy

1. Push the repo to GitHub.
2. In Vercel, click **Add New → Project** and import the repo. Vercel detects Next.js on its own.
3. Add the environment variables below under **Settings → Environment Variables**.
4. Deploy. Every push to `main` redeploys automatically.

### Database

Run [supabase/migrations/0001_reports.sql](./supabase/migrations/0001_reports.sql) once in the Supabase SQL Editor. It creates the `reports` table with Row Level Security on and no policies, so only the server's secret key can read or write it.

### Environment variables

Copy `.env.example` to `.env.local` for local development. Never commit `.env.local`. Only variables that start with `NEXT_PUBLIC_` are sent to the browser, so all keys stay on the server.

| Variable | Needed for | Public? |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Building share links and OG image URLs | Yes |
| `LLM_API_KEY` | Plain-English intake (server only) | No |
| `AI_INTAKE_ENABLED` | Set to `false` to switch off the AI intake; the manual form still works | No |
| `LLM_DAILY_SPEND_CAP_USD` | Hard daily cap on LLM spend (at most 5) | No |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Writing leads and reports from server routes | No |
| `RESEND_API_KEY` | Sending the report email | No |
| `EMAIL_FROM` | Sender address for the report email. With Resend's test sender (`onboarding@resend.dev`), emails only reach the address the Resend account was created with; a verified domain lifts that | No |
| `UPSTASH_REDIS_REST_URL` | Rate limiting and spend counter | No |
| `UPSTASH_REDIS_REST_TOKEN` | Rate limiting and spend counter | No |

---

## Decisions

<!-- TODO: the brief asks for 5 real trade-offs. Rewrite these in your own words as you make (or reverse) each decision. -->

1. **Cost maths is deterministic code, not an LLM.** The only LLM call is the plain-English intake. Prices and savings come from pure TypeScript functions so results are reproducible, testable and cost nothing to compute. _Trade-off: every price has to be maintained by hand in `pricing.ts`._
2. **Levers are applied in a fixed order (downgrade → routing → caching → batch → commitment).** Each lever works on the cost left after the previous one, so savings are never counted twice. _Trade-off: the total depends on the order, so the order and the reason for it are shown to the user._
3. **Next.js for both frontend and backend.** One repo, one deploy, and server routes keep API keys out of the browser. _Trade-off: tied more closely to Vercel's way of doing things._
4. **Upstash Redis for the rate limit and spend cap, not Supabase.** Vercel functions don't share memory, so counters need a shared store. Redis adds to a number in one atomic step and lets keys expire by themselves, which is exactly a rate limit. _Trade-off: one more account and service to run, instead of writing atomic counters and expiry in SQL on the database we already need._
5. **Older models can be chosen as "today" but are never recommended.** Many teams still run GPT-4o or Claude Sonnet 4.6, so we price their real bill. But we have no current quality data for them, so the engine never suggests or routes to one. _Trade-off: a team happy on a cheap old model (e.g. GPT-4o mini) is told "keep it" without us vouching for its quality._

---

## Project documents

| File | What's in it |
| --- | --- |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System diagram, data flow, stack choices, cost and latency bounds, scaling |
| [BUILD_LOG.md](./BUILD_LOG.md) | Daily log of what was built |
| [DEVLOG.md](./DEVLOG.md) | Technical log: code changes day by day, in commit order |
| [RETRO.md](./RETRO.md) | Retrospective |
| [TESTS.md](./TESTS.md) | Every automated test and how to run it |
| [PRICING_SOURCES.md](./PRICING_SOURCES.md) | Every price used, with its official source |
| [MODEL_TIERS.md](./MODEL_TIERS.md) | Quality tiers per task type, with sources |
| [PROMPTS.md](./PROMPTS.md) | LLM prompts and output schema |
| [GTM.md](./GTM.md) | Go-to-market plan |
| [UNIT_ECONOMICS.md](./UNIT_ECONOMICS.md) | Unit economics |
| [CUSTOMER_CONVERSATIONS.md](./CUSTOMER_CONVERSATIONS.md) | Notes from real user conversations |
| [LANDING_COPY.md](./LANDING_COPY.md) | Landing page copy |
| [METRICS.md](./METRICS.md) | North Star and input metrics |

---

_Built for the Meterline Round 1 take-home (Meterline is a fictional company)._
