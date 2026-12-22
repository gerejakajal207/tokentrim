# Build Log

<!--
Format required by the brief. One entry per day for all 6 days, even days off
(Hours worked: 0 and a one-line reason). Reviewers compare this file with git log,
so keep it honest and commit on the same day you write each entry.

The brief arrived on 2026-12-18 and the deadline is 2026-12-24, so Day 1 is 2026-12-18.
-->

## Day 1 — 2026-12-18
**Hours worked:** 0
**Shipped today:** Nothing. Received the brief today and did not open it until the next day.
**Learned:** Nothing yet.
**Stuck on:** Nothing.
**Tomorrow:** Read the brief and reply.

## Day 2 — 2026-12-19
**Hours worked:** 2
**Shipped today:** Nothing in code. Read the brief end to end and replied to it. Worked out what the whole project needs, how I would approach it and the business side of it, and went through every required file to understand what each one is for.
**Learned:** Three things stood out. First, this is a real-world problem: lots of apps and websites now run AI bots for their customers, and the companies behind them keep paying for those API calls. Second, the assignment isn't only a website; it also asks for full documentation, and some of those documents (GTM, unit economics, metrics) were new to me, so I had to read up on what they are for and how they are written. Third, it asks for the business side too, not just the code: who the user is, how to reach them and how the tool makes money.
**Stuck on:** Nothing.
**Tomorrow:** Plan the build, pick a name and stack, scaffold the app and get CI running.

## Day 3 — 2026-12-20
**Hours worked:** 4
**Shipped today:** Read the brief end to end and made a 4-day plan for the remaining time. Picked the name TokenTrim and the stack (Next.js App Router + TypeScript + Tailwind, Supabase, Resend, Upstash, Vitest, Vercel). Scaffolded the Next.js app with an AI coding assistant, added Vitest with first tests for the formatting helpers, a GitHub Actions workflow (lint, type-check, tests on push to main), `.env.example`, and stubs for all required Markdown files. Wrote the README. Set the project up on my machine, ran all the checks locally, pushed it to GitHub in 6 small commits, and got the first green CI run. Deployed the app to Vercel: https://tokentrim-brown.vercel.app/ Added a `/api/health` route that returns `{ "status": "ok" }` so uptime checks can confirm the app is live, with a test for it (5 tests now).
**Learned:** How a Next.js project is laid out and how the tools fit together: TypeScript for types, Tailwind for styling, Zod for validating data, Vitest for tests and ESLint for code quality. Why the order install → lint → type-check → test → build matters before anything is deployed, and the difference between `npm install` (updates `package-lock.json`) and `npm ci` (installs exactly what the lock file says). On the Git side: keeping a clean history of small Conventional Commits, and how GitHub Actions re-runs the same checks on every push to main.
**Stuck on:** Three setup problems, all fixed today with the AI assistant, and I made sure I understood each one: (1) type-check failed on `LayoutProps` because Next.js route types don't exist until they are generated, so `npm run typecheck` now runs `next typegen && tsc --noEmit`; (2) installing Vitest hit a peer-dependency conflict, fixed by pinning `@types/node@^22` in the same install command; (3) Vitest warned about ES-module syntax in a `.ts` config that Node loads as CommonJS, fixed by renaming it to `vitest.config.mts`.
**Tomorrow:** Look up official prices for flagship, mid and small models from 6 providers and record them in `pricing.ts` and PRICING_SOURCES.md. Build the cost engine as pure functions with 5+ tests, including one that proves levers aren't double-counted.

