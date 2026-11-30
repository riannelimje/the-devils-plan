'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Check, Hammer } from 'lucide-react'

import { cn } from '@/lib/utils'
import type { ExileProgress } from '@/lib/exile/progress'
import {
  DISPLAY_ZONES,
  FLOOR,
  deriveZoneState,
  type DerivedZoneState,
  type ZoneDef,
} from '@/lib/exile/zones'

interface ExileMapProps {
  progress: ExileProgress
  selectedId: string | null
  onSelect: (zone: ZoneDef) => void
}

const SEAL_STYLES: Record<DerivedZoneState, string> = {
  open: 'border-amber-400/80 bg-amber-400/15 text-amber-100 shadow-[0_0_20px_rgba(245,181,68,0.35)]',
  'in-progress':
    'border-amber-400/55 bg-black/75 text-amber-200 shadow-[0_0_14px_rgba(245,181,68,0.18)]',
  read: 'border-stone-300/60 bg-stone-200/10 text-stone-100',
  cutting: 'border-amber-500/30 border-dashed bg-black/75 text-amber-500/70',
  sealed: 'border-stone-600/40 border-dashed bg-black/75 text-stone-500',
}

const BORDER_STYLES: Record<DerivedZoneState, string> = {
  open: 'border-amber-400/60',
  'in-progress': 'border-amber-400/40',
  read: 'border-stone-300/40',
  cutting: 'border-amber-500/20',
  sealed: 'border-transparent',
}

function SealBadge({ state }: { state: DerivedZoneState }) {
  if (state === 'read')
    return (
      <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-black bg-stone-200 text-black">
        <Check className="h-2.5 w-2.5" />
      </span>
    )
  if (state === 'cutting')
    return (
      <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-black bg-[#0a0a0b] text-amber-500/80">
        <Hammer className="h-2.5 w-2.5" />
      </span>
    )
  return null
}

export function ExileMap({ progress, selectedId, onSelect }: ExileMapProps) {
  const [hovered, setHovered] = useState<ZoneDef | null>(null)
  const caption = hovered ?? DISPLAY_ZONES.find((zone) => zone.id === selectedId)

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl border border-amber-900/25 bg-black shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]">
        <div className="relative aspect-[922/918] w-full">
          <Image
            src="/images/exile/exile-full-hieroplyphs.webp"
            alt="The Exile floor: thirteen inscribed chambers around a central compass"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 62vw"
            className="object-contain"
          />

          {/* Room light + vignette */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(60% 55% at 50% 46%, transparent 40%, rgba(0,0,0,0.35) 100%)',
            }}
          />
          <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-amber-200/[0.04]" />

          {/* Hotspots */}
          {DISPLAY_ZONES.map((zone) => {
            const state = deriveZoneState(zone, progress)
            const [x1, y1, x2, y2] = zone.box
            const isHovered = hovered?.id === zone.id
            const isSelected = selectedId === zone.id
            const isCenter = zone.id === 'c'

            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => onSelect(zone)}
                onMouseEnter={() => setHovered(zone)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(zone)}
                onBlur={() => setHovered(null)}
                aria-label={`Zone ${zone.number}, ${zone.name} — ${state}`}
                data-tutorial={zone.id === '3' ? 'map-seal' : undefined}
                className={cn(
                  'group absolute rounded-[2px] border transition-colors duration-200',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black',
                  BORDER_STYLES[state],
                  isHovered || isSelected
                    ? 'border-amber-300/80 bg-amber-300/[0.05]'
                    : 'bg-transparent'
                )}
                style={{
                  left: `${(x1 / FLOOR.width) * 100}%`,
                  top: `${(y1 / FLOOR.height) * 100}%`,
                  width: `${((x2 - x1) / FLOOR.width) * 100}%`,
                  height: `${((y2 - y1) / FLOOR.height) * 100}%`,
                }}
              >
                {/* Seal on the panel frame */}
                <span
                  className={cn(
                    'pointer-events-none absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border font-mono text-[9px] font-semibold tracking-wide backdrop-blur-sm transition-transform sm:h-8 sm:w-8 sm:text-[10px]',
                    isCenter && 'h-8 w-8 sm:h-9 sm:w-9',
                    SEAL_STYLES[state],
                    (isHovered || isSelected) && 'scale-110'
                  )}
                >
                  {isCenter ? (
                    <span className="relative flex h-full w-full items-center justify-center">
                      <span className="absolute left-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-red-500" />
                      <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-violet-500" />
                      <span className="absolute bottom-1.5 left-1.5 h-1.5 w-1.5 rounded-full bg-white" />
                      <span className="absolute bottom-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-blue-500" />
                      <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-black bg-[#0a0a0b] font-mono text-[8px] text-amber-200">
                        {zone.number}
                      </span>
                    </span>
                  ) : (
                    <>
                      {zone.number}
                      <SealBadge state={state} />
                    </>
                  )}
                </span>

                {/* Progress hairline for the live chamber */}
                {state === 'in-progress' && (
                  <span className="pointer-events-none absolute inset-x-2 bottom-2 h-0.5 overflow-hidden rounded-full bg-white/10">
                    <span className="block h-full w-1/2 rounded-full bg-amber-400/80" />
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Caption */}
      <div className="mt-3 flex min-h-5 flex-col gap-2 px-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <p className="min-w-0 truncate font-mono text-[10px] uppercase tracking-[0.2em] text-stone-500">
          {caption ? (
            <>
              <span className="text-amber-400/80">Zone {caption.number}</span>
              <span className="mx-2 text-stone-700">/</span>
              {caption.name}
            </>
          ) : (
            'Select a chamber to see its ledger'
          )}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[9px] uppercase tracking-wider text-stone-500">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" /> open
          </span>
          <span className="flex items-center gap-1.5">
            <span className="relative h-2 w-2 rounded-full border border-amber-400/60">
              <span className="absolute bottom-0 left-[1px] h-px w-1 bg-amber-400" />
            </span>
            in progress
          </span>
          <span className="flex items-center gap-1.5">
            <span className="flex h-3 w-3 items-center justify-center rounded-full bg-stone-300 text-black">
              <Check className="h-2 w-2" />
            </span>
            read
          </span>
          <span className="flex items-center gap-1.5">
            <span className="flex h-3 w-3 items-center justify-center rounded-full border border-dashed border-amber-500/80 text-amber-500/80">
              <Hammer className="h-2 w-2" />
            </span>
            being cut
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full border border-dashed border-stone-500" /> sealed
          </span>
        </div>
      </div>
    </div>
  )
}
