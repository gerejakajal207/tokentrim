# Customer Conversations

> Three real conversations, 10–15 minutes each, with people who pay for LLM APIs (developers, founders, engineering leads). 150–300 words each. These must be real: invented interviews are an instant rejection.

## Conversation 1

- **Name or initials:** Anonymous
- **Role:** Senior backend engineer who owns the AI features and gets asked about the bill
- **Company stage:** Series B customer support SaaS, about 80 people
- **Approximate monthly LLM spend:** About $5,500 (Claude Sonnet 4.6 support assistant about $3,600 for 150k requests; a small OpenAI model for ticket tagging; the rest internal tools, evals and staging)
- **Date:** 2026-12-24

**Quotes:**
1. "We've meant to revisit it, but it works and nobody owns that job."
2. "Saving $1,000 a month isn't worth two weeks of engineering."
3. "Misjudging a hard question costs us more than the tokens do."

**Most surprising thing they said:** A retry bug resent full conversation histories over a weekend and cost about $1,200, and finance noticed before engineering did. They'd switch models only for 40% or more off, with proof on their own tickets. When they tried TokenTrim with their real workload (150k requests, 6,000 input and 400 output tokens, 35% repeated, "good enough"), it got today's cost right at $3,600, but the suggested $93.74 on GPT-6 Luna (97% less) got a "no way." The report has no quality tier for Sonnet 4.6, so it can't say what they'd lose. By their maths, caching on their current model could save up to about $850 a month before cache-write costs, but the report shows $26 because caching is applied after the switch. The "Talk to Meterline" button felt confusing when Meterline's part was $18.75 a month. They wouldn't leave an email because the form says Meterline may contact them, but would share a link they could get without one.

**What it changed in the product:** Nothing yet: the conversation happened on the last day. It gives me a clear next list: a "keep my model" view that shows caching and batch on the current model first; a quality test on the user's own prompts; migration effort next to the saving; share links without an email; and only showing the Meterline call to action when Meterline's own part of the saving is meaningful.

## Conversation 2

- **Name or initials:**
- **Role:**
- **Company stage:**
- **Approximate monthly LLM spend:**
- **Date:**

**Quotes:**
1. ""
2. ""
3. ""

**Most surprising thing they said:**

**What it changed in the product:**

## Conversation 3

- **Name or initials:**
- **Role:**
- **Company stage:**
- **Approximate monthly LLM spend:**
- **Date:**

**Quotes:**
1. ""
2. ""
3. ""

**Most surprising thing they said:**

**What it changed in the product:**
