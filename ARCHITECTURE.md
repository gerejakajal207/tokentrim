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
