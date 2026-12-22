# Model Tiers

Quality tiers per task type, used by the cost engine to decide which cheaper models still meet a user's quality requirement. Every placement comes from a public leaderboard, linked below with the date I read it. The same table lives in code in `src/lib/tiers.ts`.

## How tiers map to the user's quality requirement

| User picks | Allowed tiers |
| --- | --- |
| Must stay frontier | Tier 1 only |
| Good enough is fine | Tier 1 or Tier 2 |
| Cheapest that works | Tier 1, 2 or 3 |

## Where the scores come from

All scores are from **Arena** (formerly LMArena), which ranks models from blind, side-by-side human votes. Each task type uses the Arena board closest to it:

| Task type | Arena board | Link | Checked |
| --- | --- | --- | --- |
| Chat | Text, Overall (432 models) | https://arena.ai/leaderboard/chat/text | 2026-12-21 |
| Classification / extraction | Text, Instruction Following (432 models) | https://arena.ai/leaderboard/chat/text/instruction-following | 2026-12-21 |
| Summarisation | Text, Longer Query (410 models) | https://arena.ai/leaderboard/chat/text/longer-query | 2026-12-21 |
| Code generation | Text, Coding (427 models) | https://arena.ai/leaderboard/chat/text/coding | 2026-12-21 |
| RAG / Q&A | Text, Longer Query (410 models) | https://arena.ai/leaderboard/chat/text/longer-query | 2026-12-21 |
| Agentic / multi-step | Agent Arena Index (66 models, board dated 2026-12-18) | https://arena.ai/leaderboard/agent | 2026-12-21 |

## Tier definitions

The Text boards use an Elo-style rating, so a gap in points means the same thing on every board. I measure each model against the **#1 model on that board** (any lab, not only our 16):

- **Tier 1 (frontier):** within 60 points of #1. A 60-point gap means the model still wins about 41% of head-to-head votes against the leader.
- **Tier 2 (strong):** 61 to 120 points behind #1 (wins about 33% or more against the leader).
- **Tier 3 (good enough):** more than 120 points behind #1, or not on the board.

The Agent Arena Index is on a different, wider scale (1,448 down to about 1,000 across only 66 models), so a points rule does not carry over. For agentic work I use rank instead: **Tier 1 = rank 1–10, Tier 2 = rank 11–40, Tier 3 = rank 41 or lower, or not listed.**

Each model is scored by its best listed setting on Arena (for example "GPT-6.3 Astra (Max)"). Ratings below are rounded; the 95% confidence range is in brackets.

## Chat

Board #1: GPT-6.3 Astra (Max), 1,552. Tier 1 ≥ 1,492, Tier 2 ≥ 1,432.

| Model | Arena entry | Rank | Rating | Tier |
| --- | --- | --- | --- | --- |
| gpt-6.3-astra | GPT-6.3 Astra (Max) | 1 | 1,552 (1,541–1,562) | 1 |
| gemini-4-carbon | Gemini 4 Carbon (High) | 2 | 1,528 (1,522–1,535) | 1 |
| claude-fable-5-2 | Claude Fable 5.2 (Max) | 6 | 1,506 (1,499–1,513) | 1 |
| gemini-helium | Gemini Helium (xHigh) | 14 | 1,497 (1,487–1,506) | 1 |
| claude-sonnet-5-5 | Claude Sonnet 5.5 (xHigh) | 50 | 1,473 (1,468–1,479) | 2 |
| gpt-6.2-sol | GPT-6.2 Sol (Max) | 60 | 1,466 (1,460–1,472) | 2 |
| deepseek-v4-pro | DeepSeek-V4-Pro (High, 20260813) | 66 | 1,464 (1,457–1,471) | 2 |
| mistral-5-flash | Mistral 5 Flash (max) | 100 | 1,443 (1,431–1,455) | 2 |
| gpt-6-luna | GPT-6 Luna (Max) | 107 | 1,441 (1,438–1,445) | 2 |
| deepseek-flash | DeepSeek-V4-Flash (proxy, see judgment notes) | 115 | 1,436 | 2 |
| gemini-3.1-flash-lite | Gemini 3.1 Flash-Lite Preview | 121 | 1,433 (1,429–1,437) | 2 |
| mistral-5-nano | Mistral 5 Nano (max) | 137 | 1,425 (1,413–1,437) | 3 |
| mistral-large-4 | Mistral Large 4 | 139 | 1,424 (1,418–1,430) | 3 |
| claude-haiku-5-5 | Claude Haiku 5.5 (High) | 141 | 1,423 (1,418–1,428) | 3 |
| openai/gpt-oss-120b | gpt-oss-120b | 232 | 1,352 (1,347–1,356) | 3 |
| openai/gpt-oss-20b | gpt-oss-20b | 283 | 1,318 (1,311–1,324) | 3 |

