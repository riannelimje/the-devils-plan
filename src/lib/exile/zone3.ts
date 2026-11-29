/**
 * Zone 3 — The Counting Wall / left inscription.
 *
 * This is the canonical data source for the playable chamber. The frozen POC
 * keeps its own `src/lib/exilePoc.ts` so nothing there changes by accident.
 *
 * Two inscriptions:
 *   I.  the counting key (four rows, already built)
 *   II. the left block (eight rows, confirmed from episode 6)
 *
 * One glyph carries one meaning across the whole chamber: a reading entered in
 * either inscription propagates everywhere that sign appears.
 */

export type GlyphKind = 'pictograph' | 'numeral'
export type PartOfSpeech = 'noun' | 'verb' | 'numeral' | 'function' | 'adjective'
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
  snake: { id: 'snake', kind: 'pictograph', pos: 'noun', meaning: 'snake' },
  fruit: { id: 'fruit', kind: 'pictograph', pos: 'noun', meaning: 'fruit' },
  grass: { id: 'grass', kind: 'pictograph', pos: 'noun', meaning: 'grass' },
  tree: { id: 'tree', kind: 'pictograph', pos: 'noun', meaning: 'tree' },
  nest: { id: 'nest', kind: 'pictograph', pos: 'noun', meaning: 'nest' },
  arm: { id: 'arm', kind: 'pictograph', pos: 'noun', meaning: 'arm' },
  leg: { id: 'leg', kind: 'pictograph', pos: 'noun', meaning: 'leg' },
  has: { id: 'has', kind: 'pictograph', pos: 'verb', meaning: 'has' },
  eat: { id: 'eat', kind: 'pictograph', pos: 'verb', meaning: 'eat' },
  sound: {
    id: 'sound',
    kind: 'pictograph',
    pos: 'verb',
    meaning: 'make a sound',
  },
  make: { id: 'make', kind: 'pictograph', pos: 'verb', meaning: 'make' },
  can: { id: 'can', kind: 'pictograph', pos: 'function', meaning: 'can' },
  not: { id: 'not', kind: 'pictograph', pos: 'function', meaning: 'not' },
  with: { id: 'with', kind: 'pictograph', pos: 'function', meaning: 'with' },
  head: { id: 'head', kind: 'pictograph', pos: 'noun', meaning: 'head' },
  tail: { id: 'tail', kind: 'pictograph', pos: 'noun', meaning: 'tail' },
  egg: { id: 'egg', kind: 'pictograph', pos: 'noun', meaning: 'egg' },
  many: { id: 'many', kind: 'pictograph', pos: 'function', meaning: 'many' },
  and: { id: 'and', kind: 'pictograph', pos: 'function', meaning: 'and' },
  become: { id: 'become', kind: 'pictograph', pos: 'verb', meaning: 'become' },
  small: { id: 'small', kind: 'pictograph', pos: 'adjective', meaning: 'small' },
  'num-0': {
    id: 'num-0',
    kind: 'numeral',
    pos: 'numeral',
    meaning: '0',
    digit: 0,
  },
  'num-2': {
    id: 'num-2',
    kind: 'numeral',
    pos: 'numeral',
    meaning: '2',
    digit: 2,
  },
  'num-4': {
    id: 'num-4',
    kind: 'numeral',
    pos: 'numeral',
    meaning: '4',
    digit: 4,
  },
  'num-8': {
    id: 'num-8',
    kind: 'numeral',
    pos: 'numeral',
    meaning: '8',
    digit: 8,
  },
}

export interface SentenceDef {
  id: string
  tokens: string[]
  translation: string
  why: string
}

export interface InscriptionDef {
  id: string
  name: string
  sentences: SentenceDef[]
}

export const COUNTING_KEY: SentenceDef[] = [
  {
    id: 'person-2',
    tokens: ['person', 'has', 'num-2', 'arm'],
    translation: 'The person has two arms.',
    why: 'The person raises two arms — and the same numeral returns in the bird row.',
  },
  {
    id: 'snake-0',
    tokens: ['snake', 'has', 'num-0', 'arm'],
    translation: 'The snake has no arms.',
    why: 'Zero is written as an empty gap, not a sign. The snake has no arms.',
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
    id: 'snake-head-tail',
    tokens: ['snake', 'has', 'head', 'and', 'tail'],
    translation: 'The snake has a head and a tail.',
    why: 'The diamond is its head and the spiral is its tail, joined by the chevron.',
  },
  {
    id: 'spider-8',
    tokens: ['spider', 'has', 'num-8', 'leg'],
    translation: 'The spider has eight legs.',
    why: 'Count the spider’s legs in the mural: eight.',
  },
  {
    id: 'bird-eggs',
    tokens: ['bird', 'make', 'egg', 'many'],
    translation: 'The bird makes many eggs.',
    why: 'The bird makes many eggs — the wind-like sign means many.',
  },
  {
    id: 'egg-small-bird',
    tokens: ['egg', 'become', 'small', 'bird'],
    translation: 'The egg hatches into a small bird.',
    why: 'The arrow is become / wake: the egg turns into a small bird.',
  },
]

