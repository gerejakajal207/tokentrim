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
**Hours worked:**
**Shipped today:**
**Learned:**
**Stuck on:**
**Tomorrow:**

## Day 5 — 2026-12-22
**Hours worked:**
**Shipped today:**
**Learned:**
**Stuck on:**
**Tomorrow:**

## Day 6 — 2026-12-23
**Hours worked:**
**Shipped today:**
**Learned:**
**Stuck on:**
**Tomorrow:**
