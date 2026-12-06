/**
 * Zone 9 — The Duel.
 *
 * A giant figure pierced by spears, surrounded by smaller spearmen.
 * Seven glyphs along the bottom frame:
 *   small · person · many · kill · big · person · together (with spears)
 */

export type PartOfSpeech = 'noun' | 'verb' | 'adjective' | 'function'
export type PlayMode = 'freeform' | 'guided'

export interface Zone9GlyphDef {
  id: string
  pos: PartOfSpeech
  meaning: string
  accepts: string[]
  sharedFromZone3?: boolean
  hint: string
}

export const ZONE9_GLYPHS: Record<string, Zone9GlyphDef> = {
  small: {
    id: 'small',
    pos: 'adjective',
    meaning: 'small',
    accepts: ['small', 'little', 'tiny'],
    sharedFromZone3: true,
    hint: 'Known from Zone III (the small bird).',
  },
  person: {
    id: 'person',
    pos: 'noun',
    meaning: 'person',
    accepts: ['person', 'human', 'man', 'people'],
    sharedFromZone3: true,
    hint: 'Known from Zone III (the triangle sign).',
  },
  many: {
    id: 'many',
    pos: 'function',
    meaning: 'many',
    accepts: ['many', 'plural', 's', 'several'],
    sharedFromZone3: true,
    hint: 'Known from Zone III (the wind swirl plural marker).',
  },
  kill: {
    id: 'kill',
    pos: 'verb',
    meaning: 'kill',
    accepts: ['kill', 'kills', 'attack', 'hunt', 'slay', 'defeat'],
    hint: 'Verb dot above the crossed frame — what the spearmen are doing.',
  },
  big: {
    id: 'big',
    pos: 'adjective',
    meaning: 'big',
    accepts: ['big', 'large', 'giant', 'tall', 'huge'],
    hint: 'Same box and rising tone as small, but with a large circle inside.',
  },
  together: {
    id: 'together',
    pos: 'function',
    meaning: 'with spears',
    accepts: [
      'with spears',
      'with spear',
      'spear',
      'spears',
      'together',
      'weapon',
      'duel',
    ],
    hint: 'Crossed spears — how the many small people bring down the giant.',
  },
}

export const DUEL_SENTENCE = {
  id: 'duel-rule',
  tokens: ['small', 'person', 'many', 'kill', 'big', 'person', 'together'],
  translation: 'Many small people kill a big person with spears.',
  why: 'Three signs come straight from Zone III (small, person, many). The giant circle inside the box flips small into big, and the crossed spears show how numbers overcome strength.',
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
      'Three signs carry over from Zone III. Read the mural to decipher the remaining three.',
  },
  guided: {
    label: 'Guided',
    short: 'Read with a word bank',
    tagline:
      'Shared signs are filled in. Choose readings for the three new signs from the word bank.',
  },
}

export const GUIDED_KNOWN = new Set(['small', 'person', 'many'])

export const GUIDED_BANK: Record<string, string[]> = {
  kill: ['kill', 'feed', 'hide'],
  big: ['big', 'old', 'red'],
  together: ['with spears', 'at night', 'by fire'],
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
  const def = ZONE9_GLYPHS[token]
  if (!def) return false
  const entered = normalizeReading(assignments[token] ?? '')
  if (!entered) return false
  return def.accepts.includes(entered)
}

export function isDuelResolved(
  mode: PlayMode,
  assignments: Record<string, string>
): boolean {
  return DUEL_SENTENCE.tokens.every((token) =>
    isTokenCorrect(mode, token, assignments)
  )
}

export function extractZone9Carryover(
  zone3Assignments?: Record<string, string>
): Record<string, string> {
  if (!zone3Assignments) return {}
  const carryover: Record<string, string> = {}
  for (const id of ['small', 'person', 'many'] as const) {
    const val = zone3Assignments[id]
    if (val && ZONE9_GLYPHS[id].accepts.includes(normalizeReading(val))) {
      carryover[id] = val
    }
  }
  return carryover
}
