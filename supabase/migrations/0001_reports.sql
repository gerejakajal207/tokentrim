-- TokenTrim: saved reports (one row per "Email me this report").
-- Run once in the Supabase dashboard: SQL Editor → New query → paste → Run.

create table if not exists public.reports (
  -- Random and unguessable: this id is the public share link (/r/<id>).
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  -- Never shown on the public share page.
  email text not null check (char_length(email) between 3 and 254),
  -- The validated workload the visitor entered.
  workload jsonb not null,
  -- The engine's result, computed on the server (not sent by the browser),
  -- kept as a snapshot so a shared link shows the same numbers later.
  result jsonb not null,
  monthly_saving numeric(12, 2) not null,
  verdict text not null check (verdict in ('meterline', 'worth-it', 'already-efficient'))
);

create index if not exists reports_created_at_idx on public.reports (created_at desc);

-- Row Level Security on, with no policies: the public (anon) key can't read
-- or write anything. Only the server, using the secret key, can.
alter table public.reports enable row level security;

-- Newer Supabase projects don't give the API roles access to new tables by
-- default. The server (service_role) only needs to add and read reports.
grant select, insert on public.reports to service_role;
