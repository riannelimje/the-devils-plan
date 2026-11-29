'use client'

/**
 * The Exile — local progress.
 *
 * Everything lives in one versioned localStorage record. The game has no
 * accounts, so this is the whole save file: which chambers have been read,
 * and every glyph reading the player has entered.
 */

import { useCallback, useEffect, useRef, useState } from 'react'

const STORAGE_KEY = 'the-devils-plan:exile:v1'

export interface ZoneProgress {
  assignments: Record<string, string>
  completedInscriptions: string[]
}

export interface ExileProgress {
  version: 1
  prologueSeen: boolean
  zones: Record<string, ZoneProgress>
}

export const EMPTY_PROGRESS: ExileProgress = {
  version: 1,
  prologueSeen: false,
  zones: {},
}

function readProgress(): ExileProgress {
  if (typeof window === 'undefined') return EMPTY_PROGRESS
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_PROGRESS
    const parsed = JSON.parse(raw) as Partial<ExileProgress>
    if (!parsed || parsed.version !== 1) return EMPTY_PROGRESS
    return {
      version: 1,
      prologueSeen: Boolean(parsed.prologueSeen),
      zones: parsed.zones && typeof parsed.zones === 'object' ? parsed.zones : {},
    }
  } catch {
    return EMPTY_PROGRESS
  }
}

function writeProgress(progress: ExileProgress) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Storage can be full or blocked; the session still works in memory.
  }
}

export function useExileProgress() {
  const [progress, setProgress] = useState<ExileProgress>(EMPTY_PROGRESS)
  const [mounted, setMounted] = useState(false)
  const current = useRef<ExileProgress>(EMPTY_PROGRESS)

  useEffect(() => {
    const loaded = readProgress()
    current.current = loaded
    setProgress(loaded)
    setMounted(true)

    function onStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY) return
      const next = readProgress()
      current.current = next
      setProgress(next)
    }

    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const update = useCallback(
    (change: (progress: ExileProgress) => ExileProgress) => {
      const next = change(current.current)
      current.current = next
      setProgress(next)
      writeProgress(next)
    },
    []
  )

  const markPrologueSeen = useCallback(() => {
    update((value) =>
      value.prologueSeen ? value : { ...value, prologueSeen: true }
    )
  }, [update])

  const saveZone = useCallback(
    (zoneId: string, zone: ZoneProgress) => {
      update((value) => ({
        ...value,
        zones: { ...value.zones, [zoneId]: zone },
      }))
    },
    [update]
  )

  const resetZone = useCallback(
    (zoneId: string) => {
      update((value) => {
        const zones = { ...value.zones }
        delete zones[zoneId]
        return { ...value, zones }
      })
    },
    [update]
  )

  const resetAll = useCallback(() => {
    update(() => ({ ...EMPTY_PROGRESS, zones: {} }))
  }, [update])

  return {
    progress,
    mounted,
    markPrologueSeen,
    saveZone,
    resetZone,
    resetAll,
  }
}