## Day 4 — 2026-12-21
**Hours worked:** 5.5
**Shipped today:** Went through each provider's official pricing page and recorded flagship, mid and smallest models for OpenAI, Anthropic, Google, Mistral, DeepSeek and GPT-OSS on Groq, each price with its URL and check date in PRICING_SOURCES.md. Turned them into a typed price table (`pricing.ts`) with 8 sanity tests. Placed all 16 models into quality tiers for the 6 task types from Arena leaderboard scores with a fixed points rule (MODEL_TIERS.md, `tiers.ts`, 5 tests). Built the cost engine as pure functions that apply the levers in a fixed order (downgrade → routing → caching → batch → 20% commitment), each starting from the cost the previous one left, so savings are never counted twice. Added 9 engine tests, including the no-double-counting test. 27 tests in total, CI green.
**Learned:** Providers price the same ideas very differently: Gemini has a page per model, DeepSeek has no batch API but sells cheaper off-peak hours, and on Groq the batch discount doesn't stack with caching. How Elo-style leaderboard ratings work, and why a points gap is a fairer tier rule than going by model names. Why lever order matters: caching savings on a model you're about to replace aren't real.
**Stuck on:** Groq no longer shows a public Llama price ("Contact Sales"), so I used OpenAI's open-weight GPT-OSS models, which have public prices. Arena has no board for classification, summarisation or RAG, so I mapped each to the closest board and wrote down the judgment calls. In the engine, caching was harder than it looked: OpenAI and Anthropic charge extra to write the cache, so at low traffic caching can cost more than it saves. I now work out a hit rate from requests per 5-minute cache window and only keep caching where it saves money. On Groq, my first instinct was to apply the batch discount on top of the cached price, but Groq bills batch tokens at the batch rate with no cache discount, so the engine now takes the cheaper of the two and a test checks it. My first routing rule would almost never have applied, because the downgrade already lands on a small model; I changed it so routing helps "must stay frontier" users, whose easy requests can go to a small model.
**Tomorrow:** Build the workload input form (saved in localStorage) and the plain-English intake: LLM → JSON → Zod validation, with a fallback to the manual form. Add rate limiting and the daily spend cap, write PROMPTS.md, and add 2+ tests on validating LLM output.

## Day 5 — 2026-12-22
**Hours worked:** 4
**Shipped today:** Set up Upstash Redis and a Gemini API key, kept out of git in `.env.local` and added to Vercel as environment variables. One Zod schema for a workload line, shared by the form and the AI intake. A multi-line workload form (up to 10 workloads) that saves to localStorage and survives reloads, with per-field errors and proper labels for accessibility. The plain-English intake: `POST /api/intake` sends the description to Gemini 3.1 Flash-Lite with a JSON response schema, checks the reply with Zod and fills the form, marking guessed fields with a "guessed" badge, and nothing is calculated until the user presses Calculate. Abuse protection: 2,000-character limit, 5 calls a minute and 30 a day per IP (hashed) in Redis, and a hard $5/day spend cap checked before every call. Every failure falls back to the manual form. Added 9 older models (GPT-4o, GPT-4.1, Claude Sonnet 4.6 and others) that can be chosen as today's model but are never recommended. Wrote PROMPTS.md. 42 tests, CI green, and the AI intake works on the live site.
**Learned:** Serverless functions don't share memory, so rate limits and spend counters need a shared store like Redis. A spend cap is only "hard" if you check the worst-case cost of a call before making it, then record the real cost after. A JSON response schema shapes the model's output, but you still need your own validation, because a reply can have the right shape and wrong values (140%, negative requests). A Google consumer subscription doesn't cover API calls from your own app. Passing the LLM and the store into the intake as arguments makes it testable with a fake model, for free.
**Stuck on:** Descriptions that weren't a workload at all ("write me a poem") made Gemini hang until our timeout, because the prompt asked for an empty list. Asking the model to answer "is this a workload, yes or no?" first fixed it. The live site first said the AI helper was switched off, because I tried it before the redeploy with the new environment variables had finished. In dark mode the form's labels were unreadable, so the page is light-only for now. Two tests used "gpt-4o" as their example of an unknown model, and they broke once we added it as an older model.
**Tomorrow:** Build the results page: headline numbers, a per-workload breakdown with the suggested model and the reason, the top 3 options, a chart of savings by lever, the Meterline call to action above $1k/month savings, and an honest message under $50. Then start lead capture (Supabase and Resend email). Line up the 3 real customer conversations, due on the 24th.

## Day 6 — 2026-12-23
**Hours worked:**
**Shipped today:**
**Learned:**
**Stuck on:**
**Tomorrow:**
