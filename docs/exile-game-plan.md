# The Exile — Game Design & Build Plan

**Status:** Phase 1 built. The hub (`/games/exile`), prologue, 14-zone map, chamber ledger, and Zone 3 chamber (`/games/exile/zone/3`) are live. Zone 3 is 1/2 inscriptions; the other 13 chambers are sealed or in transcription.
**Last updated:** 2026-11-29
**Related:** [`docs/exile-language.md`](./exile-language.md) — language notes · [`docs/exile-zone3-build.md`](./exile-zone3-build.md) — Inscription II and Guided 2.0 · [`docs/exile-telemetry-plan.md`](./exile-telemetry-plan.md) — player counts and social proof.
**Routes:** `/games/exile` (hub) · `/games/exile/zone/3` (live chamber) · `/games/exile/poc` (dev reference)

---

## 0. Assets & source of truth

| Asset | Path | Size | Use |
|---|---|---|---|
| Full floor | `public/images/exile/exile-full-hieroplyphs.webp` | 922 × 918 | The map: 14 numbered zones (The Center is Zone 7) |
| Zone 3 panel | `public/images/exile/zone3-panel.jpg` | 2000 × 1117 | Zone 3 inscription + mural, high-res |
| Chamber plates | `public/images/exile/zones/` | various | Swipeable comparison viewer — all 14 plates |
| Card art | `public/images/exile/exile-game.jpeg` | 738 × 414 | Season 3 card / social preview |

**Important:** the full floor image is low-resolution. It is fine as a darkened map background, but each zone page needs a high-resolution crop of its own panel. We now have **all 14 plates**: zones 1–14, with The Center as Zone 7. The blank panel on the floor has no plate. Zone 2 is a low-res gold crop from the floor; the rest are high-res blue rubbings.

**The floor vs. the rubbing:** the full floor is gold-on-black; the Zone 3 panel is blue-on-white. Both are canon. Treat the gold floor as the place, and the blue panel as the paper rubbing / artifact the player studies. That contrast is useful: the blue panel is the only cool object in a warm dark room.

---

## 1. The real floor: 14 zones, not 6

### 1.1 What happened

The first plan proposed six zones derived from the narrative in Stella Jang's notes. That was a **story arc**, not the floor plan. The full image has **15 boxes: 14 panels plus the central compass**. One panel is blank, so the game has **14 zones**: panels 1–6, The Center as Zone 7, and panels 8–14. Zone 3 is the panel already implemented in the POC, and it is the first one we are solving.

### 1.2 The floor

