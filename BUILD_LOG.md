# Build Log

<!--
Format required by the brief. One entry per day for all 6 days, even days off
(Hours worked: 0 and a one-line reason). Reviewers compare this file with git log,
so keep it honest and commit on the same day you write each entry.

Assumption: the brief says "deadline = release date + 6 days". The deadline is
2026-12-24, so Day 1 is 2026-12-18. Change the dates if your release date was different.
-->

## Day 1 — 2026-12-18
**Hours worked:** <!-- TODO: fill in honestly, e.g. 0 or 1 -->
**Shipped today:** <!-- TODO: e.g. "Nothing shipped. Read the brief." or "Day off: <reason>" -->
**Learned:** <!-- TODO -->
**Stuck on:** <!-- TODO -->
**Tomorrow:** <!-- TODO -->

## Day 2 — 2026-12-19
**Hours worked:** <!-- TODO: fill in honestly -->
**Shipped today:** <!-- TODO -->
**Learned:** <!-- TODO -->
**Stuck on:** <!-- TODO -->
**Tomorrow:** <!-- TODO -->

## Day 3 — 2026-12-20
**Hours worked:** <!-- TODO: fill in at the end of the day -->
**Shipped today:** Read the brief end to end and made a 4-day plan for the remaining time. Picked the name TokenTrim and the stack (Next.js App Router + TypeScript + Tailwind, Supabase, Resend, Upstash, Vitest, Vercel). Scaffolded the Next.js app with an AI coding assistant, added Vitest with first tests for the formatting helpers, a GitHub Actions workflow (lint, type-check, tests on push to main), `.env.example`, and stubs for all required Markdown files. Wrote the README. <!-- TODO: add "deployed to Vercel" and "first green CI run" once done -->
**Learned:** A fresh clone has no generated Next.js route types, so `tsc --noEmit` fails on `LayoutProps` in CI unless `next typegen` runs first. Fixed by making `npm run typecheck` run `next typegen && tsc --noEmit`. <!-- TODO: add your own -->
**Stuck on:** <!-- TODO -->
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

<!--
Note: 2026-12-24 is deadline day. If you work on it, add a "Day 7 — 2026-12-24" entry
in the same format, or fold it into Day 6. Decide which reads more honestly.
-->
