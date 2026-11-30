'use client'

/**
 * Privacy-first Exile telemetry.
 *
 * Vercel Analytics gets funnel events. Supabase stores the "read" milestones
 * (sentence, inscription, zone) so the client can show aggregate counts. The
 * anonymous ID is a random UUID kept in localStorage — no names, emails, or
 * IPs are stored.
 *
 * Every call is fire-and-forget. If analytics or Supabase is unavailable the
 * game continues and the social lines simply disappear.
 */

import { track } from '@vercel/analytics'

import { supabase } from '@/lib/supabase'

const ANON_ID_KEY = 'exile:anon-id'
const SENT_PREFIX = 'exile:sent:'
const COUNT_PREFIX = 'exile:count:'
const COUNTS_PREFIX = 'exile:counts:'
const COUNT_TTL = 5 * 60 * 1000
const FAIL_TTL = 30 * 1000

export type ExileEvent =
  | 'prologue_start'
  | 'prologue_enter'
  | 'prologue_skip'
  | 'zone_opened'
  | 'plates_opened'
  | 'plate_swipe'
  | 'sentence_read'
  | 'inscription_read'
  | 'zone_read'
  | 'assisted_mode_used'
  | 'zone_reset'
  | 'tutorial_start'
  | 'tutorial_step_complete'
  | 'tutorial_skipped'
  | 'tutorial_complete'

export interface ExileEventDetail {
  [key: string]: string | number | boolean | undefined
  zone?: string
  inscription?: string
}

export interface ReadCounts {
  /** Distinct browsers that read the whole zone. */
  zone: number
  /** Keyed by inscription id (counting-key, left-inscription). */
  inscriptions: Record<string, number>
  /** Keyed by sentence id (person-2, snake-0, …). */
  sentences: Record<string, number>
}

const READ_EVENTS: ReadonlySet<ExileEvent> = new Set([
  'sentence_read',
  'inscription_read',
  'zone_read',
])

export function getAnonId(): string | null {
  if (typeof window === 'undefined') return null
  try {
    let id = window.localStorage.getItem(ANON_ID_KEY)
    if (!id) {
      id = crypto.randomUUID()
      window.localStorage.setItem(ANON_ID_KEY, id)
    }
    return id
  } catch {
    return null
  }
}

function sentKey(event: string, zone?: string, inscription?: string): string {
  return `${SENT_PREFIX}${event}${zone ? `:${zone}` : ''}${
    inscription ? `:${inscription}` : ''
  }`
}

function hasSent(event: string, zone?: string, inscription?: string): boolean {
  try {
    return window.localStorage.getItem(sentKey(event, zone, inscription)) === '1'
  } catch {
    return false
  }
}

function markSent(event: string, zone?: string, inscription?: string) {
  try {
    window.localStorage.setItem(sentKey(event, zone, inscription), '1')
  } catch {
    // Storage may be blocked; duplicates are harmless (counts dedupe by ID).
  }
}

export function trackExileEvent(
  event: ExileEvent,
  detail: ExileEventDetail = {}
) {
  const isRead = READ_EVENTS.has(event)

  if (isRead) {
    // A read milestone needs a zone, and a sentence/inscription id where relevant.
    if (!detail.zone) return
    if (event !== 'zone_read' && !detail.inscription) return
    if (hasSent(event, detail.zone, detail.inscription)) return
    markSent(event, detail.zone, detail.inscription)
  }

  try {
    track(`exile_${event}`, detail)
  } catch {
    // Analytics must never break the game.
  }

  if (!isRead) return

  const anonId = getAnonId()
  if (!anonId) return

  void supabase.from('exile_events').insert({
    anon_id: anonId,
    zone: detail.zone,
    event,
    inscription: detail.inscription ?? null,
  })
}

function cacheJson(key: string, value: unknown) {
  try {
    window.sessionStorage.setItem(
      key,
      JSON.stringify({ at: Date.now(), value })
    )
  } catch {
    // Cache is optional.
  }
}

