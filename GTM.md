# Go-To-Market

> Lines marked **[assumption]** are my estimates, not measured data. I'll replace them as I learn more from the people I talk to ([CUSTOMER_CONVERSATIONS.md](./CUSTOMER_CONVERSATIONS.md)).

## Target user

The **technical co-founder or first platform engineer at a seed to Series A startup** whose product calls an LLM API in production, and whose monthly LLM bill has crossed about **$2,000** **[assumption]**. They chose a model when the product was a prototype, never revisited it, and now own the bill without having time to research every provider's price page.

Not the target: hobbyists (too little spend to matter to Meterline) and large companies with a FinOps team (they already have tools and procurement).

## The moment they need this

The trigger is a bill. Either the monthly invoice jumps after a launch, or the CFO or a co-founder asks "why is our OpenAI/Anthropic bill $15k?" **[assumption]**. They then search for things like:

- "reduce OpenAI API costs"
- "LLM cost calculator"
- "is prompt caching worth it"
- "cheaper alternative to GPT / Claude for [task]"

TokenTrim has to answer that search in under two minutes, with a number they can forward to whoever asked.

## Where they spend time online

- **Hacker News** (Show HN, and threads about LLM pricing changes).
- **Reddit:** r/LocalLLaMA, r/OpenAI, r/ClaudeAI, r/SaaS.
- **X:** the AI engineering crowd that posts price comparisons when new models ship.
- **Newsletters and communities:** Latent Space (newsletter and Discord), the AI Engineer community, Indie Hackers.
- **LinkedIn,** for founders who post about their AI stack.

I'll keep this list updated with where the people I talk to say they read about LLM pricing.

## First 100 users in 30 days, no paid budget

"User" here means someone who completes a report.

- **Week 1: launch.** Show HN post with a worked example (a real price comparison, not a pitch). Post the same example in r/LocalLLaMA and r/SaaS. Ask the 3 people I interviewed to try it and send it to one colleague each. Target: 40 reports **[assumption]**.
- **Week 2: be useful where the question is asked.** Answer existing "how do I cut my LLM bill" threads on Reddit and HN with a real calculation from TokenTrim, linked. Target: 25 more.
- **Week 3: new-model moments.** Every time a provider changes prices or ships a model, post "what this means for your bill" with a TokenTrim link pre-filled for the common workloads. Target: 20 more.
- **Week 4: direct outreach.** Message 50 founders on LinkedIn or X who have posted about their LLM bill, offering a free report for their exact workload. Target: 15 more.

## A channel only Meterline could use

Meterline already talks to teams buying committed LLM capacity. **[assumption about Meterline's business: check]** Two channels follow from that:

1. **Put TokenTrim in Meterline's sales process.** Every prospect gets a TokenTrim report before the first call, so the call starts from their own numbers.
2. **Price-change alerts to report owners.** People who saved a report with their email get a note when a price change affects their workload, with the new saving. Only Meterline has the pricing data and the reason to keep it current.

## What good week-1 numbers look like

These follow [METRICS.md](./METRICS.md) **[assumption: targets, not data]**:

- 300 visitors, 40 completed reports (about 13% completion).
- At least 10% of reports showing over $1,000/month in savings, so 4 or more.
- At least 1 of those leaving an email.
- Under 10% of AI intake calls failing.

If fewer than 10% of reports find $1k+, I'm in the wrong channels, and I'd move effort from Reddit to direct outreach.
