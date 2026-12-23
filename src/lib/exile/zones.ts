/**
 * The Exile — floor map.
 *
 * The full wall is 922 × 918. It holds thirteen inscribed panels around a
 * central compass. The empty panel at (325,165 → 495,325) is blank stone and is
 * deliberately not a zone. The Center carries the freed number 7, so the game
 * numbers run 1–14 with no gap:
 *
 *   panels 1–6, The Center as 7, panels 8–14.
 *
 * Zone 3 (The Counting Wall) is the first chamber to open. The rest are sealed
 * until their inscriptions are transcribed.
 */

import type { ExileProgress } from './progress'

export const FLOOR = { width: 922, height: 918 } as const

/** The blank panel. No seal, no zone. */
export const BLANK_BOX = [398, 184, 525, 383] as const

export type ZoneStatus = 'live' | 'cutting' | 'sealed'
export type DerivedZoneState = 'open' | 'in-progress' | 'read' | 'cutting' | 'sealed'

export interface InscriptionDef {
  id: string
  name: string
  /** False when the inscription has not been transcribed yet. */
  available: boolean
}

export interface ZoneDef {
  id: string
  /** Display number: 1–14; the blank panel has no number. */
  number: string
  /** Roman numeral for headings. */
  roman: string
  name: string
  /** Pixel box on the 922 × 918 floor: x1, y1, x2, y2. */
  box: readonly [number, number, number, number]
  status: ZoneStatus
  /** One line, used on the map and in the ledger. */
  description: string
  /** Longer copy for the chamber sheet. */
  detail: string
  /** High-resolution rubbing/panel image for the swipeable plate viewer. */
  panelImage?: string
  href?: string
  inscriptions: InscriptionDef[]
}

