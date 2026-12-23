/**
 * Zone 14 — The Three Faces.
 *
 * Three faces (front, left profile, right profile) beside two blocks of
 * script describing the seven openings of the human head:
 *
 * Left block (`left-block`):
 *   1. human · head · has · 7 · hole       ("A person's head has 7 holes.")
 *   2. big · 1 · hole · eat · or · sound   ("One big hole eats or makes a sound.")
 *
 * Right block (`right-block`):
 *   1. front · 2 · hole · see              ("The front two holes see.")
 *   2. left · and · right · hole · hear    ("The left and right holes hear.")
 */

export type PartOfSpeech = 'noun' | 'verb' | 'adjective' | 'numeral' | 'function'
export type PlayMode = 'freeform' | 'guided'
export type SharedSource = 'Z3' | 'Z8' | 'Z9'

export interface Zone14GlyphDef {
  id: string
  pos: PartOfSpeech
  digit?: number
  meaning: string
  accepts: string[]
  sharedFrom?: SharedSource
  hint: string
}

export interface Zone14LineDef {
  id: string
  tokens: string[]
  translation: string
}

export interface Zone14BlockDef {
  id: 'left-block' | 'right-block'
  title: string
  subtitle: string
  lines: Zone14LineDef[]
  why: string
}

export const ZONE14_GLYPHS: Record<string, Zone14GlyphDef> = {
  human: {
    id: 'human',
    pos: 'adjective',
    meaning: "person's",
    accepts: [
      'human',
      "human's",
      'humans',
      'person',
      "person's",
      'persons',
      'people',
      'man',
      "man's",
    ],
    hint: 'Rising slash above the person triangle — turns person into possessive/adjectival.',
  },
  head: {
    id: 'head',
    pos: 'noun',
    meaning: 'head',
    accepts: ['head', 'heads', 'skull', 'face'],
    sharedFrom: 'Z3',
    hint: 'Known from Zone III (noun bar over the diamond).',
  },
  has: {
    id: 'has',
    pos: 'verb',
    meaning: 'has',
    accepts: ['has', 'have', 'had', 'holds', 'hold'],
    sharedFrom: 'Z3',
    hint: 'Known from Zone III (verb dot over two vertical strokes).',
  },
  'num-7': {
    id: 'num-7',
    pos: 'numeral',
    digit: 7,
    meaning: '7',
    accepts: ['7', 'seven'],
    sharedFrom: 'Z8',
    hint: 'Known from Zone VIII (an arch pierced by a taller central pillar).',
  },
  'num-1': {
    id: 'num-1',
    pos: 'numeral',
    digit: 1,
    meaning: '1',
    accepts: ['1', 'one', 'a', 'single'],
    sharedFrom: 'Z8',
    hint: 'Known from Zone VIII (top bar, right stem, and diagonal return).',
  },
  'num-2': {
    id: 'num-2',
    pos: 'numeral',
    digit: 2,
    meaning: '2',
    accepts: ['2', 'two', 'pair'],
    sharedFrom: 'Z3',
    hint: 'Known from Zone III & VIII.',
  },
  hole: {
    id: 'hole',
    pos: 'noun',
    meaning: 'hole',
    accepts: ['hole', 'holes', 'opening', 'openings', 'orifice', 'orifices'],
    hint: 'Noun bar over concentric circles — an opening on the head.',
  },
  big: {
    id: 'big',
    pos: 'adjective',
    meaning: 'big',
    accepts: ['big', 'large', 'great', 'main', 'major', 'wide'],
    sharedFrom: 'Z9',
    hint: 'Known from Zone IX (rising slash over an open box with a large circle).',
  },
  eat: {
    id: 'eat',
    pos: 'verb',
    meaning: 'eat',
    accepts: ['eat', 'eats', 'eating', 'feed', 'feeds', 'consume', 'consumes'],
    sharedFrom: 'Z3',
    hint: 'Known from Zone III (verb dot over the extended 日 box).',
  },
  or: {
    id: 'or',
    pos: 'function',
    meaning: 'or',
    accepts: ['or', 'either'],
    hint: 'Unmarked downward chevron — the opposite of the upward "and" chevron.',
  },
  sound: {
    id: 'sound',
    pos: 'verb',
    meaning: 'sound',
    accepts: [
      'sound',
      'sounds',
      'make a sound',
      'makes a sound',
      'speak',
      'speaks',
      'talk',
      'voice',
      'cry',
      'noise',
    ],
    sharedFrom: 'Z3',
    hint: 'Known from Zone III (verb dot over a flanged box with a down arrow).',
  },
  front: {
    id: 'front',
    pos: 'adjective',
    meaning: 'front',
    accepts: ['front', 'upper', 'top', 'forward', 'facing'],
    hint: 'Rising slash over a diamond with its top half shaded — the front-facing pair.',
  },
  see: {
    id: 'see',
    pos: 'verb',
    meaning: 'see',
    accepts: ['see', 'sees', 'seeing', 'look', 'looks', 'watch', 'sight'],
    hint: 'Verb dot over a sideways eye angle with an iris curve inside.',
  },
  left: {
    id: 'left',
    pos: 'adjective',
    meaning: 'left',
    accepts: ['left', 'left-hand', 'leftmost'],
    hint: 'Rising slash over a diamond with its left half shaded.',
  },
  and: {
    id: 'and',
    pos: 'function',
    meaning: 'and',
    accepts: ['and', '&', 'plus'],
    sharedFrom: 'Z3',
    hint: 'Known from Zone III (unmarked upward chevron).',
  },
  right: {
    id: 'right',
    pos: 'adjective',
    meaning: 'right',
    accepts: ['right', 'right-hand', 'rightmost'],
    hint: 'Rising slash over a diamond with its right half shaded.',
  },
  hear: {
    id: 'hear',
    pos: 'verb',
    meaning: 'hear',
    accepts: ['hear', 'hears', 'hearing', 'listen', 'listens'],
    hint: 'Verb dot over a coiled ear helix around a central dot.',
  },
}

