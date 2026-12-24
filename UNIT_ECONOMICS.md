# Unit Economics

> The costs of running TokenTrim come from what I built and measured. Everything about Meterline's revenue and conversion is marked **[assumption]**, because I don't have Meterline's real numbers. Rough numbers beat no numbers.

## What it costs to make one report

| Item | Cost per report | Source |
| --- | --- | --- |
| Form-only report | ~$0 | Runs in the browser; Vercel free tier |
| AI intake call (Gemini 3.1 Flash-Lite) | ~$0.0007 typical, $0.0038 worst case | Real test call; `WORST_CASE_CALL_COST` in `src/lib/intake/limits.ts` |
| Redis counters (Upstash) | ~$0 | Free tier |
| Saved and emailed report (Supabase + Resend) | ~$0 at this volume | Free tiers |

So the product's running cost is effectively zero until thousands of reports a day (see ARCHITECTURE.md). **The real cost is founder time spent on distribution,** which is what the CAC table below counts.

## What a converted customer is worth to Meterline

**[assumption]** Meterline earns a margin on the committed capacity it sells. I assume:

- A typical converted customer spends **$20,000/month** on LLM APIs.
- Meterline keeps **8%** of that as revenue: **$1,600/month, or $19,200 a year**.
- Customers stay **24 months** on average, so lifetime value is about **$38,400** before costs.

If Meterline's actual take rate or contract size is different, every number below scales with it.

## Conversion rates needed

**[assumption]** for each step, from report to paying customer:

| Step | Rate | Running total out of 1,000 reports |
| --- | --- | --- |
| Report shows over $1k/month saving | 15% | 150 |
| Leaves an email | 40% | 60 |
| Books a call with Meterline | 20% | 12 |
| Becomes a paying customer | 25% | 3 |

So about **1 customer per 333 reports**, or 0.3% end to end.

## Customer acquisition cost per channel

Founder time is valued at **$25/hour** **[assumption]**. Reports per channel are my week-by-week targets from GTM.md, not measured data.

| Channel (from GTM.md) | Cost | Users reached | Reports | CAC |
| --- | --- | --- | --- | --- |
| Show HN + Reddit launch | 6 h = $150 | ~3,000 | 40 | $150 ÷ (40 × 0.3%) ≈ **$1,250** |
| Answering existing threads | 8 h = $200 | ~1,500 | 25 | ≈ **$2,670** |
| New-model price posts | 6 h = $150 | ~1,500 | 20 | ≈ **$2,500** |
| Direct outreach to founders | 10 h = $250 | 50 | 15 | ≈ **$5,560** |

Every channel costs well under the ~$38,400 lifetime value, so even if my conversion guesses are 5× too optimistic, the economics hold. Direct outreach looks worst here, but it likely has a much higher share of $1k+ reports because I pick who to message, so I'd measure it separately before cutting it.

## What has to be true for $1M ARR in 18 months

- $1,000,000 ÷ $19,200 per customer ≈ **52 customers** paying at month 18.
- Allowing for some churn over the period, call it **60 customers won**.
- At 1 customer per 333 reports: **about 20,000 reports**, or roughly **1,100 a month, about 37 a day**.

That's a lot more than the 100-users-in-30-days plan, so three things have to be true:

1. **Reports grow every month,** mostly from repeatable channels (price-change posts, and Meterline's own sales process) rather than one-off launches.
2. **The $1k+ share holds at 15% or better** as traffic grows, so we're reaching teams with real spend.
3. **Meterline's sales team converts at least 1 in 4 calls,** or the contract size is bigger than $20k/month spend.

If any of these is clearly false after the first 300 reports (see METRICS.md), the plan changes before more time goes into acquisition.
