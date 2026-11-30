# Exile — player counts and "others solved this"

**Status:** zone-level social proof is live and verified. Per-sentence and per-block proof is built on the client; run `supabase/migrations/20261130_exile_sentence_counts.sql` once in the Supabase SQL editor to enable it. Until then the row/block lines stay hidden and the zone line keeps working.
**Related:** [`exile-game-plan.md`](./exile-game-plan.md) · [`exile-zone3-build.md`](./exile-zone3-build.md)

> Sections 3–6 preserve the original design sketch. Sections 10–11 are the shipped implementation — use those for setup.

---

## 1. What we want

1. Know how many people enter the Exile and how many finish each chamber.
2. Optionally show **"X others have solved this"** as quiet social proof.

Yes, the social line is feasible. The site already has two pieces we can use:

- **Vercel Analytics** is mounted in `src/app/layout.tsx` — good for our own funnel dashboard.
- **Supabase** is configured in `src/lib/supabase.ts` and already used by the Magic Square leaderboard — good for a count the browser can read back.

Vercel Analytics alone cannot power the "X others" line: we can send events but the client cannot query them. Supabase can, so it is the recommended source for the displayed number.

---

## 2. Privacy rules (non-negotiable)

- No names, emails, accounts, or IP addresses stored.
- Each browser generates a random **anonymous ID** (`crypto.randomUUID()`) kept in `localStorage`. It is not tied to a person and can be cleared by clearing site data.
- Only milestone events are stored, never glyph answers or reading content.
- The anon browser can **insert** events but cannot **select raw rows**. Counts come from a `security definer` function so no event data is exposed.
- No consent banner for anonymous aggregate counts, but a small disclosure in the footer: *"Anonymous progress counts."*
- Any failure is silent: if tracking or counting fails, the game still works and the social line simply does not appear.

---

## 3. Data model (Supabase, one-time setup)

```sql
create table exile_events (
  id bigint generated always as identity primary key,
  anon_id uuid not null,
  zone text not null,          -- '3', '4', 'c', …
  event text not null,         -- 'opened' | 'inscription_read' | 'zone_read'
  created_at timestamptz not null default now()
);

create index exile_events_zone_event_idx on exile_events (zone, event);
create index exile_events_anon_idx on exile_events (anon_id);

alter table exile_events enable row level security;

create policy "anon can append exile events"
  on exile_events for insert to anon with check (true);
-- deliberately NO select policy

create or replace function exile_solved_count(p_zone text, p_exclude uuid)
returns bigint
language sql
security definer
set search_path = public
as $$
  select count(distinct anon_id)
  from exile_events
  where zone = p_zone
    and event = 'zone_read'
    and anon_id <> p_exclude;
$$;

grant execute on function exile_solved_count(text, uuid) to anon;
```

One row per milestone, deduplicated by `anon_id` in the count. Retrying an event is harmless if we add a client-side "already sent" flag in `localStorage`.

---

## 4. Events

| Event | When | Stored in Supabase | Sent to Vercel |
|---|---|---|---|
| `prologue_start` / `prologue_skip` | first visit | no | yes |
| `zone_opened` | chamber sheet or zone page opened | no | yes |
| `inscription_read` | an inscription completes | yes | yes |
| `zone_read` | all inscriptions complete | **yes** | yes |
| `assisted_mode_used` | Guided selected | no | yes |
| `zone_reset` | reset confirmed | no | yes |
| `tutorial_start` / `tutorial_step_complete` / `tutorial_skipped` / `tutorial_complete` | first-run coach mark | no | yes |
| `plate_swipe` | viewer moved to another plate | no | yes (low volume, optional) |

Supabase stores only the solved milestones — that is all the social line needs. Vercel gets the funnel for our own analysis.

---

## 5. Client module

`src/lib/exile/telemetry.ts`:

- `getAnonId()` — create/read the random UUID in `localStorage`.
- `trackExileEvent(event, detail?)` — fire-and-forget insert + Vercel `track()`; swallow all errors.
- `getOthersCount(zoneId)` — calls the `exile_solved_count` RPC with our own anon ID excluded; returns `number | null` (null = unavailable).
- Cache the count in `sessionStorage` for 5 minutes so we don't query on every render.

No new dependency: Supabase client and `@vercel/analytics` are already installed.

---

## 6. "X others have solved this" UI

**Component:** `src/components/exile/OthersRead.tsx`

Placement:

- **Chamber sheet** (hub) — under the status chip, for any zone with a plate.
- **Zone 3 completion panel** — after the "Zone III solved" heading.
- Not on the card or the map seals (too small, and it would compete with the art).

Copy thresholds:

| Count | Copy |
|---|---|
| `null` (count unavailable) | nothing rendered |
| `0` | *"Be the first to solve this chamber."* |
| `1` | *"1 other has solved this chamber."* |
| `2–99` | *"X others have solved this chamber."* |
| `100+` | *"100+ others have solved this chamber."* (rounded, avoids fake precision) |

- Wording uses **solved**. Solving is the achievement; reading the translation is the reward that follows it.
- Shown before solving too (it is social proof, not an answer hint), but it never names glyph meanings.
- Subtle mono text, low contrast, no badge or number highlight.

---

## 7. Rollout

1. **Phase A — backend:** run the SQL above; add `telemetry.ts`; verify RPC from the browser with a test anon ID.
2. **Phase B — events:** wire milestones in the hub, zone page, and plate viewer. Check the Vercel dashboard receives them.
3. **Phase C — social line:** add `OthersRead` to the chamber sheet and Zone 3 completion panel; test the 0/1/2/100+ states by seeding test rows.
4. **Phase D — cleanup:** remove test rows, confirm no raw-row access from the client, add footer disclosure, update docs.

---

## 8. Acceptance checks

- Two browsers completing Zone 3 produce a count of 1 for the second browser (self excluded, no double count).
- Refreshing does not increment the count.
- Blocking Supabase (offline / failed RPC) hides the social line and leaves the game fully playable.
- Vercel Analytics shows `prologue_start → zone_opened → inscription_read → zone_read`.
- No PII appears in `exile_events`.
- `tsc` and ESLint pass.

---

## 9. Open questions

1. Use **"read"** or **"solved"** in the social copy? (Decision: solved — solving is the satisfying action.)
2. Should the count be global forever, or last-30-days? (Recommendation: global; simpler and more meaningful.)
3. Show the line on all 14 chambers or only playable ones? (Recommendation: only chambers with a plate.)
4. Do we want an explicit opt-out toggle for privacy, given the ID is anonymous? (Recommendation: no toggle; just the footer disclosure.)

---

## 10. Built

- `src/lib/exile/telemetry.ts` — anonymous ID, fire-and-forget Vercel events, one read insert per milestone per browser, cached aggregate counts with self excluded.
- `src/components/exile/OthersRead.tsx` — the 0 / 1 / 2+ / 100+ copy, renders nothing when the count is unavailable.
- Events wired: prologue start/enter/skip/leave, zone opened, plates opened/swiped, sentence read, inscription read, zone read, assisted mode, reset.
- `OthersRead` placed in the chamber sheet, inscription headers, sentence read stamps, and the Zone 3 completion panel; footer disclosure in the hub and Zone 3.
- SQL migrations: `20261129_exile_events.sql` (zone level) and `20261130_exile_sentence_counts.sql` (sentence + block levels).

Decisions taken: **"solved"** wording and **all-time** counts.

---

## 11. Per-sentence social proof (built)

### What the player sees

Social proof now follows the same ladder as the puzzle:

| Where | When it appears | Copy |
|---|---|---|
| **Sentence row** | The instant a row resolves | `solved · 14 others` inside the existing green solved stamp. Hidden when the count is 0. |
| **Inscription header** | The block is complete | *"9 others have solved this block."* / *"Be the first to solve this block."* |
| **Zone completion panel** | Both blocks are complete | *"12 others have solved this chamber."* / *"Be the first to solve this chamber."* |

Counts are always **other browsers**, never the player's own. The row count is deliberately inside the solved stamp, so it is part of the reward rather than a new box competing for attention. All three levels use the same muted mono type, the same `formatOthers` thresholds (`1 other`, `X others`, `100+ others`), and the same hide-on-failure rule.

### Supabase setup

Run **`supabase/migrations/20261130_exile_sentence_counts.sql`** in the Supabase SQL editor. It is safe to re-run. It adds:

```sql
alter table public.exile_events
  add column if not exists inscription text;

create index if not exists exile_events_zone_event_inscription_idx
  on public.exile_events (zone, event, inscription);

create or replace view public.exile_read_counts as
select zone, event, inscription, count(distinct anon_id)::bigint as readers
from public.exile_events
where event in ('sentence_read', 'inscription_read', 'zone_read')
group by zone, event, inscription;

grant select on public.exile_read_counts to anon;
```