## Classification / extraction

Board #1: Gemini 4 Carbon (High), 1,537. Tier 1 ≥ 1,477, Tier 2 ≥ 1,417.

| Model | Arena entry | Rank | Rating | Tier |
| --- | --- | --- | --- | --- |
| gemini-4-carbon | Gemini 4 Carbon (High) | 1 | 1,537 (1,527–1,547) | 1 |
| gpt-6.3-astra | GPT-6.3 Astra (Max) | 2 | 1,532 (1,515–1,548) | 1 |
| claude-fable-5-2 | Claude Fable 5.2 (Max) | 9 | 1,502 (1,490–1,513) | 1 |
| gemini-helium | Gemini Helium (xHigh) | 25 | 1,482 (1,468–1,497) | 1 |
| claude-sonnet-5-5 | Claude Sonnet 5.5 (xHigh) | 30 | 1,478 (1,470–1,486) | 1 |
| deepseek-v4-pro | DeepSeek-V4-Pro (High, 20260813) | 58 | 1,461 (1,451–1,471) | 2 |
| gpt-6.2-sol | GPT-6.2 Sol (Max) | 60 | 1,459 (1,451–1,466) | 2 |
| mistral-5-flash | Mistral 5 Flash (max) | 88 | 1,444 (1,425–1,462) | 2 |
| gpt-6-luna | GPT-6 Luna (Max) | 103 | 1,434 (1,429–1,438) | 2 |
| deepseek-flash | DeepSeek-V4-Flash (proxy) | 109 | 1,428 | 2 |
| mistral-large-4 | Mistral Large 4 | 112 | 1,427 (1,418–1,435) | 2 |
| claude-haiku-5-5 | Claude Haiku 5.5 (High) | 118 | 1,424 (1,417–1,432) | 2 |
| mistral-5-nano | Mistral 5 Nano (max) | 129 | 1,417 (1,399–1,436) | 2 |
| gemini-3.1-flash-lite | Gemini 3.1 Flash-Lite Preview | 147 | 1,409 (1,404–1,414) | 3 |
| openai/gpt-oss-120b | gpt-oss-120b | 249 | 1,323 (1,316–1,330) | 3 |
| openai/gpt-oss-20b | gpt-oss-20b | 303 | 1,281 (1,269–1,293) | 3 |

## Summarisation

Board #1: Gemini 4 Carbon (High), 1,552. Tier 1 ≥ 1,492, Tier 2 ≥ 1,432.