/**
 * Aggregate counts for one zone. Self is excluded so the copy can say
 * "others". Returns null only when the count cannot be loaded.
 */
export async function getReadCounts(zone: string): Promise<ReadCounts | null> {
  if (typeof window === 'undefined') return null

  const cacheKey = `${COUNTS_PREFIX}${zone}`
  try {
    const cached = window.sessionStorage.getItem(cacheKey)
    if (cached) {
      const parsed = JSON.parse(cached) as {
        at: number
        value: ReadCounts | null
      }
      const ttl = parsed.value === null ? FAIL_TTL : COUNT_TTL
      if (Date.now() - parsed.at < ttl) return parsed.value
    }
  } catch {
    // Ignore a bad or blocked cache entry.
  }

  try {
    const { data, error } = await supabase
      .from('exile_read_counts')
      .select('event,inscription,readers')
      .eq('zone', zone)

    if (error) {
      cacheJson(cacheKey, null)
      return null
    }

    // No rows yet means zero readers, not an unavailable count.
    const counts: ReadCounts = { zone: 0, inscriptions: {}, sentences: {} }

    for (const row of (data ?? []) as {
      event: string
      inscription: string | null
      readers: number | string
    }[]) {
      const readers = Number(row.readers ?? 0)
      if (!Number.isFinite(readers)) continue

      if (row.event === 'zone_read') {
        counts.zone = readers
      } else if (row.event === 'inscription_read' && row.inscription) {
        counts.inscriptions[row.inscription] = readers
      } else if (row.event === 'sentence_read' && row.inscription) {
        counts.sentences[row.inscription] = readers
      }
    }

    // The view includes this browser; subtract it where we already sent.
    if (hasSent('zone_read', zone)) counts.zone = Math.max(0, counts.zone - 1)
    for (const [id, value] of Object.entries(counts.inscriptions)) {
      if (hasSent('inscription_read', zone, id)) {
        counts.inscriptions[id] = Math.max(0, value - 1)
      }
    }
    for (const [id, value] of Object.entries(counts.sentences)) {
      if (hasSent('sentence_read', zone, id)) {
        counts.sentences[id] = Math.max(0, value - 1)
      }
    }

    cacheJson(cacheKey, counts)
    return counts
  } catch {
    cacheJson(cacheKey, null)
    return null
  }
}

/**
 * Zone-only count used by the chamber sheet. Kept on the original view so the
 * hub keeps working even if the richer read-counts view is not deployed yet.
 */
export async function getSolvedCount(zone: string): Promise<number | null> {
  if (typeof window === 'undefined') return null

  const cacheKey = `${COUNT_PREFIX}${zone}`
  try {
    const cached = window.sessionStorage.getItem(cacheKey)
    if (cached) {
      const parsed = JSON.parse(cached) as {
        at: number
        value: number | null
      }
      const ttl = parsed.value === null ? FAIL_TTL : COUNT_TTL
      if (Date.now() - parsed.at < ttl) return parsed.value
    }
  } catch {
    // Ignore a bad or blocked cache entry.
  }

  try {
    const { data, error } = await supabase
      .from('exile_solved_counts')
      .select('solved')
      .eq('zone', zone)
      .maybeSingle()

    if (error) {
      cacheJson(cacheKey, null)
      return null
    }

    // No rows yet means zero solvers, not an unavailable count.
    let value = data ? Number(data.solved ?? 0) : 0
    if (hasSent('zone_read', zone)) value = Math.max(0, value - 1)

    cacheJson(cacheKey, value)
    return value
  } catch {
    cacheJson(cacheKey, null)
    return null
  }
}

/** 1 → "1 other", 3 → "3 others", 120 → "100+ others". */
export function formatOthers(count: number): string {
  if (count >= 100) return '100+ others'
  if (count === 1) return '1 other'
  return `${count} others`
}