export const ZONE14_BLOCKS: Zone14BlockDef[] = [
  {
    id: 'left-block',
    title: 'The seven holes',
    subtitle: 'Left block · Two lines',
    lines: [
      {
        id: 'left-1',
        tokens: ['human', 'head', 'has', 'num-7', 'hole'],
        translation: "A person's head has 7 holes.",
      },
      {
        id: 'left-2',
        tokens: ['big', 'num-1', 'hole', 'eat', 'or', 'sound'],
        translation: 'One big hole eats or makes a sound.',
      },
    ],
    why: 'Adding the rising adjective slash above the person triangle turns "person" into "person\'s / human". The mouth is the one big opening that both eats and makes a sound.',
  },
  {
    id: 'right-block',
    title: 'Sight and hearing',
    subtitle: 'Right block · Two lines',
    lines: [
      {
        id: 'right-1',
        tokens: ['front', 'num-2', 'hole', 'see'],
        translation: 'The front two holes see.',
      },
      {
        id: 'right-2',
        tokens: ['left', 'and', 'right', 'hole', 'hear'],
        translation: 'The left and right holes hear.',
      },
    ],
    why: 'The shaded-diamond adjectives encode orientation directly from the head diamond: top-shaded for front, left-shaded for left, and right-shaded for right.',
  },
]

export const ALL_ZONE14_TOKENS = Array.from(
  new Set(ZONE14_BLOCKS.flatMap((block) => block.lines.flatMap((line) => line.tokens)))
)

export const MODES: Record<
  PlayMode,
  {
    label: string
    short: string
    tagline: string
  }
> = {
  freeform: {
    label: 'Freeform',
    short: 'Type your reading',
    tagline:
      'Nine signs carry over from Zones III, VIII, and IX. Decipher the eight new signs across both blocks.',
  },
  guided: {
    label: 'Guided',
    short: 'Read with a word bank',
    tagline:
      'Shared signs are filled in. Choose readings for the eight new signs from the word bank.',
  },
}

export const GUIDED_KNOWN = new Set([
  'head',
  'has',
  'eat',
  'sound',
  'and',
  'num-1',
  'num-2',
  'num-7',
  'big',
])

export const GUIDED_BANK: Record<string, string[]> = {
  human: ["person's", 'animal', 'stone'],
  hole: ['hole', 'eye', 'wing'],
  or: ['or', 'not', 'with'],
  front: ['front', 'back', 'bottom'],
  left: ['left', 'inner', 'old'],
  right: ['right', 'outer', 'new'],
  see: ['see', 'sleep', 'run'],
  hear: ['hear', 'breathe', 'bite'],
}

export function normalizeReading(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ')
}

export function isTokenKnown(mode: PlayMode, token: string): boolean {
  return mode === 'guided' && GUIDED_KNOWN.has(token)
}

export function isTokenCorrect(
  mode: PlayMode,
  token: string,
  assignments: Record<string, string>
): boolean {
  if (isTokenKnown(mode, token)) return true
  const def = ZONE14_GLYPHS[token]
  if (!def) return false
  const entered = normalizeReading(assignments[token] ?? '')
  if (!entered) return false
  return def.accepts.includes(entered)
}

export function isLineResolved(
  mode: PlayMode,
  line: Zone14LineDef,
  assignments: Record<string, string>
): boolean {
  return line.tokens.every((token) => isTokenCorrect(mode, token, assignments))
}

export function isBlockResolved(
  mode: PlayMode,
  block: Zone14BlockDef,
  assignments: Record<string, string>
): boolean {
  return block.lines.every((line) => isLineResolved(mode, line, assignments))
}

export function extractZone14Carryover(progressZones?: {
  '3'?: { assignments?: Record<string, string> }
  '8'?: { assignments?: Record<string, string> }
  '9'?: { assignments?: Record<string, string> }
}): Record<string, string> {
  if (!progressZones) return {}
  const carryover: Record<string, string> = {}

  const z3 = progressZones['3']?.assignments ?? {}
  for (const id of ['head', 'has', 'eat', 'sound', 'and', 'num-2'] as const) {
    const val = z3[id]
    if (val && ZONE14_GLYPHS[id].accepts.includes(normalizeReading(val))) {
      carryover[id] = val
    }
  }

  const z8 = progressZones['8']?.assignments ?? {}
  for (const id of ['num-1', 'num-2', 'num-7'] as const) {
    const val = z8[id]
    if (val && ZONE14_GLYPHS[id].accepts.includes(normalizeReading(val))) {
      carryover[id] = val
    }
  }

  const z9 = progressZones['9']?.assignments ?? {}
  const bigVal = z9.big
  if (bigVal && ZONE14_GLYPHS.big.accepts.includes(normalizeReading(bigVal))) {
    carryover.big = bigVal
  }

  return carryover
}
