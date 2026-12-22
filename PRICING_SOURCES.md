# Pricing Sources

Every price used by the cost engine (`src/lib/pricing.ts`), with the official pricing page and the date it was checked. All prices are US dollars per 1M tokens, list price, standard tier.

<!--
Rules: only official provider pricing pages. Write the date you actually checked.
Do not copy prices from blogs or aggregators. If a provider has no cache or batch
pricing, write "not offered" and link the page that shows it.
-->

## OpenAI
Standard tier, "Short" context rates (requests up to 272,000 input tokens; above that, "Long" rates apply to the whole request).
- gpt-6.3-astra (flagship): input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- gpt-6.2-sol (mid): input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- gpt-6-luna (smallest / cheapest): input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Prompt caching: cached input (read) $0.40 / $0.10 / $0.01 per 1M tokens (astra / sol / luna); cache write (30-minute) $10.00 / $2.50 / $0.125; cache write (12-hour) $20.00 / $5.00 / $0.25 — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Batch API: 50% off input, output and cache prices for all three models (Batch/Flex tab shows input/output astra $4.00/$20.00, sol $1.00/$5.00, luna $0.05/$0.25; cached input $0.20 / $0.05 / $0.005) — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Older models (selectable as "the model you use today", never recommended). Listed under "All models" in the expanded tables; the four GPT-4 models are marked "Deprecated" — https://developers.openai.com/api/docs/pricing — checked 2026-12-22:
  - gpt-4o: input $2.50 / output $10.00 / cached input $1.25; Batch $1.25 / $5.00, no batch cached-input price
  - gpt-4o-mini: input $0.15 / output $0.60 / cached input $0.075; Batch $0.075 / $0.30, no batch cached-input price
  - gpt-4.1: input $2.00 / output $8.00 / cached input $0.50; Batch $1.00 / $4.00, no batch cached-input price
  - gpt-4.1-mini: input $0.40 / output $1.60 / cached input $0.10; Batch $0.20 / $0.80, no batch cached-input price
  - gpt-5.4: input $2.50 / output $15.00 / cached input $0.25; Batch $1.25 / $7.50 / cached $0.13
  - None of the five lists a cache-write price, so we charge writes at the normal input price.

## Anthropic
Standard tier. Cache prices are for the 5-minute cache TTL, as the page states.
- Fable 5.2 (flagship): input $8 / output $40 per 1M tokens — https://claude.com/pricing#api — checked 2026-12-21
- Sonnet 5.5 (mid): input $2 / output $10 per 1M tokens — https://claude.com/pricing#api — checked 2026-12-21
- Haiku 5.5 (smallest / cheapest): input $0.10 / output $0.50 per 1M tokens for prompts ≤ 100K tokens ($0.50 / $2.50 above 100K) — https://claude.com/pricing#api — checked 2026-12-21
- Prompt caching: write $10 / read $0.20 (Fable 5.2); write $2.50 / read $0.10 (Sonnet 5.5); write $0.125 / read $0.01 (Haiku 5.5, prompts ≤ 100K) per 1M tokens — https://claude.com/pricing#api — checked 2026-12-21
- Batch API: 50% off input, output and cache prices (Batch processing toggle shows Fable 5.2 $4/$20, Sonnet 5.5 $1/$5, Haiku 5.5 $0.05/$0.25; cache read $0.10 / $0.05 / $0.005) — https://claude.com/pricing#api — checked 2026-12-21
- Legacy models (selectable as "the model you use today", never recommended), from the "Legacy models" section, which also says "Save 50% with batch processing" — https://claude.com/pricing#api — checked 2026-12-22:
  - Sonnet 4.6: input $3 / output $15; cache read $0.30 / write $3.75
  - Sonnet 4.5: input $3 / output $15; cache read $0.30 / write $3.75
  - Opus 4.8: input $5 / output $25; cache read $0.50 / write $6.25
  - Haiku 4.5: input $1 / output $5; cache read $0.10 / write $1.25

