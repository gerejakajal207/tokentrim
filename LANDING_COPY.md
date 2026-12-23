# Landing Copy

## Hero

- **Headline (10 words or fewer):** See how much you're overpaying for AI, in 30 seconds.
- **Subheadline (25 words or fewer):** Describe your LLM workload and get a cost breakdown: cheaper models that still meet your quality bar, the pricing levers you're missing, and your savings.

## Primary CTA

**Calculate savings** (main button under the form). Secondary: **Fill in the form for me** (the plain-English box).

## Social proof (mocked)

> **Mocked for the assignment. Not real customers.**

- "We were sending every support ticket to a flagship model. TokenTrim showed us 70% of them didn't need it." (Head of Engineering, Series A support startup)
- "The batch line alone paid for the afternoon we spent switching." (Founding engineer, B2B analytics)
- "First cost tool that told us we were already fine instead of inventing savings." (CTO, seed-stage dev tool)

## FAQ

### Is my data stored?
The form is saved only in your own browser (localStorage), so a reload doesn't lose it; we don't receive it. If you use the "describe it in your own words" box, that text is sent to Google's Gemini API to fill in the form. We use Gemini's free tier, and under [Google's Gemini API terms](https://ai.google.dev/gemini-api/terms) Google may use free-tier inputs to improve its products, so don't include anything confidential. We don't store that text ourselves. If you ask us to email you the report, we store your email address and the report so we can send it and give you a share link. Meterline may contact you about those savings, but we don't add you to a mailing list. Anyone with the share link can see the report, but never your email address. For rate limiting we keep one-way hashes of your IP address (and of your email, so nobody can flood an inbox) for at most a day, never the addresses themselves.

### How accurate is this?
Prices are list prices copied from each provider's official pricing page, with the date we checked them ([PRICING_SOURCES.md](./PRICING_SOURCES.md)). The maths is deterministic code, not an AI guess, and the same input always gives the same answer. The estimate is only as good as your inputs (requests and tokens per request) and our assumptions: 30% of requests are easy enough for a small model, caching uses a 5-minute cache, and quality tiers come from public Arena leaderboards. Treat it as a well-founded starting point and test any switch on your own prompts.

### Will a cheaper model be good enough for my use case?
We only suggest models in the quality tier you ask for, per task type (chat, classification, code, and so on), based on public leaderboard scores ([MODEL_TIERS.md](./MODEL_TIERS.md)). If you pick "must stay frontier", we only suggest top-tier models. Leaderboards aren't your prompts, so run a quick side-by-side test before switching.

### Why does it say I'm already efficient?
If the savings we find are under $50 a month, we say so instead of inflating them. Switching models means re-testing prompts, which usually isn't worth it for that amount.

### Do I need an account or to pay anything?
No. TokenTrim is free and needs no login. You only give us an email address if you want the report sent to you.