export const ZONES: ZoneDef[] = [
  {
    id: '1',
    number: '1',
    roman: 'I',
    name: 'The Path',
    box: [13, 13, 185, 182],
    status: 'sealed',
    description: 'A figure walks a winding road toward a tree.',
    detail:
      'A figure walks a winding road toward a tree. The stone records direction: who goes, and where.',
    panelImage: '/images/exile/zones/zone1-path.png',
    inscriptions: [{ id: 'inscription', name: 'The path', available: false }],
  },
  {
    id: '2',
    number: '2',
    roman: 'II',
    name: 'The Arrows',
    box: [190, 13, 368, 182],
    status: 'sealed',
    description: 'Clauses joined by arrows, with Korean glosses under the pieces.',
    detail:
      'A dense block of clauses joined by arrows. This chamber is a reordering game: rearrange the hieroglyph pieces into a sentence, using the Korean written under each part to form words. It is self-contained and does not affect the other chambers.',
    panelImage: '/images/exile/zones/zone2-arrows.png',
    inscriptions: [{ id: 'inscription', name: 'The arrows', available: false }],
  },
  {
    id: '3',
    number: '3',
    roman: 'III',
    name: 'The Counting Wall',
    box: [373, 13, 644, 182],
    status: 'live',
    description: 'A mural of creatures beside a counting key.',
    detail:
      'A mural of people and animals beside a counting key. The first chamber to open. Both inscriptions are cut and ready to solve.',
    panelImage: '/images/exile/zones/zone3-counting-wall.jpg',
    href: '/games/exile/zone/3',
    inscriptions: [
      { id: 'counting-key', name: 'The counting key', available: true },
      { id: 'left-inscription', name: 'The left inscription', available: true },
    ],
  },
  {
    id: '4',
    number: '4',
    roman: 'IV',
    name: "God's Test",
    box: [648, 13, 909, 383],
    status: 'cutting',
    description: 'A seven-by-seven grid beneath a title glyph.',
    detail:
      'A seven-by-seven grid beneath a title glyph. The Trial of God waits inside it.',
    panelImage: '/images/exile/zones/zone4-gods-test.png',
    inscriptions: [{ id: 'inscription', name: "God's Test", available: false }],
  },
  {
    id: '5',
    number: '5',
    roman: 'V',
    name: 'The Constellation',
    box: [13, 184, 278, 383],
    status: 'sealed',
    description: 'A constellation stitched across the panel.',
    detail:
      'A constellation stitched across the panel, with a figure standing beneath it.',
    panelImage: '/images/exile/zones/zone5-constellation.png',
    inscriptions: [{ id: 'inscription', name: 'The constellation', available: false }],
  },
  {
    id: '6',
    number: '6',
    roman: 'VI',
    name: 'The Lines',
    box: [282, 184, 397, 383],
    status: 'sealed',
    description: 'Eight lines of unbroken script.',
    detail:
      'Eight lines of unbroken script. The stone records grammar: repetition, plural, order.',
    panelImage: '/images/exile/zones/zone6-lines.png',
    inscriptions: [{ id: 'inscription', name: 'The lines', available: false }],
  },
  {
    id: '8',
    number: '8',
    roman: 'VIII',
    name: 'The Numbers',
    box: [525, 184, 643, 383],
    status: 'live',
    description: 'A narrow oval crowded with numerals.',
    detail:
      "A narrow oval crowded with the nine non-zero numerals beneath the person seal. Zero is absent — on the stone, zero is an empty gap. Deciphering 1–9 prepares you for God's Test.",
    panelImage: '/images/exile/zones/zone8-numbers.png',
    href: '/games/exile/zone/8',
    inscriptions: [{ id: 'numbers', name: 'The numbers', available: true }],
  },
  {
    id: '9',
    number: '9',
    roman: 'IX',
    name: 'The Duel',
    box: [13, 389, 284, 610],
    status: 'live',
    description: 'A figure pierced by spears.',
    detail:
      'A giant figure pierced by spears, surrounded by smaller spearmen. Seven glyphs beneath the mural record what numbers can overcome.',
    panelImage: '/images/exile/zones/zone9-duel.png',
    href: '/games/exile/zone/9',
    inscriptions: [{ id: 'duel-rule', name: 'The duel', available: true }],
  },
  {
    id: '10',
    number: '10',
    roman: 'X',
    name: 'The Hanged',
    box: [633, 389, 909, 619],
    status: 'sealed',
    description: 'A body hanging from a branch, bound in rope.',
    detail:
      'A body hangs from a branch, bound in rope. The stone records life, death, and negation.',
    panelImage: '/images/exile/zones/zone10-hanged.png',
    inscriptions: [{ id: 'inscription', name: 'The hanged', available: false }],
  },
  {
    id: '11',
    number: '11',
    roman: 'XI',
    name: 'The Rules',
    box: [13, 616, 284, 901],
    status: 'sealed',
    description: 'Two title glyphs above six lines.',
    detail:
      'Two title glyphs above six lines. The stone records the rules of the Exile.',
    panelImage: '/images/exile/zones/zone11-rules.png',
    inscriptions: [{ id: 'inscription', name: 'The rules', available: false }],
  },
  {
    id: '12',
    number: '12',
    roman: 'XII',
    name: 'The Orrery',
    box: [633, 624, 909, 726],
    status: 'sealed',
    description: 'A circular star map beside a short inscription.',
    detail:
      'A circular star map beside a short inscription. The stone records time, and the sixth day.',
    panelImage: '/images/exile/zones/zone12-orrery.png',
    inscriptions: [{ id: 'inscription', name: 'The orrery', available: false }],
  },
  {
    id: '13',
    number: '13',
    roman: 'XIII',
    name: 'The Feast',
    box: [286, 733, 633, 901],
    status: 'live',
    description: 'Birds and animals piled across a branch.',
    detail:
      'Birds and animals piled across a branch. Two short lines record what the black birds do to the dead, and why the dead make no sound.',
    panelImage: '/images/exile/zones/zone13-feast.png',
    href: '/games/exile/zone/13',
    inscriptions: [{ id: 'feast', name: 'The feast', available: true }],
  },
  {
    id: '14',
    number: '14',
    roman: 'XIV',
    name: 'The Three Faces',
    box: [633, 733, 909, 901],
    status: 'live',
    description: 'Three faces beside two blocks of script.',
    detail:
      'Three faces — front, left, and right — beside two blocks of script. Together they record the seven openings of the human head: mouth, eyes, and ears.',
    panelImage: '/images/exile/zones/zone14-three-faces.png',
    href: '/games/exile/zone/14',
    inscriptions: [
      { id: 'left-block', name: 'The seven holes', available: true },
      { id: 'right-block', name: 'Sight and hearing', available: true },
    ],
  },
  {
    id: 'c',
    number: '7',
    roman: 'VII',
    name: 'The Center',
    box: [286, 389, 633, 726],
    status: 'sealed',
    description: 'The four-colour compass at the heart of the floor.',
    detail:
      'The four-colour compass at the centre of the floor. The chamber ledger lives here, and the door opens when every chamber is solved.',
    panelImage: '/images/exile/zones/center.png',
    inscriptions: [{ id: 'door', name: 'The door', available: false }],
  },
]