`inscription` holds a **sentence id** for `sentence_read` (`person-2`, `sound-bird`), an **inscription id** for `inscription_read` (`counting-key`, `left-inscription`), and `null` for `zone_read`. The view returns counts only; raw rows remain unreadable by the anon key.

The original `exile_solved_counts` view stays in place. The chamber sheet and the Zone 3 completion fallback use it, so the zone line keeps working even before the new migration is applied.

### Client and events

- `src/lib/exile/telemetry.ts`
  - `trackExileEvent('sentence_read', { zone, inscription })` — one insert per solved row per browser, deduped by `anon_id` in the view and by a `localStorage` sent flag on the client.
  - `getReadCounts(zone)` — one request for all three levels, 5-minute success cache (30 seconds after a failure), self excluded.
  - `formatOthers(count)` — shared `1 other` / `X others` / `100+ others` formatting.
- `src/lib/exile/useReadCounts.ts` — one shared fetch per zone page.
- `src/components/exile/OthersRead.tsx` — accepts either a `zoneId` (self-fetching) or a controlled `count` (no duplicate query), plus `subject: 'block' | 'chamber'`. The component name uses the old internal name; all player-facing copy says "solved".
- `src/app/games/exile/zone/3/page.tsx` — tracks each row on its **transition** to resolved, so reloading a saved chamber does not re-count old rows.

### HCI heuristics used

1. **Visibility of system status** — the count appears only after the row is solved; it never leaks an answer or spoils an unsolved row.
2. **Match between system and the real world** — the copy names the actual action: *solve*, *block*, *chamber*; no "score", "streak", or "percentile".
3. **Aesthetic and minimalist design** — one pill inside the existing solved stamp, one line under the block title, one line at completion. No new panels, badges, or colour systems.
4. **Recognition rather than recall** — the number sits exactly where the achievement happened, so the player does not have to remember or hunt for it.
5. **Consistency and standards** — the same component, type scale, thresholds, and failure behaviour at every level.
6. **Help users recognise, diagnose, and recover from errors** — if Supabase is blocked or the migration has not run, the line disappears and the game remains fully playable. No error toast, no retry loop.
7. **Aesthetic-usability effect** — the social line is quiet enough to preserve the chamber's atmosphere, which is the reason people stay in the fiction.

### Persuasion principles used

1. **Social proof (Cialdini)** — seeing that other solvers cracked the same row reduces the "am I doing this right?" hesitation at the exact moment of success.
2. **Small wins / goal-gradient** — row → block → chamber mirrors the player's progress bar. Each solved row makes the next one feel closer.
3. **Status and esteem** — when the count is zero, *"Be the first…"* frames the player as a discoverer rather than a latecomer.
4. **Commitment and consistency** — every solved stamp is a visible tally of a chosen identity ("I am cracking this wall"), which makes returning to finish the next block more natural.
5. **Unity** — "others" implies a community of solvers without exposing who they are.
6. **No dark patterns** — counts are real, all-time, never fabricated; there is no fake scarcity, countdown, loss framing, or notification pressure. The line is absent at zero on rows rather than showing "0 others" as a negative signal.

### Acceptance checks for this layer

- Solving one row shows `solved · N others` only if N > 0; N excludes this browser.
- Reloading a completed saved chamber does not add another `sentence_read`.
- Completing a block shows the block line; completing both shows the chamber line.
- If `exile_read_counts` is missing, the row and block lines hide; the chamber line falls back to the original zone view. No game action is blocked.
- No raw `exile_events` rows are readable with the anon key.
- `npx tsc --noEmit` and ESLint pass.

---

## 12. Onboarding funnel

The first-run coach mark emits Vercel-only events (no Supabase rows, no PII):

| Event | When |
|---|---|
| `tutorial_start` | tutorial begins after the prologue, or is replayed |
| `tutorial_step_complete` | one of the four steps is completed by a real game action |
| `tutorial_skipped` | Skip or Esc used, with the step recorded |
| `tutorial_complete` | the player focuses the first answer box |

Because the provider lives in `src/app/games/exile/layout.tsx`, state survives hub → chamber navigation. The useful production funnel is `tutorial_start → step 1 → step 2 → step 3 → tutorial_complete`; compare skip rate and Zone 3 entry rate against the Vercel funnel events above.
