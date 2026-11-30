'use client'

import { useEffect, useState } from 'react'

import { getReadCounts, type ReadCounts } from '@/lib/exile/telemetry'

/** One shared read of the aggregate counts for a zone. */
export function useReadCounts(zoneId: string): ReadCounts | null {
  const [counts, setCounts] = useState<ReadCounts | null>(null)

  useEffect(() => {
    let active = true
    getReadCounts(zoneId).then((value) => {
      if (active) setCounts(value)
    })
    return () => {
      active = false
    }
  }, [zoneId])

  return counts
}
