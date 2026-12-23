# Metrics

> TokenTrim is a lead-generation tool most people use a few times a year, so daily active users is the wrong metric.

## North Star metric

**Qualified savings reports per week**: reports that find at least $1,000 a month in savings and where the visitor leaves an email address. That's the moment TokenTrim has done its job for Meterline: it has found a team with a real, sizeable problem and a way to reach them. Counting all reports would reward people playing with the form; counting only booked calls would be too slow and too small to steer by in the first weeks.

## Input metrics

1. **Report completion rate**: visitors who reach the results page ÷ visitors who start the form or the AI box. Tells us whether the input is too much work (most people don't know their tokens per request).
2. **Share of reports above $1k/month saving**: tells us whether we're reaching the right audience (teams with real LLM spend) or students and hobbyists.
3. **Email capture rate on $1k+ reports**: emails left ÷ $1k+ reports. Tells us whether the result is believable and valuable enough to want to keep.

## What I'd instrument first

- Events: form started, AI intake used (and whether it succeeded or fell back), report shown (with the saving band: under $50, $50 to $1k, over $1k), email submitted, share link opened.
- Which lever produced most of the saving per report, to learn what message works in GTM.
- No personal data in analytics: the saving band, not the amount; no workload descriptions.

## What number would make me change direction

If, after the first 300 reports, fewer than 10% show more than $1,000 a month in savings, the tool is reaching the wrong people (or our assumptions are too conservative), and I'd change channels before changing the product. If over 25% find $1k+ but fewer than 5% of those leave an email, the result isn't trusted, and I'd work on showing the evidence (prices, tiers, a side-by-side example) before spending on acquisition.
