-- Exile telemetry: anonymous milestone events + an aggregate-only count view.
-- Run this in the Supabase SQL editor (the project only exposes an anon key,
-- so DDL cannot be applied from the client).

create table if not exists public.exile_events (
  id bigint generated always as identity primary key,
  anon_id uuid not null,
  zone text not null,
  event text not null,
  created_at timestamptz not null default now()
);

create index if not exists exile_events_zone_event_idx
  on public.exile_events (zone, event);
create index if not exists exile_events_anon_idx
  on public.exile_events (anon_id);

alter table public.exile_events enable row level security;

-- Anonymous browsers may append events, but never read raw rows.
drop policy if exists "anon can append exile events" on public.exile_events;
create policy "anon can append exile events"
  on public.exile_events for insert to anon with check (true);

-- Aggregate view (security definer by default): exposes counts only.
create or replace view public.exile_solved_counts as
select zone, count(distinct anon_id)::bigint as solved
from public.exile_events
where event = 'zone_read'
group by zone;

grant select on public.exile_solved_counts to anon;