export const LEFT_INSCRIPTION: SentenceDef[] = [
  {
    id: 'sound-bird',
    tokens: ['bird', 'can', 'sound'],
    translation: 'The bird can make a sound.',
    why: 'The bird opens its beak in the mural. The same verb returns in the compass clue.',
  },
  {
    id: 'sound-person',
    tokens: ['person', 'can', 'sound'],
    translation: 'The person can make a sound.',
    why: 'A person has a mouth; the sign is about sound, not breath.',
  },
  {
    id: 'sound-fruit',
    tokens: ['fruit', 'can', 'not', 'sound'],
    translation: 'The fruit cannot make a sound.',
    why: 'The negation turns the same verb upside down — fruit has no voice.',
  },
  {
    id: 'eat-fruit',
    tokens: ['person', 'eat', 'fruit'],
    translation: 'The person eats fruit.',
    why: 'The figure reaches into the tree for the round fruit.',
  },
  {
    id: 'eat-grass',
    tokens: ['cow', 'eat', 'grass'],
    translation: 'The cow eats grass.',
    why: 'The cow stands over the tufts of grass in the mural.',
  },
  {
    id: 'eat-spider',
    tokens: ['bird', 'eat', 'spider'],
    translation: 'The bird eats the spider.',
    why: 'The birds are drawn above the spider, beaks pointed at it.',
  },
  {
    id: 'eat-bird',
    tokens: ['snake', 'eat', 'bird'],
    translation: 'The snake eats the bird.',
    why: 'The snake winds up the tree toward the birds and their nest.',
  },
  {
    id: 'nest-tree',
    tokens: ['bird', 'make', 'nest', 'with', 'tree'],
    translation: 'The bird builds a nest from the tree.',
    why: 'The nest sits in the branches — the bird makes it from the tree.',
  },
]

export const INSCRIPTIONS: InscriptionDef[] = [
  { id: 'counting-key', name: 'The counting key', sentences: COUNTING_KEY },
  {
    id: 'left-inscription',
    name: 'The left inscription',
    sentences: LEFT_INSCRIPTION,
  },
]

export const INSCRIPTION_BY_ID = new Map(
  INSCRIPTIONS.map((inscription) => [inscription.id, inscription])
)

export const MODES: Record<
  PlayMode,
  {
    label: string
    short: string
    tagline: string
    input: 'type' | 'bank'
    showHints: boolean
    dictionaryTitle: string
  }
> = {
  freeform: {
    label: 'Freeform',
    short: 'Type your reading',
    tagline:
      'Every sign is blank. Read the mural, then type what you think each glyph means.',
    input: 'type',
    showHints: false,
    dictionaryTitle: 'Your dictionary',
  },
  guided: {
    label: 'Guided',
    short: 'Read with a word bank',
    tagline:
      'The nouns are known. Choose from word banks built to catch plausible mistakes.',
    input: 'bank',
    showHints: true,
    dictionaryTitle: 'Guided word banks',
  },
}

/** Signs the player must deduce in Guided mode, per inscription. */
export const GUIDED_UNKNOWN: Record<string, string[]> = {
  'counting-key': [
    'num-2',
    'num-4',
    'num-8',
    'head',
    'and',
    'tail',
    'egg',
    'many',
    'become',
    'small',
  ],
  'left-inscription': [
    'can',
    'sound',
    'not',
    'fruit',
    'grass',
    'spider',
    'snake',
    'eat',
    'make',
    'nest',
    'with',
    'tree',
  ],
}

/**
 * Guided options. Decoys are deliberate: "breathe" and "apple" are the two
 * readings players are most likely to bring from the show.
 */
export const GUIDED_BANK: Record<string, string[]> = {
  head: ['head', 'tail', 'fruit', 'eye'],
  and: ['and', 'can', 'with', 'or'],
  tail: ['tail', 'head', 'spider', 'snake'],
  egg: ['egg', 'fruit', 'nest', 'seed'],
  many: ['many', 'plural', 'all', 'few'],
  become: ['become', 'hatch', 'make', 'eat'],
  small: ['small', 'big', 'tiny', 'large'],
  sound: ['make a sound', 'make noise', 'breathe', 'call', 'speak'],
  fruit: ['fruit', 'apple', 'seed', 'tree'],
  can: ['can', 'not', 'and', 'with'],
  not: ['not', 'can', 'and', 'no'],
  eat: ['eat', 'make', 'see', 'have'],
  snake: ['snake', 'spider', 'bird', 'worm'],
  spider: ['spider', 'bird', 'snake', 'insect'],
  make: ['make', 'eat', 'build', 'have'],
  nest: ['nest', 'tree', 'fruit', 'house'],
  with: ['with', 'and', 'to', 'of'],
  tree: ['tree', 'grass', 'nest', 'wood'],
  grass: ['grass', 'fruit', 'tree', 'reed'],
  'num-2': ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
  'num-4': ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
  'num-8': ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
}

