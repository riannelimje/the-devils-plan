/**
 * Zone 3 "Counting Wall" data.
 *
 * The real Exile panel writes each sentence as a row of pictographs with a
 * part-of-speech marker above every root: a bar for nouns, a dot for verbs.
 * The right-hand block is the counting key. We use the four rows that share
 * the counting vocabulary:
 *
 *   person  has  [2]  arm
 *   bird    has  [2]  leg
 *   cow     has  [4]  leg
 *   spider  has  [8]  leg
 *
 * The triangle is person and the diamond-headed figure is bird (confirmed
 * against the stele). Zero is a blank gap, not a digit; the spiral is a plural
 * marker, not past tense. See `docs/exile-language.md`.
 *
 * Two ways to read the wall:
 *   freeform — every sign is blank. Type your reading into each box.
 *   guided   — the nouns are known, deduce the numerals from a bank.
 *
 * One glyph carries one meaning, so a reading propagates to every row the
 * glyph appears in.
 */

export type GlyphKind = 'pictograph' | 'numeral'
export type PartOfSpeech = 'noun' | 'verb' | 'numeral'
export type PlayMode = 'freeform' | 'guided'

export interface GlyphDef {
  id: string
  kind: GlyphKind
  pos: PartOfSpeech
  meaning: string
  digit?: number
}

export const GLYPHS: Record<string, GlyphDef> = {
  person: { id: 'person', kind: 'pictograph', pos: 'noun', meaning: 'person' },
  bird: { id: 'bird', kind: 'pictograph', pos: 'noun', meaning: 'bird' },
  cow: { id: 'cow', kind: 'pictograph', pos: 'noun', meaning: 'cow' },
  spider: { id: 'spider', kind: 'pictograph', pos: 'noun', meaning: 'spider' },
  leg: { id: 'leg', kind: 'pictograph', pos: 'noun', meaning: 'leg' },
  arm: { id: 'arm', kind: 'pictograph', pos: 'noun', meaning: 'arm' },
  has: { id: 'has', kind: 'pictograph', pos: 'verb', meaning: 'has' },
  'num-2': { id: 'num-2', kind: 'numeral', pos: 'numeral', meaning: '2', digit: 2 },
  'num-4': { id: 'num-4', kind: 'numeral', pos: 'numeral', meaning: '4', digit: 4 },
  'num-8': { id: 'num-8', kind: 'numeral', pos: 'numeral', meaning: '8', digit: 8 },
}

export const ALL_GLYPHS = Object.keys(GLYPHS)
export const NUMERALS = ['num-2', 'num-4', 'num-8']

export interface SentenceDef {
  id: string
  tokens: string[]
  /** Canonical English once the row resolves. */
  translation: string
  /** One-line reasoning revealed with the row. */
  why: string
}

export const SENTENCES: SentenceDef[] = [
  {
    id: 'person-2',
    tokens: ['person', 'has', 'num-2', 'arm'],
    translation: 'The person has two arms.',
    why: 'The person raises two arms — and the same numeral returns in the bird row.',
  },
  {
    id: 'bird-2',
    tokens: ['bird', 'has', 'num-2', 'leg'],
    translation: 'The bird has two legs.',
    why: 'Two legs, one numeral. The bird shares its number with the person.',
  },
  {
    id: 'cow-4',
    tokens: ['cow', 'has', 'num-4', 'leg'],
    translation: 'The cow has four legs.',
    why: 'Four legs on the cow — the mural settles it.',
  },
  {
    id: 'spider-8',
    tokens: ['spider', 'has', 'num-8', 'leg'],
    translation: 'The spider has eight legs.',
    why: 'Count the spider’s legs in the mural: eight.',
  },
]

export interface ModeConfig {
  label: string
  short: string
  tagline: string
  /** Glyphs the player must identify in this mode. */
  unknowns: string[]
  /** Options offered in the picker. Empty for freeform. */
  bank: string[]
  input: 'type' | 'bank'
  showHints: boolean
  dictionaryTitle: string
}

export const MODES: Record<PlayMode, ModeConfig> = {
  freeform: {
    label: 'Freeform',
    short: 'Type your reading',
    tagline:
      'Every sign is blank. Read the mural, then type what you think each glyph means.',
    unknowns: ALL_GLYPHS,
    bank: [],
    input: 'type',
    showHints: false,
    dictionaryTitle: 'Your dictionary',
  },
  guided: {
    label: 'Guided',
    short: 'Read the numerals',
    tagline: 'The nouns are known. Deduce the three numerals.',
    unknowns: NUMERALS,
    bank: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
    input: 'bank',
    showHints: true,
    dictionaryTitle: 'Counting key',
  },
}

/**
 * Accepted readings. Freeform typing is forgiving: case, punctuation, plurals
 * and a few obvious synonyms all count.
 */
const ALIASES: Record<string, string[]> = {
  person: ['person', 'people', 'human', 'man', 'woman', 'body'],
  bird: ['bird', 'birds'],
  cow: ['cow', 'cows', 'cattle', 'ox', 'bull'],
  spider: ['spider', 'spiders'],
  leg: ['leg', 'legs'],
  arm: ['arm', 'arms'],
  has: ['has', 'have', 'possesses', 'holds'],
  'num-2': ['2', 'two'],
  'num-4': ['4', 'four'],
  'num-8': ['8', 'eight'],
}

export function normalizeGuess(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"“”‘’]/g, '')
    .replace(/\s+/g, ' ')
}

export function isGuessCorrect(
  glyphId: string,
  value: string | undefined
): boolean {
  if (!value) return false
  const normalized = normalizeGuess(value)
  const accepted = ALIASES[glyphId] ?? [GLYPHS[glyphId].meaning.toLowerCase()]
  return accepted.includes(normalized)
}

export function isUnknown(mode: PlayMode, glyphId: string): boolean {
  return MODES[mode].unknowns.includes(glyphId)
}

export function tokenGloss(
  mode: PlayMode,
  glyphId: string,
  assignments: Record<string, string>
): string {
  const assigned = assignments[glyphId]
  if (assigned !== undefined) return assigned
  if (isUnknown(mode, glyphId)) return '?'
  return GLYPHS[glyphId].meaning
}

export function buildGloss(
  mode: PlayMode,
  sentence: SentenceDef,
  assignments: Record<string, string>
): string {
  return sentence.tokens
    .map((token) => tokenGloss(mode, token, assignments))
    .join(' ')
}

export function isTokenCorrect(
  mode: PlayMode,
  glyphId: string,
  assignments: Record<string, string>
): boolean {
  if (!isUnknown(mode, glyphId)) return true
  return isGuessCorrect(glyphId, assignments[glyphId])
}

export function isSentenceResolved(
  mode: PlayMode,
  sentence: SentenceDef,
  assignments: Record<string, string>
): boolean {
  return sentence.tokens.every((id) => isTokenCorrect(mode, id, assignments))
}

export function glyphsInResolvedRows(
  mode: PlayMode,
  assignments: Record<string, string>
): Set<string> {
  const learned = new Set<string>()
  for (const sentence of SENTENCES) {
    if (isSentenceResolved(mode, sentence, assignments)) {
      for (const token of sentence.tokens) learned.add(token)
    }
  }
  return learned
}
