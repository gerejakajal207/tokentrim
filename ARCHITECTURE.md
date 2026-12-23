# Architecture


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

1. The user types a description into the box above the form (at most 2,000 characters), or skips it and fills in the form.
2. `POST /api/intake` checks, in order: the AI is switched on, the text isn't empty or too long, this IP is under its rate limit, and one more call fits under today's spend cap. Only then does it call Gemini 3.1 Flash-Lite (`src/lib/intake/run.ts`).
3. The reply is checked with Zod and then with the form's own validation (`src/lib/intake/parse.ts`). On any failure the user gets a plain message and the manual form, untouched.
4. The extracted lines fill the form. Fields the model guessed carry a "guessed" badge until the user edits them. Nothing is calculated until the user presses "Calculate savings".
5. On "Calculate savings", the form's lines go through the same Zod schema and then the cost engine (`src/lib/engine/`), which runs in the browser: pure TypeScript, no network call. The results page (`src/components/Results.tsx`) only displays the engine's numbers.
6. If the user asks for the report by email, the browser sends only the email address and the checked workload to `POST /api/reports` (`src/lib/report/save.ts`). The server validates both with Zod, checks the rate limits (5 saves an hour and 20 a day per IP, 3 emails a day per inbox, failing closed if Redis is down), runs the engine again itself so nobody can store made-up numbers, and saves the workload and result in Supabase. Then it emails a short summary with the share link through Resend. If the email fails, the report is still saved and the link is shown on screen.
7. `/r/<id>` loads the saved result (cached, since a saved report never changes) and shows it with the same `Results` component, without the email address, and marked `noindex`. Its Open Graph image (`opengraph-image.tsx`) shows the monthly saving, so the link previews well in Slack or on LinkedIn. The id is a random UUID, so links can't be guessed.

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
| Next.js (App Router) | Pages and server routes in one project and one deploy; server routes keep API keys out of the browser. | Vite + a separate Express API (two deploys); Remix |
| TypeScript | Prices, tiers and workload lines are typed, so a typo in a model id or a missing field fails at build time, not in a user's report. | |
| Tailwind CSS | Fast to style, ships only the CSS that is used, which helps the Lighthouse score. | CSS modules |
| Supabase | Hosted Postgres with a free tier and a simple server client, for leads and saved reports. | Neon (Postgres only, no extras), Firebase (NoSQL) |
| Resend | A simple HTTP API for one transactional email, with a free tier. | SendGrid, Postmark |
| Upstash Redis | Atomic counters with expiry over HTTP, which serverless functions can reach; free tier. Used for the rate limit and spend cap. | Counters in Supabase (more SQL to write), in-memory (doesn't work across serverless instances) |
| Vercel | Zero-config Next.js hosting, a deploy on every push, environment variables per environment. | Netlify, a VPS |

## How LLM cost and latency are bounded

- **Max input length:** 2,000 characters (about 500 tokens), checked in the browser (`maxLength`) and again on the server. The model's reply is capped at 2,048 tokens.
- **Per-IP rate limit:** 5 calls a minute and 30 a day per IP, counted in Upstash Redis with keys that expire on their own. Redis stores a SHA-256 hash of the IP, never the IP itself. Serverless functions don't share memory, which is why the counters can't live in the app.
- **Hard daily spend cap:** $5 a day (UTC), from `LLM_DAILY_SPEND_CAP_USD`; the code never allows more than $5 whatever the variable says. After each call we add its cost, from Gemini's reported token counts at Flash-Lite's list price, to a Redis counter. Before each call we check that the counter plus the worst possible call (3,000 input + 2,048 output tokens, about $0.0038) still fits, so the cap can't be passed. When it's reached the user sees "The AI helper has used its budget for today" and the manual form. If Redis can't be reached the AI is switched off (fail closed). We count list price even on Gemini's free tier, so the cap stays honest if we move to a paid key. Real calls so far cost about $0.0007 each, roughly 6,800 a day before the cap.
- **Timeout:** 8 seconds per Gemini call (`AbortSignal.timeout`). Typical calls take 2 to 4 seconds.
- **Model choice for the intake:** Gemini 3.1 Flash-Lite. Turning a paragraph into ten fields is extraction, not reasoning, so a small model is enough. It is cheap ($0.25 / $1.50 per 1M tokens), has a free tier for a demo, and supports a JSON response schema, which we tested before building on it. See PROMPTS.md.
- **Fallback:** the manual form always works, even with the AI turned off (`AI_INTAKE_ENABLED=false`).

## What would change at 10,000 reports a day

- **The engine doesn't change.** It runs in the visitor's browser, so 10,000 reports cost us nothing to compute.
- **LLM spend.** If half of reports use the intake, that's 5,000 calls a day at about $0.0007 each, roughly $3.50 a day. That's under today's $5 cap, but close, so I'd move to a paid Gemini key (the free tier's limits and data terms don't fit that volume), raise the cap deliberately, and add an alert at 80%.
- **Rate limits.** Per-IP limits would start to hurt offices behind one IP. I'd add a per-session limit and allow more per IP.
- **Cache identical descriptions.** Many visitors paste the example text or similar descriptions; caching intake results by a hash of the text would cut LLM calls.
- **Database.** 10,000 saved reports a day is about 3.6 million rows a year, fine for Postgres with an index on the report id. I'd add a retention policy for leads that never converted.
- **Prices.** At that volume a stale price is seen by many people, so I'd add a scheduled check that flags when a provider's pricing page changes.