/** Accepted freeform readings. Deliberate decoys are NOT accepted. */
const ALIASES: Record<string, string[]> = {
  person: ['person', 'people', 'human', 'man', 'woman', 'body'],
  bird: ['bird', 'birds'],
  cow: ['cow', 'cows', 'cattle', 'ox', 'bull'],
  spider: ['spider', 'spiders'],
  snake: ['snake', 'snakes'],
  fruit: ['fruit', 'fruits'],
  grass: ['grass', 'grasses'],
  tree: ['tree', 'trees'],
  nest: ['nest', 'nests'],
  leg: ['leg', 'legs'],
  arm: ['arm', 'arms'],
  has: ['has', 'have', 'possesses', 'holds'],
  eat: ['eat', 'eats', 'eating', 'devour'],
  sound: [
    'make a sound',
    'makes a sound',
    'make noise',
    'makes noise',
    'make sound',
    'makes sound',
    'sound',
    'sounds',
    'noise',
    'vocalize',
    'voice',
    'call',
    'calls',
  ],
  make: ['make', 'makes', 'build', 'builds', 'create', 'built'],
  can: ['can', 'able to', 'may'],
  not: ['not', "cannot", "can't", 'no'],
  with: ['with', 'from', 'using', 'by'],
  head: ['head', 'heads'],
  and: ['and', '&', 'plus'],
  tail: ['tail', 'tails'],
  egg: ['egg', 'eggs'],
  many: ['many', 'plural', 'lots', 'several', 'a lot of'],
  become: ['become', 'becomes', 'hatch', 'hatches', 'turn into', 'wake', 'wake up'],
  small: ['small', 'little', 'tiny', 'baby'],
  'num-0': ['0', 'zero', 'none', 'no'],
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

export function isGuessCorrect(glyphId: string, value: string | undefined): boolean {
  if (!value) return false
  const normalized = normalizeGuess(value)
  const accepted = ALIASES[glyphId] ?? [GLYPHS[glyphId].meaning.toLowerCase()]
  return accepted.includes(normalized)
}

export function isUnknown(
  mode: PlayMode,
  inscriptionId: string,
  glyphId: string
): boolean {
  // Zero has no sign at all — it is an empty gap on the stone.
  if (glyphId === 'num-0') return false
  if (mode === 'freeform') return true
  return GUIDED_UNKNOWN[inscriptionId]?.includes(glyphId) ?? false
}

export function tokenGloss(
  mode: PlayMode,
  inscriptionId: string,
  glyphId: string,
  assignments: Record<string, string>
): string {
  const assigned = assignments[glyphId]
  if (assigned !== undefined) return assigned
  if (isUnknown(mode, inscriptionId, glyphId)) return '?'
  return GLYPHS[glyphId].meaning
}

export function buildGloss(
  mode: PlayMode,
  inscriptionId: string,
  sentence: SentenceDef,
  assignments: Record<string, string>
): string {
  return sentence.tokens
    .map((token) => tokenGloss(mode, inscriptionId, token, assignments))
    .join(' ')
}

export function isTokenCorrect(
  mode: PlayMode,
  inscriptionId: string,
  glyphId: string,
  assignments: Record<string, string>
): boolean {
  if (!isUnknown(mode, inscriptionId, glyphId)) return true
  return isGuessCorrect(glyphId, assignments[glyphId])
}

export function isSentenceResolved(
  mode: PlayMode,
  inscriptionId: string,
  sentence: SentenceDef,
  assignments: Record<string, string>
): boolean {
  return sentence.tokens.every((id) =>
    isTokenCorrect(mode, inscriptionId, id, assignments)
  )
}

export function glyphsInResolvedRows(
  mode: PlayMode,
  inscriptionId: string,
  assignments: Record<string, string>
): Set<string> {
  const learned = new Set<string>()
  for (const sentence of INSCRIPTION_BY_ID.get(inscriptionId)?.sentences ?? []) {
    if (isSentenceResolved(mode, inscriptionId, sentence, assignments)) {
      for (const token of sentence.tokens) learned.add(token)
    }
  }
  return learned
}

/**
 * Evidence nudges for Guided mode. These are the whole point of the decoy
 * banks: a wrong reading is met with a contradiction to check, not a red mark.
 */
export function guidedNudge(assignments: Record<string, string>): string | null {
  if (assignments.sound === 'breathe') {
    return 'If it were breathe, the fruit row would make no sense. Look at the bird’s beak in the mural, then open the compass plate (Zone 7) and read the bird clue.'
  }
  if (assignments.fruit === 'apple') {
    return 'The sign is the generic fruit, not one kind of fruit. Check the person row against the cow row in the mural.'
  }
  if (assignments.snake === 'spider' || assignments.spider === 'snake') {
    return 'Count the legs and read the heads. The spider shares a sign with the counting key; the snake does not.'
  }
  if (assignments.not === 'no') {
    return 'This negation is built from the same root as “not have.” Try the form that turns “can” into “cannot.”'
  }
  return null
}
