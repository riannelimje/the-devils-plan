/**
 * Zone 8 — The Numbers.
 *
 * A vertical oval beneath the `person` seal holding all nine non-zero digits
 * (1–9). Zero is omitted because zero is written as an empty gap on the stone.
 *
 * Digits 2, 4, and 8 also appear in Zone III (The Counting Wall). Deciphering
 * all nine digits here unlocks the full numeral set needed for God's Test
 * (Zone IV / the 49 Magic Square).
 */

export type PlayMode = 'freeform' | 'guided'

export interface NumeralDef {
  id: string
  digit: number
  /** True when the numeral also appears in Zone III's counting key. */
  fromZone3: boolean
  /** Structural clue for players deducing without external references. */
  hint: string
  /** Post-solve explanation shown once the oval is read. */
  why: string
}

/**
 * Ordered as carved on the Zone 8 stone from top to bottom, left to right:
 * 7, 6 (top), 1, 8, 5 (middle), 4, 3, 2 (lower), 9 (bottom).
 */
export const NUMERALS: NumeralDef[] = [
  {
    id: 'num-7',
    digit: 7,
    fromZone3: false,
    hint: 'An arch pierced by a taller central pillar.',
    why: "Digit 7: marks the 7×7 grid of God's Test (the 49 Magic Square).",
  },
  {
    id: 'num-6',
    digit: 6,
    fromZone3: false,
    hint: 'A central spine with opposite hooks — rising left, dropping right.',
    why: 'Digit 6: also marks the sixth day of the Exile.',
  },
  {
    id: 'num-1',
    digit: 1,
    fromZone3: false,
    hint: 'Top bar, right stem, and diagonal return — the first mark.',
    why: 'Digit 1: appears on the Magic Square starting mark.',
  },
  {
    id: 'num-8',
    digit: 8,
    fromZone3: true,
    hint: 'Carved in Zone III: the spider has this many legs.',
    why: "Digit 8: learned in Zone III from the spider's eight legs.",
  },
  {
    id: 'num-5',
    digit: 5,
    fromZone3: false,
    hint: 'Horizontal top bar with a central stem and a short drop on the right.',
    why: 'Digit 5: the midpoint of 1–9, used across the 7×7 Magic Square.',
  },
  {
    id: 'num-4',
    digit: 4,
    fromZone3: true,
    hint: 'Carved in Zone III: the cow has this many legs.',
    why: "Digit 4: learned in Zone III from the cow's four legs — two crosses side by side.",
  },
  {
    id: 'num-3',
    digit: 3,
    fromZone3: false,
    hint: 'Two crosses stacked vertically — sibling to the paired crosses of 4.',
    why: 'Digit 3: stacked X over X (爻), mirroring the side-by-side crosses of 4.',
  },
  {
    id: 'num-2',
    digit: 2,
    fromZone3: true,
    hint: 'Carved in Zone III: a person has this many arms, and a bird has this many legs.',
    why: 'Digit 2: learned in Zone III from two arms and two legs.',
  },
  {
    id: 'num-9',
    digit: 9,
    fromZone3: false,
    hint: 'Vertical stem, top bar, and a diagonal slash down-left from the right end.',
    why: 'Digit 9: the highest single digit — zero is never drawn, as zero is an empty gap.',
  },
]

export const NUMERAL_BY_ID = new Map(
  NUMERALS.map((numeral) => [numeral.id, numeral])
)

export const ZONE3_SHARED_NUMERALS = ['num-2', 'num-4', 'num-8'] as const

export const MODES: Record<
  PlayMode,
  {
    label: string
    short: string
    tagline: string
    input: 'type' | 'bank'
  }
> = {
  freeform: {
    label: 'Freeform',
    short: 'Type each digit',
    tagline:
      'Assign 1–9 to the nine signs in the oval. Each sign locks in as soon as you place the right digit.',
    input: 'type',
  },
  guided: {
    label: 'Guided',
    short: 'Place from 1–9 bank',
    tagline:
      'Pick a sign, then choose its digit from the 1–9 bank. Signs from Zone III are marked.',
    input: 'bank',
  },
}

const WORD_TO_DIGIT: Record<string, string> = {
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
}

export function normalizeDigitInput(raw: string): string {
  const cleaned = raw.trim().toLowerCase()
  if (!cleaned) return ''
  return WORD_TO_DIGIT[cleaned] ?? cleaned
}

export function isNumeralCorrect(
  id: string,
  assignments: Record<string, string>
): boolean {
  const def = NUMERAL_BY_ID.get(id)
  if (!def) return false
  return normalizeDigitInput(assignments[id] ?? '') === String(def.digit)
}

export function isOvalResolved(assignments: Record<string, string>): boolean {
  return NUMERALS.every((numeral) => isNumeralCorrect(numeral.id, assignments))
}

export function correctNumeralCount(
  assignments: Record<string, string>
): number {
  return NUMERALS.filter((numeral) => isNumeralCorrect(numeral.id, assignments))
    .length
}

export function filledNumeralCount(
  assignments: Record<string, string>
): number {
  return NUMERALS.filter(
    (numeral) => normalizeDigitInput(assignments[numeral.id] ?? '') !== ''
  ).length
}

/**
 * Pulls valid Zone III readings for 2, 4, and 8 into Zone 8 when the player
 * hasn't entered them in Zone 8 yet.
 */
export function extractZone3NumeralCarryover(
  zone3Assignments?: Record<string, string>
): Record<string, string> {
  if (!zone3Assignments) return {}
  const carryover: Record<string, string> = {}
  for (const id of ZONE3_SHARED_NUMERALS) {
    const raw = zone3Assignments[id]
    if (!raw) continue
    const normalized = normalizeDigitInput(raw)
    const def = NUMERAL_BY_ID.get(id)
    if (def && normalized === String(def.digit)) {
      carryover[id] = normalized
    }
  }
  return carryover
}
