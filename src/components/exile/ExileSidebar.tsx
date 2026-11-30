'use client'

import { Check, Circle, Lock, ScrollText } from 'lucide-react'

import { cn } from '@/lib/utils'
import type { ExileProgress } from '@/lib/exile/progress'
import {
  DISPLAY_ZONES,
  STATE_LABEL,
  TRANSMISSIONS,
  ZONES,
  deriveZoneState,
  isZoneRead,
  readChamberCount,
  type ZoneDef,
} from '@/lib/exile/zones'

export function CenterCard({
  progress,
  onSelect,
}: {
  progress: ExileProgress
  onSelect: (zone: ZoneDef) => void
}) {
  const center = ZONES.find((zone) => zone.id === 'c')
  const read = readChamberCount(progress)
  const total = ZONES.length
  const ratio = read / total
  const radius = 34
  const circumference = 2 * Math.PI * radius

  if (!center) return null

  return (
    <button
      type="button"
      onClick={() => onSelect(center)}
      className="group relative w-full overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-zinc-950 via-black to-red-950/20 p-5 text-left transition-colors hover:border-amber-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(60% 80% at 20% 10%, rgba(245,181,68,0.08), transparent 70%)',
        }}
      />
      <div className="relative flex items-center gap-5">
        <div className="relative h-20 w-20 shrink-0">
          <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
            <circle
              cx="40"
              cy="40"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="2"
            />
            <circle
              cx="40"
              cy="40"
              r={radius}
              fill="none"
              stroke="url(#center-ring)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - ratio)}
              className="transition-all duration-700"
            />
            <defs>
              <linearGradient id="center-ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f5b544" />
                <stop offset="100%" stopColor="#dc2626" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-lg font-semibold tabular-nums text-stone-100">
              {read}
            </span>
            <span className="font-mono text-[8px] uppercase tracking-widest text-stone-600">
              / {total}
            </span>
          </div>
        </div>
        <div className="min-w-0">
          <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-amber-400/80">
            The Center
          </p>
          <p className="mt-1 font-serif text-xl text-stone-100">
            {read === total ? 'The door is open' : 'The door is sealed'}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-stone-500">
            {read === total
              ? 'Every chamber is solved. Two ways out remain.'
              : 'Solved chambers fill the compass. The ledger lives here.'}
          </p>
        </div>
      </div>
    </button>
  )
}

export function ChamberLedger({
  progress,
  selectedId,
  onSelect,
}: {
  progress: ExileProgress
  selectedId: string | null
  onSelect: (zone: ZoneDef) => void
}) {
  return (
    <section className="rounded-2xl border border-white/[0.07] bg-zinc-950/60 p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ScrollText className="h-4 w-4 text-amber-400/80" />
          <h2 className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-400/80">
            Chamber ledger
          </h2>
        </div>
        <span className="font-mono text-[10px] tabular-nums text-stone-600">
          {readChamberCount(progress)} / {ZONES.length}
        </span>
      </div>

      <div className="mt-4 space-y-0.5">
        {DISPLAY_ZONES.map((zone) => {
          const state = deriveZoneState(zone, progress)
          const read = isZoneRead(zone, progress)
          const active = selectedId === zone.id
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onSelect(zone)}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition-colors',
                active ? 'bg-amber-500/[0.08]' : 'hover:bg-white/[0.04]',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60'
              )}
            >
              <span
                className={cn(
                  'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[9px]',
                  read
                    ? 'border-stone-300/40 bg-stone-200/10 text-stone-200'
                    : state === 'open' || state === 'in-progress'
                      ? 'border-amber-400/40 bg-amber-400/10 text-amber-200'
                      : 'border-white/10 text-stone-600'
                )}
              >
                {read ? (
                  <Check className="h-3 w-3" />
                ) : state === 'sealed' || state === 'cutting' ? (
                  <Lock className="h-2.5 w-2.5" />
                ) : (
                  <Circle className="h-2 w-2" />
                )}
              </span>
              <span
                className={cn(
                  'min-w-0 flex-1 truncate text-sm',
                  read ? 'text-stone-300' : 'text-stone-400'
                )}
              >
                Zone {zone.number} · {zone.name}
              </span>
              <span className="shrink-0 font-mono text-[8px] uppercase tracking-wider text-stone-600">
                {STATE_LABEL[state]}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export function TransmissionLog() {
  return (
    <section className="rounded-2xl border border-white/[0.07] bg-zinc-950/60 p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-400/80">
          Transmission log
        </h2>
        <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-stone-600">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500/80" />
          live
        </span>
      </div>
      <ol className="mt-4 space-y-2.5">
        {TRANSMISSIONS.map((entry) => (
          <li key={entry.code} className="flex gap-3">
            <span className="font-mono text-[10px] tabular-nums text-stone-600">
              {entry.code}
            </span>
            <span className="text-xs leading-relaxed text-stone-400">
              {entry.text}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 border-t border-white/[0.06] pt-3 text-[11px] leading-relaxed text-stone-600">
        New chambers are cut one at a time. Return to the Exile to see what the
        stone reveals.
      </p>
    </section>
  )
}
