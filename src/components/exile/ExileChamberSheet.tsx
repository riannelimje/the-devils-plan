'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Hammer, Images, Lock, X } from 'lucide-react'

import { cn } from '@/lib/utils'
import { OthersRead } from '@/components/exile/OthersRead'
import type { ExileProgress } from '@/lib/exile/progress'
import {
  STATE_LABEL,
  deriveZoneState,
  isZoneRead,
  nextZoneAfter,
  zoneInscriptionsDone,
  type DerivedZoneState,
  type ZoneDef,
} from '@/lib/exile/zones'

interface ExileChamberSheetProps {
  zone: ZoneDef | null
  progress: ExileProgress
  onClose: () => void
  onSelect: (zone: ZoneDef) => void
  onCompare: (zoneId: string) => void
}

const STATUS_STYLES: Record<DerivedZoneState, string> = {
  open: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  'in-progress': 'border-amber-400/35 bg-amber-400/[0.07] text-amber-200',
  read: 'border-stone-300/30 bg-stone-200/10 text-stone-100',
  cutting: 'border-amber-500/25 bg-amber-500/[0.05] text-amber-500/80',
  sealed: 'border-white/10 bg-white/[0.03] text-stone-500',
}

export function ExileChamberSheet({
  zone,
  progress,
  onClose,
  onSelect,
  onCompare,
}: ExileChamberSheetProps) {
  useEffect(() => {
    if (!zone) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [zone, onClose])

  return (
    <AnimatePresence>
      {zone && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-stretch sm:justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="chamber-sheet-title"
        >
          <motion.aside
            className="flex max-h-[88vh] w-full flex-col overflow-y-auto rounded-t-3xl border-t border-white/10 bg-[#0a0a0b] shadow-2xl sm:max-h-none sm:h-full sm:max-w-md sm:rounded-none sm:border-l sm:border-t-0"
            initial={{ y: 40, opacity: 0 }}
            animate={{
              y: 0,
              opacity: 1,
              transition: { type: 'spring', stiffness: 360, damping: 34 },
            }}
            exit={{ y: 30, opacity: 0, transition: { duration: 0.18 } }}
            onClick={(event) => event.stopPropagation()}
          >
            <ChamberSheetBody
              zone={zone}
              progress={progress}
              onClose={onClose}
              onSelect={onSelect}
              onCompare={onCompare}
            />
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function ChamberSheetBody({
  zone,
  progress,
  onClose,
  onSelect,
  onCompare,
}: {
  zone: ZoneDef
  progress: ExileProgress
  onClose: () => void
  onSelect: (zone: ZoneDef) => void
  onCompare: (zoneId: string) => void
}) {
  const state = deriveZoneState(zone, progress)
  const done = zoneInscriptionsDone(zone, progress)
  const total = zone.inscriptions.length
  const read = isZoneRead(zone, progress)
  const next = nextZoneAfter(zone.id)
  const isCenter = zone.id === 'c'
  const live = zone.status === 'live'

  return (
    <>
      <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] p-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-400/80">
            Chamber {zone.number}
            <span className="mx-2 text-stone-700">·</span>
            {zone.roman}
          </p>
          <h2
            id="chamber-sheet-title"
            className="mt-2 font-serif text-3xl text-stone-100"
          >
            {zone.name}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-white/10 p-2 text-stone-500 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
          aria-label="Close chamber details"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-6 p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider',
              STATUS_STYLES[state]
            )}
          >
            {state === 'read' && <Check className="h-3 w-3" />}
            {(state === 'sealed' || state === 'cutting') && (
              <Lock className="h-3 w-3" />
            )}
            {STATE_LABEL[state]}
          </span>
          {!isCenter && (
            <span className="font-mono text-[10px] uppercase tracking-wider text-stone-600">
              {done}/{total} inscriptions
            </span>
          )}
        </div>

        {(live || read) && <OthersRead zoneId={zone.id} />}

        <p className="text-sm leading-relaxed text-stone-400">{zone.detail}</p>

        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stone-600">
            Inscriptions
          </p>
          {zone.inscriptions.map((inscription) => {
            const complete = progress.zones[zone.id]?.completedInscriptions.includes(
              inscription.id
            )
            return (
              <div
                key={inscription.id}
                className={cn(
                  'flex items-center gap-3 rounded-xl border px-3 py-2.5',
                  complete
                    ? 'border-stone-300/20 bg-stone-200/[0.04]'
                    : 'border-white/[0.06] bg-white/[0.015]'
                )}
              >
                <span
                  className={cn(
                    'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border',
                    complete
                      ? 'border-stone-300/40 bg-stone-200/10 text-stone-200'
                      : 'border-white/10 text-stone-600'
                  )}
                >
                  {complete ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Lock className="h-3 w-3" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm text-stone-300">
                    {inscription.name}
                  </p>
                  <p className="font-mono text-[9px] uppercase tracking-wider text-stone-600">
                    {complete
                      ? 'Solved'
                      : inscription.available
                        ? 'Open'
                        : 'In transcription'}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {live && (
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-amber-400/80">
              {read ? 'Chamber solved' : 'The chamber is open'}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-stone-300">
              {read
                ? 'Every inscription has been solved. The stone remembers your hand.'
                : zone.id === '3'
                  ? 'Both inscriptions are open. Solve the counting key, then the left block.'
                  : zone.inscriptions.length === 1
                    ? 'This inscription is open. Enter the chamber to decipher it.'
                    : 'All inscriptions are open. Enter the chamber to decipher them.'}
            </p>
          </div>
        )}

        {!live && !isCenter && (
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.015] p-4">
            <div className="flex items-center gap-2 text-stone-500">
              <Hammer className="h-4 w-4" />
              <p className="font-mono text-[10px] uppercase tracking-[0.25em]">
                The stone is still being cut
              </p>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-stone-500">
              This chamber is in transcription. New zones open as the scribes
              finish their work — return to the Exile to see what the stone
              reveals.
            </p>
          </div>
        )}

        {isCenter && (
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.015] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stone-500">
              The door
            </p>
            <p className="mt-2 text-sm leading-relaxed text-stone-500">
              The Center opens when every chamber has been solved. Until then
              the compass only turns.
            </p>
          </div>
        )}

        {next && (
          <button
            type="button"
            onClick={() => onSelect(next)}
            className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.015] px-4 py-3 text-left transition-colors hover:border-amber-500/30 hover:bg-amber-500/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
          >
            <span>
              <span className="block font-mono text-[9px] uppercase tracking-[0.25em] text-stone-600">
                Next release
              </span>
              <span className="mt-1 block text-sm text-stone-300">
                {next.id === 'c' ? next.name : `Zone ${next.number} · ${next.name}`}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-stone-600" />
          </button>
        )}
      </div>

      <div className="border-t border-white/[0.07] p-6">
        {zone.panelImage && (
          <button
            type="button"
            onClick={() => onCompare(zone.id)}
            className="mb-2.5 flex w-full items-center justify-center gap-2 rounded-full border border-white/10 px-5 py-2.5 text-xs text-stone-400 transition-colors hover:border-amber-400/45 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
          >
            <Images className="h-3.5 w-3.5" />
            Compare plates
          </button>
        )}
        {zone.href ? (
          <Link
            href={zone.href}
            data-tutorial={zone.id === '3' ? 'sheet-enter' : undefined}
            className="group flex w-full items-center justify-center gap-2 rounded-full bg-amber-400 px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]"
          >
            {read ? 'Revisit the chamber' : 'Enter the chamber'}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-full border border-white/10 px-5 py-3 text-sm text-stone-400 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
          >
            Return to the map
          </button>
        )}
      </div>
    </>
  )
}