| Model | Arena entry | Rank | Rating | Tier |
| --- | --- | --- | --- | --- |
| gemini-4-carbon | Gemini 4 Carbon (High) | 1 | 1,552 (1,542–1,561) | 1 |
| gpt-6.3-astra | GPT-6.3 Astra (Max) | 2 | 1,548 (1,533–1,563) | 1 |
| claude-fable-5-2 | Claude Fable 5.2 (Max) | 8 | 1,517 (1,506–1,527) | 1 |
| gemini-helium | Gemini Helium (xHigh) | 15 | 1,509 (1,495–1,522) | 1 |
| claude-sonnet-5-5 | Claude Sonnet 5.5 (xHigh) | 37 | 1,488 (1,481–1,495) | 2 |
| deepseek-v4-pro | DeepSeek-V4-Pro (High, 20260813) | 63 | 1,475 (1,466–1,484) | 2 |
| gpt-6.2-sol | GPT-6.2 Sol (Max) | 69 | 1,471 (1,464–1,479) | 2 |
| deepseek-flash | DeepSeek-V4-Flash (proxy) | 103 | 1,448 | 2 |
| gpt-6-luna | GPT-6 Luna (Max) | 106 | 1,448 (1,443–1,452) | 2 |
| mistral-5-flash | Mistral 5 Flash (max) | 126 | 1,437 (1,420–1,454) | 2 |
| gemini-3.1-flash-lite | Gemini 3.1 Flash-Lite Preview | 142 | 1,429 (1,424–1,434) | 3 |
| mistral-large-4 | Mistral Large 4 | 146 | 1,427 (1,419–1,435) | 3 |
| claude-haiku-5-5 | Claude Haiku 5.5 (High) | 153 | 1,422 (1,415–1,429) | 3 |
| mistral-5-nano | Mistral 5 Nano (max) | 156 | 1,421 (1,403–1,438) | 3 |
| openai/gpt-oss-120b | gpt-oss-120b | 280 | 1,324 (1,317–1,332) | 3 |
| openai/gpt-oss-20b | gpt-oss-20b | 300 | 1,304 (1,290–1,317) | 3 |

## Code generation

Board #1: GPT-6.3 Astra (Max), 1,582. Tier 1 ≥ 1,522, Tier 2 ≥ 1,462.

| Model | Arena entry | Rank | Rating | Tier |
| --- | --- | --- | --- | --- |
| gpt-6.3-astra | GPT-6.3 Astra (Max) | 1 | 1,582 (1,559–1,604) | 1 |
| gemini-4-carbon | Gemini 4 Carbon (High) | 3 | 1,557 (1,544–1,569) | 1 |
| gemini-helium | Gemini Helium (xHigh) | 11 | 1,547 (1,526–1,568) | 1 |
| claude-fable-5-2 | Claude Fable 5.2 (Max) | 27 | 1,531 (1,516–1,546) | 1 |
| gpt-6.2-sol | GPT-6.2 Sol (Max) | 48 | 1,518 (1,508–1,527) | 2 |
| claude-sonnet-5-5 | Claude Sonnet 5.5 (xHigh) | 54 | 1,516 (1,507–1,526) | 2 |
| mistral-5-nano | Mistral 5 Nano (max) | 56 | 1,515 (1,492–1,539) | 2 |
| mistral-5-flash | Mistral 5 Flash (max) | 73 | 1,509 (1,486–1,532) | 2 |
| deepseek-v4-pro | DeepSeek-V4-Pro (High, 20260813) | 84 | 1,503 (1,492–1,515) | 2 |
| gpt-6-luna | GPT-6 Luna (Max) | 91 | 1,501 (1,496–1,506) | 2 |
| claude-haiku-5-5 | Claude Haiku 5.5 (High) | 108 | 1,490 (1,481–1,499) | 2 |
| mistral-large-4 | Mistral Large 4 | 115 | 1,488 (1,477–1,498) | 2 |
| deepseek-flash | DeepSeek-V4-Flash (proxy) | 119 | 1,484 | 2 |
| gemini-3.1-flash-lite | Gemini 3.1 Flash-Lite Preview | 162 | 1,457 (1,451–1,463) | 3 |
| openai/gpt-oss-120b | gpt-oss-120b | 239 | 1,389 (1,381–1,397) | 3 |
| openai/gpt-oss-20b | gpt-oss-20b | 265 | 1,368 (1,355–1,381) | 3 |

## RAG / Q&A

Same board as summarisation (Longer Query), so the same tiers. See "Where I used judgment".

| Model | Tier |
| --- | --- |
| gemini-4-carbon, gpt-6.3-astra, claude-fable-5-2, gemini-helium | 1 |
| claude-sonnet-5-5, deepseek-v4-pro, gpt-6.2-sol, deepseek-flash, gpt-6-luna, mistral-5-flash | 2 |
| gemini-3.1-flash-lite, mistral-large-4, claude-haiku-5-5, mistral-5-nano, openai/gpt-oss-120b, openai/gpt-oss-20b | 3 |

## Agentic / multi-step

Agent Arena Index, rank-based tiers (see above). #1: Claude Fable 5.2 (Max), 1,448.

