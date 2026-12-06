'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  HelpCircle,
  Images,
  Lightbulb,
  PenLine,
  RotateCcw,
  Sparkles,
} from 'lucide-react'

import { ExileGuideSheet } from '@/components/exile/ExileGuideSheet'
import { ExilePictograph } from '@/components/exile/ExilePictograph'
import { OthersRead } from '@/components/exile/OthersRead'
import { ZonePictures } from '@/components/exile/ZonePictures'
import { cn } from '@/lib/utils'
import { useExileProgress } from '@/lib/exile/progress'
import { trackExileEvent } from '@/lib/exile/telemetry'
import { useReadCounts } from '@/lib/exile/useReadCounts'
import {
  DUEL_SENTENCE,
  GUIDED_BANK,
  MODES,
  ZONE9_GLYPHS,
  extractZone9Carryover,
  isDuelResolved,
  isTokenCorrect,
  isTokenKnown,
  type PlayMode,
} from '@/lib/exile/zone9'

function ModeSwitch({
  mode,
  onChange,
}: {
  mode: PlayMode
  onChange: (mode: PlayMode) => void
}) {
  return (
    <div
      className="inline-flex rounded-full border border-white/10 bg-zinc-950/80 p-1"
      role="tablist"
      aria-label="Play mode"
    >
      {(Object.keys(MODES) as PlayMode[]).map((key) => {
        const active = mode === key
        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(key)}
            className={cn(
              'relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60',
              active ? 'text-black' : 'text-stone-400 hover:text-white'
            )}
          >
            {active && (
              <motion.span
                layoutId="zone9-mode-pill"
                className="absolute inset-0 rounded-full bg-amber-400"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {key === 'guided' ? (
                <BookOpen className="h-3 w-3" />
              ) : (
                <PenLine className="h-3 w-3" />
              )}
              {MODES[key].label}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function ProgressBar({ value, max }: { value: number; max: number }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
      <motion.div
        className="h-full rounded-full bg-gradient-to-r from-amber-600 via-amber-400 to-emerald-400"
        initial={false}
        animate={{ width: `${(value / max) * 100}%` }}
        transition={{ type: 'spring', stiffness: 220, damping: 30 }}
      />
    </div>
  )
}

function RubbingSidebar({
  onOpenPlates,
  zoneCount,
}: {
  onOpenPlates: () => void
  zoneCount?: number
}) {
  return (
    <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-950/70">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-amber-400/80">
              Stone rubbing
            </p>
            <p className="mt-0.5 text-xs text-stone-400">
              Zone IX · The Duel
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenPlates}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1 text-[11px] text-stone-300 transition-colors hover:border-amber-400/45 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
          >
            <Images className="h-3 w-3" />
            Compare
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenPlates}
          className="group relative block w-full bg-[#f4f6fa] p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
          aria-label="Open full-size Zone IX plate"
        >
          <Image
            src="/images/exile/zones/zone9-duel.png"
            alt="Blue rubbing of Zone IX: a giant figure pierced by spears, surrounded by smaller spearmen, above seven glyphs"
            width={420}
            height={360}
            className="mx-auto max-h-[340px] w-auto object-contain transition-transform duration-300 group-hover:scale-[1.015]"
          />
          <span className="mt-3 flex items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
            <Eye className="h-3 w-3" />
            Inspect plate
          </span>
        </button>
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-zinc-950/60 p-4">
        <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-stone-500">
          Shared vocabulary
        </p>
        <p className="mt-2 text-xs leading-relaxed text-stone-400">
          Signs from <span className="text-stone-200">Zone III</span> (small,
          person, many) reappear here. Compare the box with a tiny dot (
          <span className="text-stone-200">small</span>) against the box with a
          large circle.
        </p>
        <OthersRead count={zoneCount} subject="chamber" className="mt-3" />
      </div>
    </aside>
  )
}

export default function ExileZone9Page() {
  const reduceMotion = useReducedMotion()
  const { progress, mounted, saveZone, resetZone } = useExileProgress()
  const readCounts = useReadCounts('9')

  const [mode, setMode] = useState<PlayMode>('freeform')
  const [assignments, setAssignments] = useState<Record<string, string>>({})
  const [selectedToken, setSelectedToken] = useState<string>('kill')
  const [showClues, setShowClues] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const [compareOpen, setCompareOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  const carryover = useMemo(
    () => extractZone9Carryover(progress.zones['3']?.assignments),
    [progress.zones]
  )

  useEffect(() => {
    if (!mounted || hydrated) return
    const saved = progress.zones['9']?.assignments ?? {}
    setAssignments({ ...carryover, ...saved })
    setHydrated(true)
  }, [mounted, hydrated, progress.zones, carryover])

  const resolved = useMemo(
    () => isDuelResolved(mode, assignments),
    [mode, assignments]
  )

  const solvedTokenCount = useMemo(
    () =>
      DUEL_SENTENCE.tokens.filter((token) =>
        isTokenCorrect(mode, token, assignments)
      ).length,
    [mode, assignments]
  )

  useEffect(() => {
    if (!hydrated) return
    saveZone('9', {
      assignments,
      completedInscriptions: resolved ? [DUEL_SENTENCE.id] : [],
    })
  }, [assignments, resolved, hydrated, saveZone])

  const tracked = useRef({ entered: false, solved: false })
  useEffect(() => {
    if (!hydrated) return
    if (!tracked.current.entered) {
      tracked.current.entered = true
      trackExileEvent('zone_opened', { zone: '9' })
      return
    }
    if (resolved && !tracked.current.solved) {
      tracked.current.solved = true
      trackExileEvent('sentence_read', {
        zone: '9',
        inscription: DUEL_SENTENCE.id,
      })
      trackExileEvent('inscription_read', {
        zone: '9',
        inscription: DUEL_SENTENCE.id,
      })
      trackExileEvent('zone_read', { zone: '9' })
    }
  }, [hydrated, resolved])

  function setReading(token: string, value: string) {
    if (isTokenCorrect(mode, token, assignments)) return
    setAssignments((previous) => {
      const next = { ...previous }
      if (!value.trim()) {
        delete next[token]
      } else {
        next[token] = value
      }
      return next
    })
  }

  function switchMode(next: PlayMode) {
    setMode(next)
    if (next === 'guided') {
      trackExileEvent('assisted_mode_used', { zone: '9' })
    }
  }

  function handleReset() {
    trackExileEvent('zone_reset', { zone: '9' })
    tracked.current.solved = false
    setAssignments({})
    resetZone('9')
  }

  const bankOptions = GUIDED_BANK[selectedToken]

  return (
    <MotionConfig reducedMotion={reduceMotion ? 'always' : 'user'}>
      <div className="relative min-h-screen bg-[#050505] text-stone-200">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
          style={{
            background:
              'radial-gradient(60% 100% at 50% 0%, rgba(153,27,27,0.12), transparent 70%)',
          }}
        />

        <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#050505]/85 backdrop-blur-xl">
          <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
            <Link
              href="/games/exile"
              className="inline-flex items-center gap-2 text-xs text-stone-500 transition-colors hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              The Exile
            </Link>
            <span className="pointer-events-none absolute left-1/2 hidden -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.35em] text-stone-500 md:block">
              Zone IX · The Duel
            </span>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                aria-label="Open the Exile field guide"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-stone-400 transition-colors hover:border-amber-500/40 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
              >
                <HelpCircle className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowClues((value) => !value)}
                aria-pressed={showClues}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60',
                  showClues
                    ? 'border-amber-400/50 bg-amber-400/10 text-amber-200'
                    : 'border-white/10 text-stone-400 hover:border-amber-500/40 hover:text-amber-300'
                )}
              >
                <Lightbulb className="h-3 w-3" />
                <span className="hidden sm:inline">Clues</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-[11px] text-stone-400 transition-colors hover:border-red-500/40 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/50"
              >
                <RotateCcw className="h-3 w-3" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </div>
          </div>
        </header>

        <main className="relative mx-auto w-full max-w-7xl px-4 pb-20 pt-8 sm:px-6 sm:pt-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-amber-400/80">
                Zone IX · The Duel
              </p>
              <h1 className="mt-2 font-serif text-4xl leading-tight text-stone-100 sm:text-5xl">
                The Duel
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-400">
                {MODES[mode].tagline}
              </p>
            </div>
            <div className="flex flex-col items-start gap-2 lg:items-end">
              <ModeSwitch mode={mode} onChange={switchMode} />
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-stone-600">
                {MODES[mode].short}
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-zinc-950/70 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-semibold tabular-nums text-white">
                {resolved ? 1 : 0}
              </span>
              <span className="text-sm text-stone-600">/ 1 inscription</span>
            </div>
            <div className="flex-1">
              <ProgressBar
                value={solvedTokenCount}
                max={DUEL_SENTENCE.tokens.length}
              />
            </div>
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-stone-500">
              <span>
                {solvedTokenCount}/{DUEL_SENTENCE.tokens.length} signs solved
              </span>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-6">
              <section
                aria-label="The Duel inscription"
                className={cn(
                  'rounded-3xl border p-5 sm:p-7 transition-colors',
                  resolved
                    ? 'border-emerald-400/35 bg-gradient-to-b from-emerald-500/[0.07] to-zinc-950/80'
                    : 'border-white/[0.08] bg-zinc-950/60'
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] pb-5">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-400/80">
                      Inscription · Seven signs
                    </p>
                    <h2 className="mt-0.5 font-serif text-2xl text-stone-100">
                      The spearmen&apos;s lesson
                    </h2>
                  </div>
                  <div
                    aria-live="polite"
                    className="font-mono text-[11px] uppercase tracking-[0.2em] text-stone-400"
                  >
                    {resolved
                      ? 'Inscription solved'
                      : `${solvedTokenCount} of ${DUEL_SENTENCE.tokens.length} solved`}
                  </div>
                </div>

                {mode === 'guided' && !resolved && bankOptions && (
                  <div className="mt-5 rounded-2xl border border-white/[0.07] bg-black/40 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-400/10 text-amber-200">
                        <ExilePictograph id={selectedToken} className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-stone-500">
                          Word bank for selected sign
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {bankOptions.map((option) => {
                            const active =
                              assignments[selectedToken]?.toLowerCase() ===
                              option.toLowerCase()
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => setReading(selectedToken, option)}
                                className={cn(
                                  'rounded-full border px-3.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70',
                                  active
                                    ? 'border-amber-400 bg-amber-400 text-black'
                                    : 'border-white/15 bg-zinc-900 text-stone-200 hover:border-amber-400/60 hover:text-amber-200'
                                )}
                              >
                                {option}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap gap-3">
                  {DUEL_SENTENCE.tokens.map((token, index) => {
                    const known = isTokenKnown(mode, token)
                    const solved = isTokenCorrect(mode, token, assignments)
                    const glyph = ZONE9_GLYPHS[token]
                    const val = known
                      ? glyph.meaning
                      : assignments[token] ?? ''
                    const selected =
                      mode === 'guided' && !solved && selectedToken === token

                    return (
                      <div
                        key={`${token}-${index}`}
                        className={cn(
                          'flex w-[5.5rem] shrink-0 flex-col items-center gap-2 rounded-2xl border p-3 transition-colors',
                          solved
                            ? 'border-emerald-400/40 bg-emerald-500/[0.08]'
                            : selected
                              ? 'border-amber-400/60 bg-amber-400/[0.05]'
                              : 'border-white/[0.07] bg-black/30'
                        )}
                      >
                        <div className="flex w-full items-center justify-between">
                          {glyph.sharedFromZone3 ? (
                            <span className="rounded-full border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-wider text-stone-500">
                              Z3
                            </span>
                          ) : (
                            <span className="font-mono text-[8px] uppercase tracking-wider text-stone-600">
                              Z9
                            </span>
                          )}
                          {solved && (
                            <CheckCircle2
                              className="h-3.5 w-3.5 text-emerald-400"
                              aria-hidden="true"
                            />
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={mode !== 'guided' || solved}
                          onClick={() => setSelectedToken(token)}
                          className={cn(
                            'flex h-12 w-12 items-center justify-center rounded-xl transition-transform',
                            mode === 'guided' &&
                              !solved &&
                              'cursor-pointer hover:scale-105',
                            solved ? 'text-emerald-200' : 'text-stone-100'
                          )}
                          aria-label={`Glyph ${token}`}
                        >
                          <ExilePictograph id={token} className="h-9 w-9" />
                        </button>

                        {mode === 'freeform' ? (
                          <input
                            type="text"
                            value={val}
                            disabled={solved}
                            onChange={(event) =>
                              setReading(token, event.target.value)
                            }
                            placeholder="…"
                            aria-label={`Meaning for ${token}`}
                            className={cn(
                              'h-8 w-full rounded-lg border bg-black/50 px-1.5 text-center text-xs transition-colors placeholder:text-stone-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70',
                              solved
                                ? 'border-emerald-400/45 text-emerald-200'
                                : val
                                  ? 'border-white/20 text-stone-100'
                                  : 'border-white/10 text-stone-300'
                            )}
                          />
                        ) : (
                          <button
                            type="button"
                            disabled={solved}
                            onClick={() => setSelectedToken(token)}
                            className={cn(
                              'flex h-8 w-full items-center justify-center rounded-lg border px-1.5 text-center text-[11px] transition-colors',
                              solved
                                ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                                : selected
                                  ? 'border-amber-400/70 bg-amber-400/15 text-amber-200'
                                  : val
                                    ? 'border-white/20 bg-black/50 text-stone-100'
                                    : 'border-dashed border-white/15 bg-black/30 text-stone-600'
                            )}
                          >
                            {val || '—'}
                          </button>
                        )}

                        {showClues && !solved && (
                          <p className="text-center text-[10px] leading-snug text-stone-400">
                            {glyph.hint}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              </section>

              <AnimatePresence>
                {resolved && (
                  <motion.section
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="rounded-3xl border border-emerald-400/35 bg-gradient-to-br from-emerald-500/[0.1] via-zinc-950 to-amber-950/20 p-6"
                  >
                    <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.28em] text-emerald-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      Chamber IX solved
                    </div>
                    <h3 className="mt-2 font-serif text-2xl text-stone-100">
                      {DUEL_SENTENCE.translation}
                    </h3>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-300">
                      {DUEL_SENTENCE.why}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <Link
                        href="/games/exile"
                        className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                      >
                        <Check className="h-4 w-4" />
                        Return to The Exile
                      </Link>
                    </div>
                  </motion.section>
                )}
              </AnimatePresence>
            </div>

            <RubbingSidebar
              onOpenPlates={() => setCompareOpen(true)}
              zoneCount={readCounts?.zone}
            />
          </div>
        </main>

        <ExileGuideSheet
          open={guideOpen}
          onClose={() => setGuideOpen(false)}
          onReplay={() => setGuideOpen(false)}
        />

        <ZonePictures
          open={compareOpen}
          initialZoneId="9"
          progress={progress}
          onClose={() => setCompareOpen(false)}
        />
      </div>
    </MotionConfig>
  )
}