export const ZONE_BY_ID = new Map(ZONES.map((zone) => [zone.id, zone]))

/** The order chambers will be cut and released. */
export const RELEASE_ORDER = [
  '3',
  '4',
  '8',
  '14',
  '9',
  '10',
  '11',
  '12',
  '13',
  '1',
  '2',
  '5',
  '6',
  'c',
] as const

export const TRANSMISSIONS = [
  { code: '01', text: 'Zone III opened — the counting key' },
  { code: '02', text: 'Zone III left inscription opened' },
  { code: '03', text: 'Zone IV being cut' },
  { code: '04', text: 'Zone VIII opened — the numbers' },
  { code: '05', text: 'Zone IX opened — the duel' },
  { code: '06', text: 'Zone XIII opened — the feast' },
  { code: '07', text: 'Zone XIV opened — the three faces' },
] as const

export function zoneInscriptionsDone(
  zone: ZoneDef,
  progress: ExileProgress
): number {
  const done = progress.zones[zone.id]?.completedInscriptions ?? []
  return zone.inscriptions.filter((inscription) => done.includes(inscription.id))
    .length
}

export function isZoneRead(zone: ZoneDef, progress: ExileProgress): boolean {
  return zoneInscriptionsDone(zone, progress) >= zone.inscriptions.length
}

export function readChamberCount(progress: ExileProgress): number {
  return ZONES.filter((zone) => isZoneRead(zone, progress)).length
}

export function deriveZoneState(
  zone: ZoneDef,
  progress: ExileProgress
): DerivedZoneState {
  if (zone.id === 'c') {
    const others = ZONES.filter((candidate) => candidate.id !== 'c')
    if (others.every((candidate) => isZoneRead(candidate, progress))) return 'open'
    return 'sealed'
  }

  if (zone.status === 'cutting') return 'cutting'
  if (zone.status === 'sealed') return 'sealed'

  const done = zoneInscriptionsDone(zone, progress)
  if (done === 0) return 'open'
  if (done >= zone.inscriptions.length) return 'read'
  return 'in-progress'
}

export function zoneProgressLabel(
  zone: ZoneDef,
  progress: ExileProgress
): string {
  const done = zoneInscriptionsDone(zone, progress)
  const total = zone.inscriptions.length
  if (done === 0) return `${total} inscription${total === 1 ? '' : 's'}`
  return `${done}/${total} inscription${total === 1 ? '' : 's'}`
}

export function nextZoneAfter(id: string): ZoneDef | undefined {
  const index = RELEASE_ORDER.indexOf(id as (typeof RELEASE_ORDER)[number])
  if (index === -1) return undefined
  const nextId = RELEASE_ORDER[index + 1]
  return nextId ? ZONE_BY_ID.get(nextId) : undefined
}

/** Display and keyboard order: a continuous 1–14, with The Center as 7. */
export const DISPLAY_ZONES = [...ZONES].sort(
  (a, b) => Number(a.number) - Number(b.number)
)

/** Chambers with a high-res plate available for the comparison viewer. */
export const PLATE_ZONES = DISPLAY_ZONES.filter(
  (zone): zone is ZoneDef & { panelImage: string } => Boolean(zone.panelImage)
)

export const STATE_LABEL: Record<DerivedZoneState, string> = {
  open: 'Open',
  'in-progress': 'In progress',
  read: 'Solved',
  cutting: 'In transcription',
  sealed: 'Sealed',
}
