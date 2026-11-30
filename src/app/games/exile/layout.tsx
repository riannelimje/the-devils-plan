'use client'

import type { ReactNode } from 'react'

import { ExileTutorialProvider } from '@/components/exile/ExileTutorialProvider'

/** Shared across the hub and the chamber so the tour survives navigation. */
export default function ExileLayout({ children }: { children: ReactNode }) {
  return <ExileTutorialProvider>{children}</ExileTutorialProvider>
}
