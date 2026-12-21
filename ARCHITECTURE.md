# Architecture

> Status: draft. Fill this in as the system is built.

## System diagram

```mermaid
flowchart LR
    U[Visitor's browser] -->|workload form / plain-English text| FE[Next.js pages]
    FE -->|POST /api/intake| IN[Intake route]
    IN -->|rate limit + spend check| RL[(Upstash Redis)]
    IN -->|prompt + JSON schema| LLM[LLM provider]
    LLM -->|JSON| IN
    IN -->|Zod-validated workload lines| FE
    FE -->|workload lines| ENG[Cost engine<br/>pure TypeScript]
    ENG -->|report| FE
    FE -->|POST /api/leads| LD[Leads route]
    LD --> RL
    LD --> DB[(Supabase Postgres)]
    LD --> EM[Resend email]
    V[Anyone with the link] -->|GET /r/id| SH[Public report page + OG image]
    SH --> DB
```

## Data flow: from plain-English input to final report

1. _TODO: user types a description_
2. _TODO: intake route checks length, rate limit and daily spend, then calls the LLM_
3. _TODO: LLM output is validated with Zod; on failure the user gets the manual form with a message_
4. _TODO: user reviews the extracted fields (inferred ones are marked) and edits them_
5. _TODO: cost engine runs in deterministic code and produces the report_
6. _TODO: user enters email; report is saved, email sent, public URL created_

## Cost engine (`src/lib/engine/`)

The engine is plain TypeScript with no network calls and no LLM, so the same workload always gives the same report and every number can be tested. Prices come from `src/lib/pricing.ts` (sources in PRICING_SOURCES.md) and quality tiers from `src/lib/tiers.ts` (sources in MODEL_TIERS.md).

**Today's cost** is list price: `requests x (input tokens x input price + output tokens x output price)`. We assume the team uses no caching or batch today, which is the situation the brief describes.

**Levers, in the order they are applied.** Each lever starts from the cost the previous one left, and its saving is "cost before minus cost after". So the savings always add up to the total, and nothing is counted twice.

| # | Lever | What it does | Why it is in this position |
| --- | --- | --- | --- |
| 1 | Downgrade | Moves the line to the cheapest model (at list price) whose tier meets the user's requirement for this task type. Only if that is cheaper than today. | Every other lever is priced per model. Caching savings on a model we are about to replace are not real, so the model is chosen first. |
| 2 | Routing | Sends an assumed 30% of requests (the easy ones) to the same provider's smallest model; the other 70% stay on the model from step 1. Only if that is cheaper. | Routing changes which model serves part of the traffic, so it also has to come before the per-model levers. Same provider, so the team keeps one API and one bill. |
| 3 | Caching | Caches the repeated prefix on each model from steps 1–2, using that model's own cache-read, cache-write and storage prices. Kept per model only where it saves money. | Caching lowers the per-request price that batch then discounts. |
| 4 | Batch / off-peak | Runs the share of requests that can wait at the provider's batch rate (DeepSeek: off-peak rate). | Applied to the already-cached price where the provider allows stacking. On Groq, batch replaces the cache discount, so a waiting request pays whichever is cheaper. |
| 5 | Commitment | Meterline's committed-capacity discount: an assumed flat 20% off whatever is left. | Last, because it is a discount on the final bill, and it is shown separately from the four levers the user can pull on their own. |

**Assumptions we state on the report**

- **Routing split: 30%.** We cannot see a team's traffic from a form, so we assume a cautious share of easy requests. Routing also applies to "must stay frontier" lines: the hard 70% stay on a tier 1 model, and only the easy share moves.
- **Cache hit rate** comes from volume: we assume traffic is spread evenly and a 5-minute cache lifetime for every provider. The first request in each 5-minute window writes the prefix and the rest read it. Below one request per window, nothing is ever a hit, and caching is skipped if writes cost extra. Five minutes is the shortest default lifetime among the providers, so this understates savings rather than overstating them.
- **Downgrade compares list prices.** It picks the cheapest eligible model before caching and batch. The top three options on the report are the three cheapest eligible models.
- **No upgrades.** If today's model is below the requested tier, we flag it (`currentMeetsRequirement`) but never recommend spending more.
- **Commitment discount** stacks on top of batch and cache prices. This is an assumption; the brief only says "flat 20% off list price".

## Why this stack

| Choice | Why | Alternatives considered |
| --- | --- | --- |
| Next.js (App Router) | _TODO_ | _TODO_ |
| TypeScript | _TODO_ | |
| Tailwind CSS | _TODO_ | |
| Supabase | _TODO_ | |
| Resend | _TODO_ | |
| Upstash Redis | _TODO_ | |
| Vercel | _TODO_ | |

## How LLM cost and latency are bounded

- **Max input length:** _TODO_
- **Per-IP rate limit:** _TODO_
- **Hard daily spend cap:** _TODO: what is counted, where, and what the user sees when the cap is hit_
- **Timeout:** _TODO_
- **Model choice for the intake:** _TODO_
- **Fallback:** the manual form always works, even with the AI turned off (`AI_INTAKE_ENABLED=false`).

## What would change at 10,000 reports a day

_TODO_
