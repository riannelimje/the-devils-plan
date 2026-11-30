'use client'

import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'
import { formatOthers, getSolvedCount } from '@/lib/exile/telemetry'

interface OthersReadProps {
  /** Used when `count` is not supplied; fetches the zone total once. */
  zoneId?: string
  /** Controlled count. Pass `null` to hide while data is unavailable. */
  count?: number | null
  subject?: 'chamber' | 'block'
  className?: string
}

/**
 * Quiet social proof. Renders nothing when the count is unavailable.
 * A controlled `count` avoids a second query when the parent already has it.
 */
export function OthersRead({
  zoneId,
  count,
  subject = 'chamber',
  className,
}: OthersReadProps) {
  const controlled = count !== undefined
  const [fetched, setFetched] = useState<number | null>(null)

  useEffect(() => {
    if (controlled || !zoneId) return
    let active = true
    getSolvedCount(zoneId).then((value) => {
      if (active) setFetched(value)
    })
    return () => {
      active = false
    }
  }, [controlled, zoneId])

  const value = controlled ? (count ?? null) : fetched
  if (value === null) return null

  const copy =
    value === 0
      ? `Be the first to solve this ${subject}.`
      : `${formatOthers(value)} ${
          value === 1 ? 'has' : 'have'
        } solved this ${subject}.`

  return (
    <p
      className={cn(
        'font-mono text-[10px] leading-relaxed text-stone-400/80',
        className
      )}
    >
      {copy}
    </p>
  )
}
