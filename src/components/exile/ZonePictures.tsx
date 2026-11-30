'use client'

import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react'

import { cn } from '@/lib/utils'
import type { ExileProgress } from '@/lib/exile/progress'
import { trackExileEvent } from '@/lib/exile/telemetry'
import {
  PLATE_ZONES,
  STATE_LABEL,
  deriveZoneState,
} from '@/lib/exile/zones'

interface ZonePicturesProps {
  open: boolean
  initialZoneId: string
  progress: ExileProgress
  onClose: () => void
  onSwipe?: () => void
}

/**
 * Swipeable comparison viewer for the Exile plates.
 *
 * Every chamber's rubbing is shown at full size, and the player can move
 * left/right through the other plates to find signs that repeat. Sealed
 * chambers are included on purpose: the wall is meant to decipher itself.
 */
export function ZonePictures({
  open,
  initialZoneId,
  progress,
  onClose,
  onSwipe,
}: ZonePicturesProps) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!open) return
    const found = PLATE_ZONES.findIndex((zone) => zone.id === initialZoneId)
    setIndex(found === -1 ? 0 : found)
  }, [open, initialZoneId])

  const go = useCallback(
    (delta: number) => {
      setIndex((previous) => {
        const count = PLATE_ZONES.length
        return (previous + delta + count) % count
      })
      trackExileEvent('plate_swipe', { zone: initialZoneId })
      onSwipe?.()
    },
    [initialZoneId, onSwipe]
  )

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') go(1)
      if (event.key === 'ArrowLeft') go(-1)
    }

    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose, go])

  const zone = PLATE_ZONES[index] ?? PLATE_ZONES[0]
  const label = `Zone ${zone.number}`
  const state = deriveZoneState(zone, progress)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex flex-col bg-[#050505]/97 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Compare chamber plates"
        >
          {/* Header */}
          <header className="flex h-16 shrink-0 items-center gap-3 border-b border-white/[0.08] px-4 sm:px-6">
            <Images className="h-4 w-4 shrink-0 text-amber-400/80" />
            <div className="min-w-0">
              <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-amber-400/80">
                The Exile · chamber plates
              </p>
              <h2 className="font-serif text-base leading-tight text-stone-100 sm:text-xl">
                {label} <span className="text-stone-500">·</span> {zone.name}
              </h2>
            </div>
            <span className="hidden rounded-full border border-white/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-stone-500 sm:inline-flex">
              {STATE_LABEL[state]}
            </span>
            <span className="ml-auto shrink-0 font-mono text-[10px] tabular-nums text-stone-500">
              {String(index + 1).padStart(2, '0')} / {String(PLATE_ZONES.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-full border border-white/10 p-2 text-stone-500 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
              aria-label="Close chamber plates"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          {/* Stage */}
          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-2 sm:px-16">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous chamber plate"
              className="absolute left-3 z-10 hidden rounded-full border border-white/15 bg-black/60 p-2.5 text-stone-400 transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60 sm:block"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <AnimatePresence mode="wait">
              <motion.div
                key={zone.id}
                className="flex h-full w-full items-center justify-center"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.22 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.16}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -70) go(1)
                  else if (info.offset.x > 70) go(-1)
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={zone.panelImage}
                  alt={`The ${zone.name} panel`}
                  draggable={false}
                  className="max-h-full max-w-full select-none rounded-sm object-contain shadow-[0_30px_90px_-25px_rgba(0,0,0,0.95)]"
                />
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next chamber plate"
              className="absolute right-3 z-10 hidden rounded-full border border-white/15 bg-black/60 p-2.5 text-stone-400 transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60 sm:block"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Filmstrip */}
          <footer className="shrink-0 border-t border-white/[0.08] px-4 py-3 sm:px-6">
            <div className="mx-auto flex max-w-4xl items-center gap-2">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous chamber plate"
                className="shrink-0 rounded-full border border-white/15 p-2 text-stone-400 transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60 sm:hidden"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="flex flex-1 items-center gap-1.5 overflow-x-auto pb-1">
                {PLATE_ZONES.map((plate, plateIndex) => (
                  <button
                    key={plate.id}
                    type="button"
                    onClick={() => setIndex(plateIndex)}
                    aria-label={`View zone ${plate.number}: ${plate.name}`}
                    className={cn(
                      'relative h-11 w-11 shrink-0 overflow-hidden rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70',
                      plateIndex === index
                        ? 'border-amber-400 shadow-[0_0_12px_rgba(245,181,68,0.28)]'
                        : 'border-white/10 opacity-70 hover:opacity-100'
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={plate.panelImage}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-0 right-0 bg-black/80 px-1 font-mono text-[8px] leading-tight text-stone-200">
                      {plate.number}
                    </span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next chamber plate"
                className="shrink-0 rounded-full border border-white/15 p-2 text-stone-400 transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60 sm:hidden"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-center font-mono text-[9px] uppercase tracking-[0.2em] text-stone-600">
              Swipe or use arrow keys to compare chambers — signs repeat across plates
            </p>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