| Model | Arena entry | Rank | Index | Tier |
| --- | --- | --- | --- | --- |
| claude-fable-5-2 | Claude Fable 5.2 (Max) | 1 | 1,448 (1,425–1,471) | 1 |
| gpt-6.3-astra | GPT-6.3 Astra (Max) | 2 | 1,396 (1,370–1,421) | 1 |
| gemini-4-carbon | Gemini 4 Carbon (High) | 5 | 1,314 (1,306–1,322) | 1 |
| claude-sonnet-5-5 | Claude Sonnet 5.5 (Max) | 7 | 1,289 (1,250–1,327) | 1 |
| gemini-helium | Gemini Helium (xHigh) | 9 | 1,285 (1,262–1,308) | 1 |
| gpt-6.2-sol | GPT-6.2 Sol (Max) | 18 | 1,220 | 2 |
| mistral-5-flash | Mistral 5 Flash (max) | 26 | 1,162 | 2 |
| deepseek-flash | DeepSeek-V4.1-Flash-20261214 (Max) | 28 | 1,156 | 2 |
| claude-haiku-5-5 | Claude Haiku 5.5 (High) | 39 | 1,102 | 2 |
| gpt-6-luna | GPT-6 Luna (Max) | 46 | 1,091 | 3 |
| mistral-5-nano | Mistral 5 Nano (max) | 53 | 1,064 | 3 |
| mistral-large-4 | Mistral Large 4 | 62 | 1,016 | 3 |
| deepseek-v4-pro | not listed | – | – | 3 |
| gemini-3.1-flash-lite | not listed | – | – | 3 |
| openai/gpt-oss-120b | not listed | – | – | 3 |
| openai/gpt-oss-20b | not listed | – | – | 3 |

## Where I used judgment

- **Board per task type.** Arena has no board called "classification", "summarisation" or "RAG". I used Instruction Following for classification/extraction (the job is mostly following a strict output format), and Longer Query for both summarisation and RAG/Q&A (both send the model a long input and ask for an answer grounded in it). Arena's Document board fits RAG better, but it lists only 2 of our 16 models, so it can't rank them.
- **DeepSeek Flash on the Text boards.** We price DeepSeek-V4.1-Flash-1214, which is on the Agent board but not yet on any Text board. For the Text boards I used its predecessor, DeepSeek-V4-Flash, as a stand-in. On the Agent board the newer version scores higher than the older one (1,156 vs 1,103 for the 20261017 build), so the stand-in is more likely to understate it than overstate it.
- **Not listed means Tier 3.** If a model isn't on a board, I don't assume it's good at that task. It is only offered when the user picks "cheapest that works".
- **Best listed setting.** Arena scores many models at several reasoning settings. I used each model's best entry. Higher settings produce more output tokens, so the real per-request cost can be higher than a plain price comparison suggests. The engine works from the user's own token counts, so this does not change our maths, but it is worth saying on the report.
- **Close calls at the borders.** Some models sit a few points from a tier line, inside each other's confidence range: Gemini Helium (Chat, 5 points into Tier 1), Mistral 5 Nano (Classification, right on the Tier 2 line), Gemini 3.1 Flash-Lite vs Claude Haiku 5.5 on Chat (10 points apart, different tiers). I kept the rule as written rather than nudging models by hand, so the tiers can be re-run the same way when the boards change.
- **Mistral Large 4 lands in Tier 3 on several tasks.** It is Mistral's flagship by price, but on these boards it scores below Mistral 5 Flash and Nano. I followed the scores, not the product name.
- **These boards move.** Arena updates often. The dates above are when I read them; re-check before relying on a placement.

## Older models have no tier

The 9 older models in `pricing.ts` (GPT-4o, GPT-4o mini, GPT-4.1, GPT-4.1 mini, GPT-5.4, Claude Sonnet 4.6, Sonnet 4.5, Opus 4.8, Haiku 4.5) can be picked as the model someone uses today, so we can price their current bill. They have no tier here, so the engine never recommends them or routes to them, and the result says "older model with no quality tier" instead of claiming it does or doesn't meet the user's quality bar.
