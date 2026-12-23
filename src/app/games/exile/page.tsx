'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  HelpCircle,
  Images,
  RotateCcw,
  Sparkles,
} from 'lucide-react'

import { ExileChamberSheet } from '@/components/exile/ExileChamberSheet'
import { ExileGuideSheet } from '@/components/exile/ExileGuideSheet'
import { ExileMap } from '@/components/exile/ExileMap'
import { ExilePrologue } from '@/components/exile/ExilePrologue'
import { ZonePictures } from '@/components/exile/ZonePictures'
import {
  CenterCard,
  ChamberLedger,
  TransmissionLog,
} from '@/components/exile/ExileSidebar'
import { useExileProgress } from '@/lib/exile/progress'
import { trackExileEvent } from '@/lib/exile/telemetry'
import { useExileTutorial } from '@/components/exile/ExileTutorialProvider'
import {
  ZONES,
  isZoneRead,
  readChamberCount,
  type ZoneDef,
} from '@/lib/exile/zones'

export default function ExileHubPage() {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const { progress, mounted, markPrologueSeen, resetAll } = useExileProgress()
  const tutorial = useExileTutorial()
  const [prologueOpen, setPrologueOpen] = useState(false)
  const [replay, setReplay] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const [selected, setSelected] = useState<ZoneDef | null>(null)
  const [compareOpen, setCompareOpen] = useState(false)
  const [compareZoneId, setCompareZoneId] = useState('3')

  const read = readChamberCount(progress)
  const zone3 = ZONES.find((zone) => zone.id === '3')
  const zone3Read = zone3 ? isZoneRead(zone3, progress) : false
  const zone8 = ZONES.find((zone) => zone.id === '8')
  const zone8Read = zone8 ? isZoneRead(zone8, progress) : false
  const zone9 = ZONES.find((zone) => zone.id === '9')
  const zone9Read = zone9 ? isZoneRead(zone9, progress) : false
  const zone13 = ZONES.find((zone) => zone.id === '13')
  const zone13Read = zone13 ? isZoneRead(zone13, progress) : false
  const zone14 = ZONES.find((zone) => zone.id === '14')
  const zone14Read = zone14 ? isZoneRead(zone14, progress) : false
  const primaryZone = !zone3Read
    ? '3'
    : !zone8Read
      ? '8'
      : !zone9Read
        ? '9'
        : !zone13Read
          ? '13'
          : !zone14Read
            ? '14'
            : '3'

  useEffect(() => {
    if (!mounted) return
    if (progress.prologueSeen) return
    setReplay(false)
    setPrologueOpen(true)
    trackExileEvent('prologue_start')
  }, [mounted, progress.prologueSeen])

  /* After the prologue, the first-run tour takes the player by the hand. */
  useEffect(() => {
    if (!mounted || prologueOpen) return
    if (Object.keys(progress.zones).length > 0) return
    tutorial.start(true)
  }, [mounted, prologueOpen, progress.zones, tutorial])

  function closePrologue(via: 'enter' | 'skip') {
    trackExileEvent(via === 'enter' ? 'prologue_enter' : 'prologue_skip')
    markPrologueSeen()
    setPrologueOpen(false)
    setReplay(false)
  }

  function leaveExile() {
    trackExileEvent('prologue_skip')
    markPrologueSeen()
    setPrologueOpen(false)
    setReplay(false)
    router.push('/?season=3')
  }

  function replayPrologue() {
    trackExileEvent('prologue_start')
    setReplay(true)
    setPrologueOpen(true)
  }

  function openCompare(zoneId: string) {
    trackExileEvent('plates_opened', { zone: zoneId })
    setCompareZoneId(zoneId)
    setCompareOpen(true)
  }

  function selectZone(zone: ZoneDef) {
    trackExileEvent('zone_opened', { zone: zone.id })
    setSelected(zone)
  }

  function resetEverything() {
    if (
      !window.confirm(
        'Reset every Exile solution? This clears all chambers and cannot be undone.'
      )
    ) {
      return
    }
    resetAll()
    setSelected(null)
  }

  return (
    <MotionConfig reducedMotion={reduceMotion ? 'always' : 'user'}>
      <div className="relative min-h-screen bg-[#050505] text-stone-200">
        {/* Room light */}
        <div
          className="pointer-events-none fixed inset-x-0 top-0 h-[520px]"
          style={{
            background:
              'radial-gradient(60% 100% at 50% 0%, rgba(245,181,68,0.08), transparent 70%), radial-gradient(40% 60% at 50% 0%, rgba(153,27,27,0.12), transparent 70%)',
          }}
        />

        <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#050505]/80 backdrop-blur-xl">
          <div className="relative mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
            <Link
              href="/?season=3"
              className="inline-flex items-center gap-2 text-xs text-stone-500 transition-colors hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Season 3
            </Link>

            <span className="pointer-events-none absolute left-1/2 hidden -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.4em] text-stone-500 sm:block">
              The Exile
            </span>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                aria-label="Open the Exile field guide"
                data-tutorial="guide"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-stone-400 transition-colors hover:border-amber-500/40 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
              >
                <HelpCircle className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={replayPrologue}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-[11px] text-stone-400 transition-colors hover:border-amber-500/40 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
              >
                <Sparkles className="h-3 w-3" />
                Prologue
              </button>
              <button
                type="button"
                onClick={resetEverything}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-[11px] text-stone-400 transition-colors hover:border-red-500/40 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/50"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>
          </div>
        </header>

        <main className="relative mx-auto w-full max-w-7xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.38em] text-amber-400/80">
                Season III · The Exile
              </p>
              <h1 className="mt-3 font-serif text-4xl leading-[1.05] text-stone-100 sm:text-6xl">
                Decrypt the Hieroglyphs
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone-400 sm:text-base">
                You have been banished to the Exile. Fourteen chambers surround a
                single door. The floor is a language — read the stone, and the
                door will open.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-3 rounded-full border border-white/[0.08] bg-white/[0.02] px-4 py-2">
                <Compass className="h-4 w-4 text-amber-400/80" />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-stone-500">
                  Chambers solved
                </span>
                <span className="font-mono text-sm font-semibold tabular-nums text-stone-100">
                  {read}
                  <span className="text-stone-600">/{ZONES.length}</span>
                </span>
              </div>

              <Link
                href={`/games/exile/zone/${primaryZone}`}
                className="group inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]"
              >
                {primaryZone === '14'
                  ? zone14Read
                    ? 'Revisit Zone XIV'
                    : 'Enter Zone XIV'
                  : primaryZone === '13'
                    ? zone13Read
                      ? 'Revisit Zone XIII'
                      : 'Enter Zone XIII'
                  : primaryZone === '9'
                    ? zone9Read
                      ? 'Revisit Zone IX'
                      : 'Enter Zone IX'
                    : primaryZone === '8'
                      ? zone8Read
                        ? 'Revisit Zone VIII'
                        : 'Enter Zone VIII'
                      : zone3Read
                        ? 'Revisit Zone III'
                        : 'Enter Zone III'}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>

              {(['3', '8', '9', '13', '14'] as const)
                .filter((id) => id !== primaryZone)
                .map((id) => {
                  const label =
                    id === '3'
                      ? 'Zone III'
                      : id === '8'
                        ? 'Zone VIII'
                        : id === '9'
                          ? 'Zone IX'
                          : id === '13'
                            ? 'Zone XIII'
                            : 'Zone XIV'
                  return (
                    <Link
                      key={id}
                      href={`/games/exile/zone/${id}`}
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm text-stone-300 transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
                    >
                      {label}
                    </Link>
                  )
                })}

              <button
                type="button"
                onClick={() => openCompare('3')}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm text-stone-300 transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
              >
                <Images className="h-4 w-4" />
                Compare plates
              </button>
            </div>
          </div>

          <div className="mt-10 grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_380px]">
            <div className="min-w-0">
              <ExileMap
                progress={progress}
                selectedId={selected?.id ?? null}
                onSelect={selectZone}
              />
            </div>

            <aside className="min-w-0 space-y-4">
              <CenterCard progress={progress} onSelect={selectZone} />
              <TransmissionLog />
              <ChamberLedger
                progress={progress}
                selectedId={selected?.id ?? null}
                onSelect={selectZone}
              />
            </aside>
          </div>

          <footer className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/[0.06] pt-6 sm:flex-row sm:items-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stone-600">
              The Devil&apos;s Plan · Season III
            </p>
            <p className="max-w-md text-[11px] leading-relaxed text-stone-600">
              Zones III, VIII, IX, XIII, and XIV are open. The other chambers
              are still being cut — check back as the scribes finish their work.
              Anonymous progress counts.
            </p>
          </footer>
        </main>

        <AnimatePresence>
          {prologueOpen && (
            <ExilePrologue
              replay={replay}
              onEnter={() => closePrologue('enter')}
              onLeave={leaveExile}
              onDoorChoice={markPrologueSeen}
              onSkip={() => closePrologue('skip')}
            />
          )}
        </AnimatePresence>

        <ExileChamberSheet
          zone={selected}
          progress={progress}
          onClose={() => setSelected(null)}
          onSelect={selectZone}
          onCompare={openCompare}
        />

        <ZonePictures
          open={compareOpen}
          initialZoneId={compareZoneId}
          progress={progress}
          onClose={() => setCompareOpen(false)}
        />

        <ExileGuideSheet
          open={guideOpen}
          onClose={() => setGuideOpen(false)}
          onReplay={tutorial.replay}
        />
      </div>
    </MotionConfig>
  )
}