- **14 zones**: panels 1–6, **The Center as Zone 7** (the four-colour compass), and panels 8–14.
- The blank panel (original **#7**) is **not a zone**. It stays as empty stone on the map, with no seal.
- Inscribed panels run 1–6 and 8–14 around the floor. The Center sits in the middle and carries the freed number **7**, so the display order is continuous.
- Zone 3 is the first playable chamber. The release order does **not** have to be 1 → 14.
- The blank panel is omitted; **The Center inherits number 7**. Numbering runs **1–14** with no jump.

### 1.3 Zone map

Working names are provisional; they describe what is visibly drawn. Actual readings will be confirmed panel by panel.

| # | Working name | Box `(x1,y1 → x2,y2)` | Visual | Proposed mechanic | Status |
|---|---|---|---|---|---|
| 1 | **The Path** | `13,13 → 185,182` | Figure walking a winding path toward a tree; glyph block | Direction / sequence; "goes to" | Sealed |
| 2 | **The Arrows** | `190,13 → 368,182` | Dense text with arrows between clauses | **Reordering game:** rearrange glyph pieces into a sentence; Korean written under the parts lets you form words. Self-contained — it does not feed the other chambers. | Sealed |
| 3 | **The Counting Wall** | `373,13 → 644,182` | Left inscription + centre mural + right counting key | Pictographs + numerals; shared signs | **Live — counting key** |
| 4 | **God's Test** | `648,13 → 909,383` | Title glyph, text block, 7×7 grid | The Trial of God; link to 49 Magic Square | **In transcription** |
| 5 | **The Constellation** | `13,184 → 278,383` | Star pattern + figure + text | Connect stars into a glyph; celestial sentence | Sealed |
| 6 | **The Lines** | `282,184 → 397,383` | Eight-line text block | Grammar: plural marker, repetition, word order | Sealed |
| 8 | **The Numbers** | `525,184 → 643,383` | Vertical oval filled with glyphs | Numerals / counting; read the oval sequence | Sealed |
| 9 | **The Duel** | `13,389 → 284,610` | Figure pierced by spears; small spearmen around | Capacity / duel; one or two die | Sealed |
| 10 | **The Hanged** | `633,389 → 909,619` | Figure hanging from a branch, wrapped in rope | Life / death; negation | Sealed |
| 11 | **The Rules** | `13,616 → 284,901` | Two title glyphs + six lines | The escape rules; capacity | Sealed |
| 12 | **The Orrery** | `633,624 → 909,726` | Circular star map + text | Time / days; the sixth day | Sealed |
| 13 | **The Feast** | `286,733 → 633,901` | Birds and animals piled on a branch | Predator / prey; eats / feeds | Sealed |
| 14 | **The Three Faces** | `633,733 → 909,901` | Three faces with text above each | Plural / people; they / we | Sealed |
| 7 | **The Center** | `286,389 → 633,726` | Four-colour compass | Hub + final chamber; the chamber ledger | Hub — sealed |

**Zone count:** 13 numbered panels + The Center (Zone 7) = **14 zones**. The blank panel is omitted and The Center inherits its number, so the numbering runs **1–14** with no gaps. The plate viewer follows that same order.

**Zone 2 note:** the arrows panel is a *reordering* game — the player rearranges hieroglyph pieces into a sentence, and Korean written under each part helps form words. It stands alone: nothing in Zone 2 is required by, or feeds into, the other chambers. Treat it as an optional linguistic side-game when it is built.

### 1.4 Hotspot data

Use these pixel boxes against the 922 × 918 image. They follow the visible panel frames, including the resized Zone 13 reference box. Render them as an SVG overlay with `viewBox="0 0 922 918"`; position the seals with percentages so they stay aligned at any size.

```ts
export const FLOOR = { width: 922, height: 918 } as const

export const ZONE_BOXES = [
  { id: 1,  box: [13, 13, 185, 182] },
  { id: 2,  box: [190, 13, 368, 182] },
  { id: 3,  box: [373, 13, 644, 182] },
  { id: 4,  box: [648, 13, 909, 383] },
  { id: 5,  box: [13, 184, 278, 383] },
  { id: 6,  box: [282, 184, 397, 383] },
  { id: 8,  box: [525, 184, 643, 383] },
  { id: 9,  box: [13, 389, 284, 610] },
  { id: 10, box: [633, 389, 909, 619] },
  { id: 11, box: [13, 616, 284, 901] },
  { id: 12, box: [633, 624, 909, 726] },
  { id: 13, box: [286, 733, 633, 901] },
  { id: 14, box: [633, 733, 909, 901] },
] as const

// Zone 7, The Center — the compass in the middle of the floor.
export const CENTER_BOX = [286, 389, 633, 726] as const

// The blank panel is empty stone: no seal, no zone, no number.
export const BLANK_BOX = [398, 184, 525, 383] as const
```

### 1.5 Zone 7 — The Center

The compass is **Zone 7, The Center**, a zone and the map's hub. Use it for:

- The **chamber ledger** — one slot per zone (14 slots), arranged around the centre.
- **Progress rings** for the chambers.
- The **final door** once every chamber is solved.
- A visual anchor that makes the 13-panel map feel like one floor rather than a grid of cards.

Its four colours (red / purple / blue / white) can later group the zones into four domains, but do **not** assign meanings until they are confirmed. For now, treat them as decoration and orientation.

### 1.6 Zone 3 is not finished

The Zone 3 panel has three blocks:

1. **Left inscription** — eight lines about sound, eating, and nest-building. Readings are now confirmed in [`docs/exile-language.md`](./exile-language.md) and still need to be implemented as Inscription II.
2. **Centre mural** — the creatures and the tree, drawn at large in the rubbing.
3. **Right counting key** — eight rows, confirmed from the show and the fan transcriptions (see `docs/exile-language.md`). The original POC only had four of them.

The full counting key: person 2 arms, snake 0 arms, bird 2 legs, cow 4 legs, snake head and tail, spider 8 legs, bird makes eggs, egg hatches into a small bird. Together with the left block it makes Zone 3 complete.

- Zone 3 progress should read `1/2 inscriptions` until the left block is added.
- Both inscriptions are always visible and playable; neither is gated behind the other. Zone 3 is READ when both are complete.
- Zone 3 is fully complete when both inscriptions are solved.
- This gives the map a natural "in progress" state and a reason to return.

---

## 2. The vision

Turn the POC from a puzzle page into **The Exile**: a 14-zone narrative decipherment game where the floor is the language, the mural is the key, and every chamber you solve adds a line to the chamber ledger.

> A dark room. One lit stone. A door that only opens for someone who can read it.

The card is **Decrypt the Hieroglyphs**. The place is **The Exile**. The card is the invitation; the hub is the world.

**Narrative frame:**

> You have been banished to the Exile.
> Six days. Fourteen chambers. One door.
> The floor is a language. The mural is its key.
> Decipher the signs. Find your way out.

The six-day rule is canon. The 14 chambers are the floor. The player is not racing a timer; the days are narrative weight, and chambers read is the real progress.

**Season 3 connection:** the 49 Magic Square is the Trial of God. Zone 4 (God's Test) is the in-world door to it. Completing the ledger can offer **Enter the Trial of God** as the first way out, with the final match as the second.

---

## 3. The POC: what works, what to fix

### What works

- **The core loop is correct.** No word bank, no per-glyph validation, no quiz energy. A row reads only when the whole line is right.
- **Global propagation is the smartest part.** Type `person` once and it fills every row — that is language, not guess-checking.
- **The mural is a real artifact.** The traced glyphs and the Zone 3 panel give the game a physical anchor.
- **Freeform / Guided is a good accessibility split.** Keep it, but de-emphasise Guided.
- **The palette is close.** Black, blood red, amber. It needs more stone, bone, and restraint.

### What to fix

| Problem | How it feels now | Fix |
|---|---|---|
| Opens as a page | A utility screen, not a place | Cinematic prologue + 14-zone map |
| No progression | One puzzle, then a banner | 14 chambers, seals, chamber ledger |
| Flat hierarchy | Wall, mural, dictionary and notes all weigh the same | One dominant stage; dictionary becomes a drawer |
| Tiny inputs | 10px text in a 28px box | 13–14px, 36px tall, mobile bottom sheet |
| No persistence | Refresh wipes everything | Save per zone in `localStorage` |
| Weak payoff | Green tint + admin banner | Seal stamp, dust, chamber line |
| Locked content doesn't exist | No reason to return | 13 sealed zones + transmission log |
| Disconnected from Season 3 | A standalone POC | Link Zone 4 to the Magic Square |
| Immersion breaks | Site header, back link, mode toggle | Minimal in-game chrome |
| A11y gaps | Row resolution is silent | `aria-live`, focus rings, reduced motion |
| Zone 3 looks finished | 4/4 banner | Show `1/2 inscriptions`; left block in transcription |

---

## 4. The experience, screen by screen

### 4.1 The card

- **Title:** Decrypt the Hieroglyphs
- **Badge:** The Exile
- **Mode:** Single Player
- **Copy:** *"The Exile speaks in pictures. Read the floor, name the signs, and earn the rules that open the door."*
- **Art:** `public/images/exile/exile-game.jpeg` (738 × 414).
- **Visual:** a custom `ExileCardVisual`, not a plain banner. Full-bleed photo, dark gradient from the bottom, `THE EXILE` label, `ZONE 3 OPEN` chip. Use `object-cover` with a focal point around the three contestants; the existing `GameCard` uses `object-contain`, which would letterbox a photo.
- **Optional progress line:** `Zone 3 · counting key read` or `Zone 3 · 1/2 inscriptions`.
- **Href:** `/games/exile`
- Add the entry to `src/data/games.ts` with `season: 3`, `gameMode: 'single'`, `seasonBadge: 'The Exile'`.

### 4.2 The prologue

A short, two-scene CSS/SVG cinematic gives the player a meaningful choice before the map. The prologue is skippable from the first scene; no video is required.

| Scene | What happens |
|---|---|
| 1 · The Exile | A red seam and drifting embers introduce the setting. **THE EXILE**, the game title, and the short banishment story appear. **Choose your door** advances to the decision. **Skip prologue** goes straight to the map. |
| 2 · The choice | Blue door on the left and red door on the right, each with distinct light and a readable label. The player can choose either door or use **Skip to map**. |
| Red door | **Enter the Exile** opens briefly in red light, then reveals the floor map and Zone III. |
| Blue door | **Return to Season 3** opens briefly in blue light, then returns to `/?season=3`. Exile puzzle progress remains saved. |
| Skip or Escape | Goes directly to the Exile map from either scene. |

- The first-visit prologue is marked seen only after a player chooses a door or skips. Replaying from the map uses the same two scenes; skipping or pressing Escape closes it to the map.
- **Skip prologue** stays available on the first scene; **Skip to map** stays available on the door scene.
- `prefers-reduced-motion`: keep both door choices available and clearly labelled, without the opening animation or drifting particles.
- Both choices use visible text as well as red/blue styling, so color is not the only cue. Keep the actions keyboard-accessible with a visible focus ring.
- Sound is deferred to the polish pass; there is no audio yet.
- Copy:
  > **THE EXILE**
  > *Decrypt the Hieroglyphs*
  >
  > You have been banished to the Exile.
  > Six days. Fourteen chambers. One door.
  > The floor is a language. The mural is its key.
  > Decipher the signs. Find your way out.
  >
  > **[ Choose your door ]**
  > `Zone 3 · The Counting Wall`
  >
  > *Skip prologue*

  > If you open the blue door, your journey stops here and you return to your daily life.
  >
  > If you open the red door, you will be transported to the place of exile.
  >
  > You are given another chance to return to the game from the place of exile.
  >
  > This opportunity will require you to have patience to endure long adversity and God-given genius.
  >
  > **Which of the two doors will you choose?**
  >
  > **[ Blue door — Return to Season 3 ]**
  >
  > **[ Red door — Enter the Exile ]**
  >
  > *Skip to map*

### 4.3 The map

- **Background:** the full floor image, darkened, with a vignette.
- **Hotspots:** HTML buttons positioned by percentage over the 922 × 918 image, one per zone. Hover or focus glows the frame; clicking opens the detail sheet.
- **Seals:** a small numbered disc on each panel frame. Open = amber, in progress = amber + hairline, read = bone + check, cutting = dashed amber + hammer, sealed = dashed gray. The blank panel has no seal.
- **States:** open, in progress, read, in transcription, sealed.
- **The Center:** a special four-colour compass seal; opens the chamber ledger and the final door.
- **Top bar:** back to Season 3, `THE EXILE` wordmark, replay prologue, reset progress. Sound is deferred.
- **Transmission log:** live release notes in the sidebar.
  > `01 · Zone III opened — the counting key`
  > `02 · Zone III left inscription opened`
  > `03 · Zone IV being cut`
- **Mobile:** the image becomes a cinematic hero; a full chamber ledger sits below it. Tiny hotspots are a secondary path on touch.
- **Locked copy:**
  > **THE STONE IS STILL BEING CUT**
  > This chamber is in transcription. New zones open as the scribes finish their work — return to the Exile to see what the stone reveals.
- **No dead ends:** every locked sheet offers "Return to the map" and shows the next chamber.

### 4.4 Zone 3 — the first chamber

**Top bar:** back to map, centered `ZONE III · THE COUNTING WALL`, `Dictionary`, `Reset`.

**Layout (desktop):**

- Left: both inscriptions, always visible. Generous spacing, rows numbered `01–08`.
- Right: a **mural card** that opens a full-panel lightbox. The blue ink is the only cool object in the room.
- Dictionary: a slide-over drawer, grouped **Nouns / Verbs / Numerals**, with confirmed vs. unknown states.
- Inscription II sits directly below Inscription I. Both are open from the start; there is no lock between the blocks.
- Footer: one instruction line, not a boxed info bar.

**Inputs:**

- 36px tall, 11–12px mono, bordered field that glows amber on focus.
- `Enter` moves to the next box.
- No per-glyph feedback. A row resolves only when every sign is right.
- Mobile bottom-sheet input is still to do; inline boxes wrap and remain usable for now.

**Row resolution:**

- Resolved rows turn green, the glyphs become readable, and the English line writes itself in serif italic.
- The stamp/dust animation is still to do.
- `aria-live` announces the overall progress: "N of 4 sentences read."

**Assisted mode:**

- A visible **Freeform / Guided** toggle in the zone header. Freeform is the default.
- Switching modes asks for confirmation because it resets the chamber.
- Guided gives the nouns and a numeral bank; the three numerals are blank.

**Hints — hard rule:**

- **Freeform has no hints at all.** No nudges, no labels, and no list of what is drawn in the mural. The player reads the panel unaided.
- The "Show a nudge" button exists in **Guided only**. Hints point at relationships in the mural, never the answer.
- Do not enumerate the mural's subjects in UI copy or follow-up docs — naming them gives away the first deduction.

**Persistence:**

- Assignments and completed inscriptions survive refresh via `localStorage`.
- Reset zone asks for confirmation.

**Zone 3 completion:**

- When the counting key is 8/8 the reading log marks it read; the left block stays open beside it.
- Zone progress becomes `1/2`, then **ZONE 3 READ** at `2/2`.
- Both inscriptions are always visible — no unlock gate.

**The left block:**

- Eight lines, confirmed in [`docs/exile-language.md`](./exile-language.md): bird/person can make a sound, fruit cannot, person eats fruit, cow eats grass, bird eats spider, snake eats bird, bird builds a nest from a tree.
- **Not "breathe"** — the verb is 소리내다, "make a sound." The last line's subject is the bird.
- Built as **Inscription II** — see [`docs/exile-zone3-build.md`](./exile-zone3-build.md). It is always visible, and Zone 3 is READ when both inscriptions are complete.

### 4.5 Locked zones

- Detail sheet with the working name, a short visual description, and status.
- **In transcription:** "The scribes are cutting this chamber. It will open in a future transmission."
- **Sealed:** "The stone has not been cut."
- Show the next release: "Next: Zone 4 · God's Test."
- The transmission log makes the release model feel intentional, not unfinished.

### 4.6 The chamber ledger

All 14 zones are equal. There is no required/optional split.

- Completing a zone adds its line to the **chamber ledger** in The Center.
- The ledger has 14 slots: zones 1–14, with Zone 7 being The Center.
- Each slot shows the zone number and name; filled slots can be tapped to read the zone's closing line.
- At 14/14, The Center opens: **DAY VI. THE DOOR IS OPEN.** Two ways out:
  - **[ Enter the Trial of God ]** → `/games/magicSquare`
  - **[ Await the final match ]**
- The six-day line stays as narrative flavour; progress is chambers read.
- If we want a shorter meta later, we can promote six zones to "key" chambers. We are **not** doing that now.

**Built:** the ledger is a sidebar list with per-zone state labels, and the Center card shows a 14-segment progress ring. At 14/14 it will flip to "The door is open" and offer the two exits; that payoff is not wired yet because no chamber is fully read.

### 4.7 Chamber plates (comparison viewer)

The wall is designed to decipher itself: the same sign reappears across chambers. Opening a plate therefore lets the player **swipe left / right to the other chambers** and match glyphs, rather than treating every zone as an isolated puzzle.

- **Component:** `src/components/exile/ZonePictures.tsx`.
- **Entry points:**
  - Hub → **Compare plates** (next to Enter Zone III).
  - Any chamber sheet → **Compare plates** (opens on that chamber, including sealed ones).
  - Zone 3 → the Mural card / MURAL button (opens on Zone 3).
- **Behaviour:** full-size plate, previous/next arrows on desktop, drag-to-swipe on touch, ArrowLeft / ArrowRight keys, Escape to close, and a filmstrip of all 14 plates for direct jumps.
- **Includes sealed chambers on purpose.** Digesting a locked chamber's rubbing is how the player recognises signs before that chamber opens. Sealed status is shown in the header but never blocks viewing.
- **No hints:** the viewer names the chamber and its status only; it never labels glyphs or lists mural subjects.
- **Sticky companion:** in Zone 3 the mural stays in view while decipherings scroll — a sticky desktop rail in the sidebar, and a compact mobile strip with a one-tap expand that keeps the full rubbing beside the answer boxes. The player no longer has to scroll back up to compare a sign.

### 4.8 First-run tutorial (onboarding)

The first visit gets a **pull-revelation coach mark**, not a blocking walkthrough. Research (Nielsen Norman Group on onboarding tutorials, self-determination theory) says push tutorials get skipped and forgotten; help shown at the moment of use, easy to dismiss and replay, teaches better.

- **Trigger:** after the prologue, only when no chambers have been saved. Stored in `the-devils-plan:exile:tutorial:v1`.
- **Four steps, completed by real actions:** (1) touch the pulsing Zone III seal on the wall → (2) press **Enter the chamber** in the sheet → (3) open the plates and drag once → (4) focus the first answer box. No glyph meaning is ever revealed and no guess is marked wrong.
- **Autonomy / competence / relatedness:** Skip and Esc everywhere; each step ends in a small success; short scribe-register copy in the existing fiction.
- **Implementation:** `ExileTutorialProvider` in a shared `src/app/games/exile/layout.tsx` keeps the tour alive across navigation; `ExileCoachMark` renders the spotlight (box-shadow cutout + amber ring) and frosted card; `ExileGuideSheet` is the persistent `?` reference with Replay.
- **Motion:** spring-animated spotlight and card; pulsing ring; reduced-motion respected. No mascot, confetti, or audio.
- **Telemetry:** `tutorial_start`, `tutorial_step_complete`, `tutorial_skipped`, `tutorial_complete` go to Vercel only.

---

## 5. Release order

Build Zone 3 first, then release one chamber at a time. No required/optional split.

| Order | Zone | Why |
|---|---|---|
| Live | **3 · The Counting Wall** | Already built; teaches pictographs + numerals |
| Next | **4 · God's Test** | Links directly to the existing 49 Magic Square |
| Then | **8 · The Numbers** | Numerals; expands the counting vocabulary |
| Then | **14 · The Three Faces** | Plural / people; a new grammar beat |
| Then | **9 · The Duel** | Capacity / duel; a new logic beat |
| Then | **10 · The Hanged** | Life / death; negation |
| Then | **11 · The Rules** | The escape rules |
| Then | **12 · The Orrery** | Time / the sixth day |
| Then | **13 · The Feast** | Predator / prey |
| Then | **1 · The Path** | Direction / sequence |
| Then | **2 · The Arrows** | Syntax / causation |
| Then | **5 · The Constellation** | Celestial sentence |
| Then | **6 · The Lines** | Grammar / plural |
| Last | **7 · The Center** | The final door |

This order is a recommendation, not a contract. Each zone release needs:

1. A high-res crop of the panel (or a stylized treatment).
2. A confirmed reading of its inscription.
3. A new glyph set and alias list.
4. A closing line for the ledger.
5. A map status change and transmission note.

---

## 6. Visual & motion system

### Palette

- Black `#050505`
- Stone `#1c1917`
- Bone `#e7e5e4`
- Amber `#f5b544`
- Blood `#991b1b`
- Mural blue: keep the original panel colour; use a cold rim light in the viewer.

Use emerald only for confirmed success, sparingly. The floor is gold; the rubbing is blue; the UI is black, bone, and ember.

### Type

- Display serif for narrative and titles (proposal: **Instrument Serif**).
- Geist Sans for UI.
- Geist Mono for labels, numerals, and coordinates.
- One serif moment per screen.

### Texture

- 3–5% SVG grain.
- Vignette.
- Engraved hairlines and inner shadows.
- No glassmorphism except overlays.

### Motion

- Spring `380/32`.
- 200–400ms transitions.
- 60ms stagger.
- One hero moment per screen.
- `prefers-reduced-motion` respected everywhere.
- No confetti. Embers, dust, engraved light.

### Sound

- Optional, off by default.
- Stone thud, ink scratch, seal stamp, low drone.
- Add in the polish pass, not the first build.

---

## 7. Technical plan

### Routes

- `/games/exile` — **built**. Prologue gate, 14-zone map, chamber ledger, Center card, transmission log.
- `/games/exile/zone/3` — **built**. Zone 3 player with persistence.
- `/games/exile/zone/[id]` — planned for future zones.
- `/games/exile/poc` — kept as a dev reference; still works, untouched.

### Data

```ts
type ZoneStatus = 'live' | 'cutting' | 'sealed'
type DerivedZoneState = 'open' | 'in-progress' | 'read' | 'cutting' | 'sealed'

interface ZoneDef {
  id: string            // '1'…'14', 'c'
  number: string        // display number; 7 is the blank gap
  roman: string
  name: string
  box: readonly [number, number, number, number] // x1, y1, x2, y2
  status: ZoneStatus
  description: string
  detail: string
  href?: string
  inscriptions: { id: string; name: string; available: boolean }[]
}
```

- `src/lib/exile/zones.ts` — 14 zone definitions, boxes, statuses, release order, transmission log, derived helpers.
- `src/lib/exile/progress.ts` + `useExileProgress` — versioned `localStorage` with a `mounted` gate, cross-tab storage sync, `markPrologueSeen`, `saveZone`, `resetZone`, `resetAll`.
- Zone 3 puzzle data still lives in `src/lib/exilePoc.ts` (glyphs, sentences, aliases, resolution). Future zones can reuse or generalise it.
- Progress shape:

```ts
interface ExileProgress {
  version: 1
  prologueSeen: boolean
  zones: Record<string, {
    assignments: Record<string, string>
    completedInscriptions: string[]
  }>
}
```

### Components

**Built:**

- `ExilePrologue` — cinematic overlay, CSS/SVG only, skippable, reduced-motion aware.
- `ExileMap` — full-floor image with 14 percentage-positioned hotspots and numbered seals.
- `ExileChamberSheet` — live / locked / Center detail drawer with next-chamber link.
- `ExileSidebar` — `CenterCard`, `ChamberLedger`, `TransmissionLog`.
- `ExileCardVisual` — Season 3 card art.
- `ZonePictures` — swipeable 14-plate comparison viewer with filmstrip and keyboard controls.
- Zone 3 page: `src/app/games/exile/zone/3/page.tsx` — wall, mural lightbox, dictionary drawer, guided picker, completion panel.

**Planned / to do:**

- `ZoneSeal` as a standalone component (currently inline in `ExileMap`).
- `ZonePlayer` generalised for zones 4+.
- `ZoneComplete` with the ledger line and door payoff.
- Sound layer.

### Map implementation

- Full image with `next/image`, `fill`, `object-contain`.
- HTML `<button>` hotspots positioned with percentages derived from the 922 × 918 boxes. Each has an `aria-label` with zone number, name, and state.
- Numbered seals are non-interactive spans inside the hotspot buttons; hover/focus glows the frame.
- Keyboard order follows zone number 1–14 (The Center is 7). Escape closes the sheet.
- Preload the floor image during the prologue.

### Card implementation

- Add to `src/data/games.ts`.
- `ExileCardVisual` uses `next/image` with `object-cover`, a dark gradient, the `THE EXILE` label, and the `ZONE 3 OPEN` chip.
- Keep the existing `GameCard` API; pass `customVisual`.

### POC migration

- Keep `src/lib/exilePoc.ts` as the Zone 3 data source initially.
- Wrap the existing POC in the new zone shell.
- Replace the POC's page chrome with the zone top bar.
- After the new Zone 3 page is verified, redirect `/games/exile/poc` to `/games/exile/zone/3` or keep it as a hidden comparison route.

### Analytics

Track: `prologue_start`, `prologue_complete`, `prologue_skip`, `zone_open`, `row_resolved`, `inscription_complete`, `zone_complete`, `locked_zone_open`, `zone_reset`, `assisted_mode`.

**Status:** no analytics events are wired yet.

### Accessibility

- `aria-live` for row and zone completion.
- Visible focus rings.
- Real labels on inputs.
- Don't rely on colour alone: icons + text.
- Reduced motion for the prologue and map.
- Keyboard: Enter to next input, Escape to close sheets.
- Contrast: body text at least `gray-400` on black.

### Performance

- Compress the floor and card images to WebP/AVIF.
- Use `next/image` with responsive sizes.
- No video; CSS/SVG only.
- Avoid layout shift with fixed aspect ratios.

---

## 8. Build phases

### Phase 0 — Assets & data — **done**

- Full floor and card art added to `public/images/exile/`.
- `zones.ts` holds the 14 boxes, names, statuses, descriptions, release order, and transmissions.
- The Center is Zone 7 and the continuous numbering (1–14) is confirmed.
- All 14 plates are in place; Zone 7 is blank by design.

### Phase 1 — The shell (the "wow" layer) — **done**

- Card entry in Season 3 (`src/data/games.ts` + `ExileCardVisual`).
- Prologue with storyline, animation, and skip-from-frame-one.
- 14-zone map with hotspots, numbered seals, detail sheets, and transmission log.
- Chamber ledger in The Center plus a Center progress ring.
- Routing and progress persistence.
- Zone 3 wrapped in the new zone shell, with the old POC kept as a reference.

**Delivered:** card → prologue → map → Zone 3. Thirteen chambers visibly sealed or in transcription.

### Phase 2 — Zone 3 (the "game" layer) — **done**

- New layout, larger inputs, mural lightbox, dictionary drawer — **done**.
- Partial completion (`1/2 inscriptions`) — **done**.
- Persistence and reset — **done**.
- Freeform default + guided alternative with confirm-on-switch — **done**.
- `aria-live` progress announcements — **done**.
- Inscription II and Guided 2.0 are built; see [`docs/exile-zone3-build.md`](./exile-zone3-build.md).
- **Remaining:** mobile bottom-sheet input and stamp/dust row animation.

### Phase 3 — Polish — **not started**

- Sound, transitions, micro-interactions.
- Accessibility audit.
- Analytics events.
- Performance pass.
- Desktop/mobile QA.

### Phase 4 — Zone 4 (God's Test) — **not started**

- Build the grid panel and its inscription.
- Link to `/games/magicSquare` as the Trial of God.
- Release the chamber.

### Phase 5 — Remaining zones — **not started**

- 8, 14, 9, 10, 11, 12, 13, 1, 2, 5, 6, then Zone 7 (The Center).
- One at a time, with a transmission note for each.

---

## 9. Next move

**Finish Zone 3, then release Zone 4.**

1. Add the confirmed 8-line left inscription as Inscription II (readings in [`docs/exile-language.md`](./exile-language.md)). That makes Zone 3 fully readable and gives the map its first READ chamber.
2. Add the remaining Zone 3 polish: mobile bottom-sheet input, row stamp/dust animation.
3. Build Zone 4 (God's Test) and link it to `/games/magicSquare` as the Trial of God.
4. Then continue through the release order: 8 → 14 → 9 → 10 → 11 → 12 → 13 → 1 → 2 → 5 → 6 → Zone 7.

The shell no longer blocks any of this; each release only needs a panel crop, confirmed readings, a glyph set, and a ledger line.

---

## 10. Open questions

1. **Sound:** add a low drone / stone thud in polish, or leave the game silent?
2. **Magic Square:** confirm the Zone 4 → `/games/magicSquare` link and the door payoff at 14/14.
3. **Release order:** is 3 → 4 → 8 → 14 → 9 → 10 → 11 → 12 → 13 → 1 → 2 → 5 → 6 → 7 okay?
4. **POC:** keep `/games/exile/poc` as a hidden reference, or redirect it to `/games/exile/zone/3`?

Settled: The Center is **Zone 7** (13 panels + compass = 14 zones); the blank panel has no number; numbering runs continuously 1–14; the updated names (4 God's Test, 8 The Numbers, 14 The Three Faces, 7 The Center) are in use; there is no protocol/archive split; all chambers are equal; Zone 3's left inscription readings are confirmed (make a sound, not breathe — see `docs/exile-language.md`).

---

## 11. Implementation log

**2026-11-29 — Phase 1 and most of Phase 2 shipped.**

- Added `exile` to `src/data/games.ts` with `ExileCardVisual`; the Season 3 card now shows the photo, `THE EXILE` chip, and live progress.
- Built `src/app/games/exile/page.tsx`: prologue gate, full-wall map with 14 hotspots and numbered seals, chamber sheet, Center ring, ledger, and transmission log.
- Built `src/app/games/exile/zone/3/page.tsx`: Freeform default (no hints), Guided alternative (nudge only), larger inputs, plate viewer without a subject list, dictionary drawer, guided picker, completion panel, and `localStorage` persistence with reset.
- Added `src/lib/exile/zones.ts` and `src/lib/exile/progress.ts`.
- Added all 14 plates to `public/images/exile/zones/` and `ZonePictures`, a swipeable comparison viewer reachable from the hub, any chamber sheet, and Zone 3. It includes sealed chambers so signs can be matched across the wall. Zone 2 is a lower-res gold crop; the other 13 are high-res blue rubbings.
- Renumbered The Center to **Zone 7** so the map, ledger, and plate viewer all run 1–14 with no gap; the blank floor panel remains unnumbered. Chamber sheets label the release order as "Next release" to avoid confusing it with numeric order.
- Confirmed Zone 3's left inscription from episode 6 sources and corrected the readings: the verb is **make a sound (소리내다)**, not breathe; the object is generic **fruit**; the last line's subject is the **bird**. Recorded in `docs/exile-language.md`.
- Built Inscription II and Guided 2.0: `src/lib/exile/zone3.ts`, twelve new traced glyphs, per-glyph word banks with decoys ("breathe", "apple"), evidence nudges, cross-check plate link, two-stage progression, and full Zone 3 READ completion. Plan in `docs/exile-zone3-build.md`.
- Verified in browser: prologue → map → Zone 3; all four rows resolve; refresh persists; the card and map reflect `1/2`; locked sheets show the caveat; Guided mode deduces numerals; the plate viewer opens at the right chamber from all three entry points and responds to arrows, filmstrip, and Escape; no console errors. `tsc` and ESLint pass.
- The POC at `/games/exile/poc` remains untouched as a dev reference.
