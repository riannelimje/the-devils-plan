'use client'

import Image from 'next/image'
import { useExileProgress } from '@/lib/exile/progress'
import { ZONE_BY_ID, zoneInscriptionsDone } from '@/lib/exile/zones'

/**
 * Season 3 card art for Decrypt the Hieroglyphs.
 *
 * The photo is full-bleed rather than letterboxed: the existing GameCard uses
 * object-contain, which would shrink a 738 × 414 photograph into a strip.
 */
export function ExileCardVisual() {
  const { progress } = useExileProgress()
  const zone3 = ZONE_BY_ID.get('3')
  const done = zone3 ? zoneInscriptionsDone(zone3, progress) : 0
  const countingRead = Boolean(
    progress.zones['3']?.completedInscriptions.includes('counting-key')
  )

  return (
    <div className="group relative h-full w-full overflow-hidden border-b border-amber-900/30 bg-black">
      <Image
        src="/images/exile/exile-game.jpeg"
        alt="Three contestants reading the hieroglyph floor of the Exile"
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
      />

      {/* Grade */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-transparent to-black/20" />

      {/* Frame marks */}
      <div className="pointer-events-none absolute inset-3 rounded-sm border border-amber-200/10" />

      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-4">
        <span className="rounded-full border border-amber-400/40 bg-black/55 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.28em] text-amber-300 backdrop-blur-sm">
          The Exile
        </span>
        <span className="rounded-full border border-white/15 bg-black/50 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-stone-300 backdrop-blur-sm">
          Zones III · VIII · IX · XIII · XIV
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-4">
        <p className="font-serif text-xl leading-tight text-stone-50 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
          The floor is a language.
        </p>
        <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.22em] text-amber-300/80">
          {done >= 2
            ? 'Zone III solved · 2/2 inscriptions'
            : countingRead
              ? 'Counting key solved · 1/2 inscriptions'
              : done > 0
                ? `${done}/2 inscriptions solved`
                : 'Counting key awaits'}
        </p>
      </div>
    </div>
  )
}
