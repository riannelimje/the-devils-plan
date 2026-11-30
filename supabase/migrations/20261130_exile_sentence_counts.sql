-- Exile telemetry, part 2: per-sentence and per-inscription social proof.
-- Run this after 20261129_exile_events.sql (Supabase SQL Editor).
--
-- Adds one nullable column, one index, and one aggregate-only view. Raw rows
-- stay private: the anon key can append events but can only read counts.

alter table public.exile_events
  add column if not exists inscription text;

comment on column public.exile_events.inscription is
  'Sentence id for sentence_read, inscription id for inscription_read, null for zone_read.';

create index if not exists exile_events_zone_event_inscription_idx
  on public.exile_events (zone, event, inscription);

-- One view for every social-proof level: sentence -> inscription -> zone.
create or replace view public.exile_read_counts as
select
  zone,
  event,
  inscription,
  count(distinct anon_id)::bigint as readers
from public.exile_events
where event in ('sentence_read', 'inscription_read', 'zone_read')
group by zone, event, inscription;

grant select on public.exile_read_counts to anon;

-- ---------------------------------------------------------------------------
-- One-time cleanup of the setup smoke tests (review before running)
-- ---------------------------------------------------------------------------
-- select id, zone, event, created_at
-- from public.exile_events
-- order by created_at desc
-- limit 20;
--
-- delete from public.exile_events where zone = '__smoke_test__';
-- delete from public.exile_events where id = <the single test row you find>;
