# Zone 3 — Inscription II and Guided 2.0

**Status:** plan approved, building.
**Related:** [`exile-language.md`](./exile-language.md) (confirmed readings) · [`exile-game-plan.md`](./exile-game-plan.md) (floor map and overall build).

---

## 1. What we are fixing

The initial reading of the left inscription used **"breathe."** It is wrong: the verb is **소리내다, "make a sound."** That mistake is a useful design brief. A guided mode should not just hand over the answer — it should teach the player *how to reject a plausible wrong answer* by cross-checking the wall.

Goals for this pass:

1. Build **Inscription II** (the left block) as a real, playable second inscription in Zone 3.
2. Replace the flat numeral bank with **evidence-based guided banks** that contain tempting decoys like "breathe" and "apple."
3. Give wrong guesses a **nudge that points at evidence**, never a red X or a per-glyph right/wrong mark.
4. Connect Guided mode to the **plate viewer** so cross-chamber comparison is part of the assisted path.
5. Finish with **Zone 3 READ** and a full map/ledger/card update.

---

## 2. Inscription II — content

Eight rows, confirmed in `exile-language.md`:

| # | Exile tokens | English |
|---|---|---|
| 1 | bird · can · make-a-sound | The bird can make a sound. |
| 2 | person · can · make-a-sound | The person can make a sound. |
| 3 | fruit · can · not · make-a-sound | The fruit cannot make a sound. |
| 4 | person · eat · fruit | The person eats fruit. |
| 5 | cow · eat · grass | The cow eats grass. |
| 6 | bird · eat · spider | The bird eats the spider. |
| 7 | snake · eat · bird | The snake eats the bird. |
| 8 | bird · make · nest · with · tree | The bird builds a nest from the tree. |

### New glyphs

`can`, `sound`, `not`, `fruit`, `grass`, `spider`, `snake`, `eat`, `make`, `nest`, `with`, `tree`.

The existing pictographs cover person, bird, cow, arm, leg, has and the numerals. New signs get traced SVG approximations in `ExilePictograph.tsx`, keeping the part-of-speech marker (bar = noun, dot = verb, slash = adjective, backslash = adverb).

### Structure

- Data moves into `src/lib/exile/zone3.ts` so the frozen POC keeps its own data source.
- `INSCRIPTIONS` holds two entries:
  - `counting-key` — now the **full eight-row right block**, in stone order.
  - `left-inscription` — the eight-row left block, in stone order. **Both are always visible; neither is locked.**
- Zone 3 is READ only when both inscriptions are complete.
- Assignments stay global across both inscriptions: one glyph, one meaning, everywhere.

---

## 3. Guided 2.0 — the assisted path

### 3.1 Banks with decoys

Instead of one shared numeral bank, every unknown glyph has its own option list. Decoys are chosen to be *plausible*, not random:

| Glyph | Correct | Decoys |
|---|---|---|
| sound | make a sound | **breathe**, call, speak |
| fruit | fruit | **apple**, seed, tree |
| can | can | not, and, with |
| not | not | can, and, no |
| eat | eat | make, see, have |
| snake | snake | spider, bird, worm |
| make | make | eat, build, have |
| nest | nest | tree, fruit, house |
| with | with | and, to, of |
| tree | tree | grass, nest, wood |
| grass | grass | fruit, tree, reed |
| spider | spider | bird, snake, insect |
| numerals | 0–9 | — (unchanged) |

Known glyphs stay known (nouns in the counting key; person/bird/cow in the left block), so Guided remains the lighter mode.

### 3.2 Evidence nudges

A wrong pick never shows a red mark. When a row fails, the Guided panel offers a **nudge** that names the contradiction and points at where to check:

- `sound = breathe` → *"If it were breathe, the fruit row would make no sense. Look at the bird's mouth in the mural, then check the black-hole plate in Zone 7."*
- `fruit = apple` → *"The sign is the generic fruit, not a particular kind. The cow row and the grass sign help you narrow it."*
- `bird/snake` confusion → *"Count the legs and look at the head. The spider row and the bird row share a sign — the snake does not."*

Nudges are **Guided only**. Freeform still gets zero hints.

### 3.3 Game feel

- A Guided picker shows the glyph, the number of rows it appears in, and a **1–9 shortcut** for bank options.
- Choosing a wrong option leaves the row unsolved and may reveal a nudge; choosing correctly propagates the reading to every row, as before.
- A **"Cross-check"** button in the Guided panel opens the plate viewer at a relevant chamber, turning comparison into an explicit move rather than a hidden feature.
- Progress reads `2 inscriptions · 0/8 right + 0/8 left`, so both halves are visible side by side.

### 3.4 What stays the same

- Freeform is still the default: every glyph blank, typed readings, no hints.
- No per-glyph right/wrong feedback in Freeform.
- Row-only resolution, aliases, Enter-to-next input, persistence, reset.

---

## 4. Files to change

- `docs/exile-language.md` — already updated with confirmed readings.
- `src/lib/exile/zone3.ts` — **new**: glyphs, two inscriptions, guided banks, aliases, helpers.
- `src/components/exile/ExilePictograph.tsx` — new traced glyphs.
- `src/app/games/exile/zone/3/page.tsx` — two inscription panels, guided banks, nudges, cross-check, full completion.
- `src/lib/exile/zones.ts` — no change; Zone 3 already has two inscription ids.
- `docs/exile-game-plan.md` — progress notes after the build.

The POC (`/games/exile/poc`) is frozen and keeps using `src/lib/exilePoc.ts`.

---

## 5. Acceptance checks

- The right counting key solves with all 8 rows; the left block is visible and playable from the start.
- All 8 new rows solve with typed readings in Freeform.
- Guided bank for `sound` includes "breathe"; choosing it does not solve a row and surfaces the evidence nudge.
- Guided bank for `fruit` includes "apple"; choosing it does not solve the person-eats row.
- Completing both inscriptions marks Zone 3 READ on the map, ledger, and Season 3 card.
- Refresh preserves both inscriptions; reset clears both.
- Escape closes picker/nudges/viewer; `aria-live` announces progress; `tsc` and ESLint pass.
