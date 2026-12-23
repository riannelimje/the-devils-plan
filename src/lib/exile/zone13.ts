/**
 * Zone 13 — The Feast.
 *
 * Birds and animals piled across a branch, with two lines of script:
 *   Top-left  (feast-crows, 6 tokens): black · bird · many · eat · dead · person
 *   Bottom-right (dead-silent, 5 tokens): dead · person · can · not · sound
 *
 * Together, `black` + `bird` reads as crows/ravens, and the two new signs
 * (`black` and `dead`) pair with seven carried-over signs from Zone III.
 */

export type PartOfSpeech = 'noun' | 'verb' | 'adjective' | 'function'
export type PlayMode = 'freeform' | 'guided'

export interface Zone13GlyphDef {
  id: string
  pos: PartOfSpeech
  meaning: string
  accepts: string[]
  sharedFromZone3?: boolean
  hint: string
}

export interface Zone13LineDef {
  id: 'feast-crows' | 'dead-silent'
  label: string
  position: string
  tokens: string[]
  translation: string
  note?: string
}

export const ZONE13_INSCRIPTION_ID = 'feast'

export const ZONE13_GLYPHS: Record<string, Zone13GlyphDef> = {
  black: {
    id: 'black',
    pos: 'adjective',
    meaning: 'black',
    accepts: ['black', 'dark', 'crow', 'raven'],
    hint: 'Rising adjective slash above a charcoal trapezoid and two colour dots — paired with bird, it names crows.',
  },
  bird: {
    id: 'bird',
    pos: 'noun',
    meaning: 'bird',
    accepts: ['bird', 'birds', 'crow', 'crows'],
    sharedFromZone3: true,
    hint: 'Known from Zone III (diamond head and outspread wings).',
  },
  many: {
    id: 'many',
    pos: 'function',
    meaning: 'many',
    accepts: ['many', 'plural', 's', 'several', 'lots'],
    sharedFromZone3: true,
    hint: 'Known from Zone III (the wind-swirl plural marker).',
  },
  eat: {
    id: 'eat',
    pos: 'verb',
    meaning: 'eat',
    accepts: ['eat', 'eats', 'devour', 'devours', 'feed', 'feeds'],
    sharedFromZone3: true,
    hint: 'Known from Zone III (verb dot over the extended 日 box).',
  },
  dead: {
    id: 'dead',
    pos: 'adjective',
    meaning: 'dead',
    accepts: ['dead', 'deceased', 'corpse', 'killed', 'lifeless'],
    hint: 'Rising adjective slash above the crossed A-frame — the state of the body being eaten and silenced.',
  },
  person: {
    id: 'person',
    pos: 'noun',
    meaning: 'person',
    accepts: ['person', 'human', 'man', 'people', 'body', 'corpse'],
    sharedFromZone3: true,
    hint: 'Known from Zone III (the triangle sign).',
  },
  can: {
    id: 'can',
    pos: 'function',
    meaning: 'can',
    accepts: ['can', 'able'],
    sharedFromZone3: true,
    hint: 'Known from Zone III (two stacked chevrons).',
  },
  not: {
    id: 'not',
    pos: 'verb',
    meaning: 'not',
    accepts: ['not', 'cannot', "can't", 'no'],
    sharedFromZone3: true,
    hint: 'Known from Zone III (crossed uprights with diagonal stroke).',
  },
  sound: {
    id: 'sound',
    pos: 'verb',
    meaning: 'sound',
    accepts: [
      'sound',
      'make a sound',
      'make noise',
      'vocalize',
      'speak',
      'noise',
      'voice',
    ],
    sharedFromZone3: true,
    hint: 'Known from Zone III (flanged box with downward arrow).',
  },
}

export const FEAST_LINES: Zone13LineDef[] = [
  {
    id: 'feast-crows',
    label: 'Line I · Top-left',
    position: 'Upper left',
    tokens: ['black', 'bird', 'many', 'eat', 'dead', 'person'],
    translation: 'Many black birds eat a dead person.',
    note: 'Crows are written simply as black + bird.',
  },
  {
    id: 'dead-silent',
    label: 'Line II · Bottom-right',
    position: 'Lower right',
    tokens: ['dead', 'person', 'can', 'not', 'sound'],
    translation: 'A dead person cannot make a sound.',
  },
]

export const FEAST_SUMMARY = {
  why: 'Seven signs carry over from Zone III (bird, many, eat, person, can, not, sound). The two new adjectives use the rising tone slash: black pairs a charcoal trapezoid with two colour dots to turn bird into crows, while dead places the slash over the crossed A-frame.',
} as const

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
      'Seven signs carry over from Zone III. Read the rubbing to decipher the two remaining adjectives.',
  },
  guided: {
    label: 'Guided',
    short: 'Read with a word bank',
    tagline:
      'Known signs from Zone III are filled in. Choose readings for black and dead from the word bank.',
  },
}

export const GUIDED_KNOWN = new Set([
  'bird',
  'many',
  'eat',
  'person',
  'can',
  'not',
  'sound',
])

export const GUIDED_BANK: Record<string, string[]> = {
  black: ['black', 'white', 'red'],
  dead: ['dead', 'alive', 'small'],
}

export const ZONE3_SHARED_TOKENS = [
  'bird',
  'many',
  'eat',
  'person',
  'can',
  'not',
  'sound',
] as const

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
  const def = ZONE13_GLYPHS[token]
  if (!def) return false
  const entered = normalizeReading(assignments[token] ?? '')
  if (!entered) return false
  return def.accepts.includes(entered)
}

export function isLineResolved(
  line: Zone13LineDef,
  mode: PlayMode,
  assignments: Record<string, string>
): boolean {
  return line.tokens.every((token) =>
    isTokenCorrect(mode, token, assignments)
  )
}

export function isFeastResolved(
  mode: PlayMode,
  assignments: Record<string, string>
): boolean {
  return FEAST_LINES.every((line) => isLineResolved(line, mode, assignments))
}

export function extractZone13Carryover(
  zone3Assignments?: Record<string, string>
): Record<string, string> {
  if (!zone3Assignments) return {}
  const carryover: Record<string, string> = {}
  for (const id of ZONE3_SHARED_TOKENS) {
    const val = zone3Assignments[id]
    if (val && ZONE13_GLYPHS[id].accepts.includes(normalizeReading(val))) {
      carryover[id] = val
    }
  }
  return carryover
}
