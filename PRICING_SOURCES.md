# Pricing Sources

Every price used by the cost engine (`src/lib/pricing.ts`), with the official pricing page and the date it was checked. All prices are US dollars per 1M tokens, list price, standard tier.

<!--
Rules: only official provider pricing pages. Write the date you actually checked.
Do not copy prices from blogs or aggregators. If a provider has no cache or batch
pricing, write "not offered" and link the page that shows it.
-->

## OpenAI
- <flagship model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- <mid model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- <small model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- Prompt caching: cached input $X per 1M tokens — <URL> — checked YYYY-MM-DD
- Batch API: <discount> — <URL> — checked YYYY-MM-DD

## Anthropic
- <flagship model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- <mid model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- <small model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- Prompt caching: write $X / read $Y per 1M tokens — <URL> — checked YYYY-MM-DD
- Batch API: <discount> — <URL> — checked YYYY-MM-DD

## Google (Gemini)
- <flagship model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- <mid model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- <small model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- Context caching: <price> — <URL> — checked YYYY-MM-DD
- Batch: <discount> — <URL> — checked YYYY-MM-DD

## Mistral
- <flagship model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- <mid model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- <small model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- Caching: <price or "not offered"> — <URL> — checked YYYY-MM-DD
- Batch: <discount> — <URL> — checked YYYY-MM-DD

## DeepSeek
- <flagship model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- <mid model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- <small model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- Context caching (cache hit): $X per 1M tokens — <URL> — checked YYYY-MM-DD
- Batch: <discount or "not offered"> — <URL> — checked YYYY-MM-DD

## Open-weight on a hosted provider (e.g. Llama on Groq)
- <largest model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- <mid model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- <smallest model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- Caching: <price or "not offered"> — <URL> — checked YYYY-MM-DD
- Batch: <discount or "not offered"> — <URL> — checked YYYY-MM-DD

## Meterline committed capacity
- Flat 20% off list price, as stated in the assignment brief (assumption, not a published price).