## Google (Gemini)
Paid tier, Standard. Gemini lists prices on each model's own page, so each line cites that page.
- gemini-4-carbon (Gemini Carbon, flagship): input $4.00 / output $20.00 per 1M tokens (output includes thinking tokens) — https://aistudio.google.com/docs/models/gemini-4-carbon — checked 2026-12-21
- gemini-helium (Gemini Helium, mid): input $1.50 / output $7.50 per 1M tokens — https://aistudio.google.com/docs/models/gemini-helium — checked 2026-12-21
- gemini-3.1-flash-lite (Gemini 3.1 Flash-Lite, smallest / cheapest): input $0.25 / output $1.50 per 1M tokens (text/image/video input; audio input $0.50) — https://aistudio.google.com/docs/models/gemini-3.1-flash-lite — checked 2026-12-21
- Context caching: Carbon $0.20 and Helium $0.075 per 1M cached tokens (implicit caching only, no write or storage charge); 3.1 Flash-Lite $0.025 per 1M cached tokens plus $1.00 per 1M tokens per hour storage — model pages above — checked 2026-12-21
- Batch: 50% off on all three (Batch tabs: Carbon $2.00 / $10.00 / cache $0.10; Helium $0.75 / $3.75 / $0.0375; 3.1 Flash-Lite $0.125 / $0.75 / $0.0125, storage $0.50 per 1M tokens per hour) — model pages above — checked 2026-12-21
- Also checked, not used: gemini-4-neon $3.00 / $15.00 (https://aistudio.google.com/docs/models/gemini-4-neon); gemini-4-hydrogen $1.50 / $7.50, same price as Helium (https://aistudio.google.com/docs/models/gemini-4-hydrogen); gemini-3.5-flash-lite $0.30 / $2.50 (https://aistudio.google.com/docs/models/gemini-3.5-flash-lite) — checked 2026-12-21

## Mistral
Standard tier, global endpoint (regional inference adds 10%). One price table for all models.
- Mistral Large 4 (flagship): input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-21
- Mistral 5 Flash (mid): input $0.21 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-21
- Mistral 5 Nano (smallest / cheapest): input $0.105 / output $0.30 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-21
- Caching: cached input $0.07 (Large 4) / $0.025 (5 Flash) / $0.0125 (5 Nano) per 1M tokens; no separate write price listed — https://docs.mistral.ai/inference/pricing — checked 2026-12-21
- Batch: 50% off (Batch tab: Large 4 $0.35 / $1.05 / cache $0.035; 5 Flash $0.105 / $0.30 / $0.0125; 5 Nano $0.0525 / $0.15 / $0.00625) — https://docs.mistral.ai/inference/pricing — checked 2026-12-21
- Also on the page, not used: Magistral Medium $2 / $5 (reasoning model), Mistral Small 4 $0.15 / $0.60 (no caching), Ministral 3 (3B) $0.10 / $0.10 (no caching). GLM and DeepSeek models on the same page are third-party models Mistral hosts, so they are not counted as Mistral's own.

## DeepSeek
DeepSeek offers only two chat models, so there is no separate mid-tier. Prices below are the **peak** rates
(01:00–04:00 and 06:00–10:00 UTC, Mon–Fri); off-peak rates are exactly half. We use peak as the list price so we
never understate today's cost.
- deepseek-v4-pro (DeepSeek-V4-Pro-0813, flagship): input (cache miss) $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-21
- deepseek-flash (DeepSeek-V4.1-Flash-1214, smallest / cheapest): input (cache miss) $0.30 / output $1.20 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-21
- Mid-tier: none offered (the page lists only these two models) — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-21
- Context caching (cache hit): $0.044 (v4-pro) / $0.006 (flash) per 1M tokens at peak; automatic, no write price — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-21
- Batch: no batch API listed. Off-peak pricing is 50% of peak (v4-pro $0.66 / $1.98, flash $0.15 / $0.60; cache hit $0.022 / $0.003), so the engine treats requests that can wait as running off-peak — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-21

## Open-weight on a hosted provider: GPT-OSS on Groq
Groq's Llama models (Llama 3.1 8B, Llama 3.3 70B) now show "Contact Sales" instead of a public price, so we use
OpenAI's open-weight GPT-OSS models, which Groq lists with public per-token prices. Only two production models
have public prices, so there is no separate mid-tier.
- openai/gpt-oss-120b (GPT-OSS 120B, flagship): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-21
- openai/gpt-oss-20b (GPT-OSS 20B, smallest / cheapest): input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-21
- Mid-tier: none with a public production price (Qwen3.8-27B is a preview model at $0.80 / $4.00, not for production) — https://console.groq.com/docs/models — checked 2026-12-21
- Prompt caching: automatic, no extra fee; cached input tokens get 50% off (so $0.165 for 120B, $0.085 for 20B per 1M) — https://console.groq.com/docs/prompt-caching — checked 2026-12-21
- Batch: 50% off synchronous prices, 24-hour to 7-day window. Batch does **not** stack with the caching discount: all batch tokens are billed at the batch rate — https://console.groq.com/docs/batch — checked 2026-12-21

## Meterline committed capacity
- Flat 20% off list price, as stated in the assignment brief (assumption, not a published price).
