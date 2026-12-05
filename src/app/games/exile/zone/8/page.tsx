'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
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

import { ExileDigit } from '@/components/ExileGlyph'
import { ExileGuideSheet } from '@/components/exile/ExileGuideSheet'
import { ExilePictograph } from '@/components/exile/ExilePictograph'
import { OthersRead } from '@/components/exile/OthersRead'
import { ZonePictures } from '@/components/exile/ZonePictures'
import { cn } from '@/lib/utils'
import { useExileProgress } from '@/lib/exile/progress'
import { trackExileEvent } from '@/lib/exile/telemetry'
import { useReadCounts } from '@/lib/exile/useReadCounts'
import {
  MODES,
  NUMERALS,
  correctNumeralCount,
  extractZone3NumeralCarryover,
  filledNumeralCount,
  isNumeralCorrect,
  isOvalResolved,
  normalizeDigitInput,
  type NumeralDef,
  type PlayMode,
} from '@/lib/exile/zone8'

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const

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
                layoutId="zone8-mode-pill"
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
        className="h-full rounded-full bg-gradient-to-r from-amber-600 via-amber-400 to-amber-300"
        initial={false}
        animate={{ width: `${(value / max) * 100}%` }}
        transition={{ type: 'spring', stiffness: 220, damping: 30 }}
      />
    </div>
  )
}

function NumeralSlot({
  numeral,
  mode,
  value,
  selected,
  resolved,
  showClues,
  fromZone3Solved,
  onSelect,
  onChange,
}: {
  numeral: NumeralDef
  mode: PlayMode
  value: string
  selected: boolean
  resolved: boolean
  showClues: boolean
  fromZone3Solved: boolean
  onSelect: () => void
  onChange: (value: string) => void
}) {
  const normalized = normalizeDigitInput(value)
  const hasValue = normalized.length > 0

  return (
    <div
      className={cn(
        'group relative flex flex-col items-center rounded-2xl border p-4 transition-colors',
        resolved
          ? 'border-emerald-400/40 bg-emerald-500/[0.08]'
          : selected && mode === 'guided'
            ? 'border-amber-400/60 bg-amber-400/[0.05] ring-1 ring-amber-400/30'
            : hasValue
              ? 'border-white/15 bg-white/[0.03]'
              : 'border-white/[0.07] bg-zinc-950/60 hover:border-white/15'
      )}
    >
      <div className="flex w-full items-center justify-between gap-2">
        {numeral.fromZone3 ? (
          <span
            className={cn(
              'rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider',
              fromZone3Solved
                ? 'border-amber-400/35 bg-amber-400/10 text-amber-300'
                : 'border-white/10 bg-white/[0.03] text-stone-500'
            )}
          >
            Zone III
          </span>
        ) : (
          <span className="font-mono text-[9px] uppercase tracking-wider text-stone-600">
            Oval
          </span>
        )}
        {resolved && (
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
        )}
      </div>

      <button
        type="button"
        onClick={onSelect}
        disabled={mode !== 'guided' || resolved}
        className={cn(
          'my-3 flex h-16 w-16 items-center justify-center rounded-xl transition-transform',
          mode === 'guided' && !resolved && 'cursor-pointer hover:scale-105',
          resolved ? 'text-emerald-200' : 'text-stone-100'
        )}
        aria-label={`Select numeral glyph${hasValue ? `, assigned ${normalized}` : ''}`}
      >
        <ExileDigit digit={numeral.digit} className="h-12 w-12" strokeWidth={6.5} />
      </button>

      {mode === 'freeform' ? (
        <input
          type="text"
          inputMode="numeric"
          maxLength={8}
          value={value}
          disabled={resolved}
          onChange={(event) => onChange(event.target.value)}
          placeholder="1–9"
          aria-label={`Digit for ${numeral.fromZone3 ? 'Zone III ' : ''}numeral glyph`}
          className={cn(
            'h-9 w-full rounded-xl border bg-black/50 px-3 text-center font-mono text-sm transition-colors placeholder:text-stone-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70',
            resolved
              ? 'border-emerald-400/45 text-emerald-200'
              : hasValue
                ? 'border-white/20 text-stone-100'
                : 'border-white/10 text-stone-300'
          )}
        />
      ) : (
        <button
          type="button"
          onClick={onSelect}
          disabled={resolved}
          className={cn(
            'flex h-9 w-full items-center justify-center rounded-xl border font-mono text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70',
            resolved
              ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
              : selected
                ? 'border-amber-400/70 bg-amber-400/15 text-amber-200'
                : hasValue
                  ? 'border-white/20 bg-black/50 text-stone-100'
                  : 'border-dashed border-white/15 bg-black/30 text-stone-600'
          )}
        >
          {hasValue ? normalized : selected ? 'Pick below' : '—'}
        </button>
      )}

      {(showClues || resolved) && (
        <p className="mt-2.5 text-center text-[11px] leading-snug text-stone-400">
          {resolved ? numeral.why : numeral.hint}
        </p>
      )}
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
              Zone VIII · The Numbers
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
          aria-label="Open full-size Zone VIII plate"
        >
          <Image
            src="/images/exile/zones/zone8-numbers.png"
            alt="Blue rubbing of Zone VIII: an oval of nine numerals beneath the person seal"
            width={420}
            height={560}
            className="mx-auto max-h-[380px] w-auto object-contain transition-transform duration-300 group-hover:scale-[1.015]"
          />
          <span className="mt-3 flex items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
            <Eye className="h-3 w-3" />
            Inspect plate
          </span>
        </button>
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-zinc-950/60 p-4">
        <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-stone-500">
          Why these matter
        </p>
        <p className="mt-2 text-xs leading-relaxed text-stone-400">
          Zone III gives you <span className="text-stone-200">2</span>,{' '}
          <span className="text-stone-200">4</span>, and{' '}
          <span className="text-stone-200">8</span>. The remaining six digits
          complete the 1–9 set needed to read{' '}
          <span className="text-amber-300/90">God&apos;s Test</span> (the 49
          Magic Square).
        </p>
        <OthersRead count={zoneCount} subject="chamber" className="mt-3" />
      </div>
    </aside>
  )
}

export default function ExileZone8Page() {
  const reduceMotion = useReducedMotion()
  const { progress, mounted, saveZone, resetZone } = useExileProgress()
  const readCounts = useReadCounts('8')

  const [mode, setMode] = useState<PlayMode>('freeform')
  const [assignments, setAssignments] = useState<Record<string, string>>({})
  const [selectedId, setSelectedId] = useState<string>('num-7')
  const [showClues, setShowClues] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const [compareOpen, setCompareOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  const zone3Carryover = useMemo(
    () => extractZone3NumeralCarryover(progress.zones['3']?.assignments),
    [progress.zones]
  )

  useEffect(() => {
    if (!mounted || hydrated) return
    const saved = progress.zones['8']?.assignments ?? {}
    setAssignments({ ...zone3Carryover, ...saved })
    setHydrated(true)
  }, [mounted, hydrated, progress.zones, zone3Carryover])

  const resolved = useMemo(() => isOvalResolved(assignments), [assignments])
  const filledCount = useMemo(() => filledNumeralCount(assignments), [assignments])
  const correctCount = useMemo(
    () => correctNumeralCount(assignments),
    [assignments]
  )

  const usedDigits = useMemo(() => {
    const map = new Map<string, string>()
    for (const numeral of NUMERALS) {
      const normalized = normalizeDigitInput(assignments[numeral.id] ?? '')
      if (DIGITS.includes(normalized as (typeof DIGITS)[number])) {
        map.set(normalized, numeral.id)
      }
    }
    return map
  }, [assignments])

  useEffect(() => {
    if (!hydrated) return
    saveZone('8', {
      assignments,
      completedInscriptions: resolved ? ['numbers'] : [],
    })
  }, [assignments, resolved, hydrated, saveZone])

  const tracked = useRef({ entered: false, solved: false })
  useEffect(() => {
    if (!hydrated) return
    if (!tracked.current.entered) {
      tracked.current.entered = true
      trackExileEvent('zone_opened', { zone: '8' })
      return
    }
    if (resolved && !tracked.current.solved) {
      tracked.current.solved = true
      trackExileEvent('inscription_read', {
        zone: '8',
        inscription: 'numbers',
      })
      trackExileEvent('zone_read', { zone: '8' })
    }
  }, [hydrated, resolved])

  function setReading(id: string, value: string) {
    if (isNumeralCorrect(id, assignments)) return
    setAssignments((previous) => {
      const next = { ...previous }
      if (!value.trim()) {
        delete next[id]
      } else {
        next[id] = value
      }
      return next
    })
  }

  function assignFromBank(digit: string) {
    if (resolved || isNumeralCorrect(selectedId, assignments)) return
    const nextAssignments: Record<string, string> = { ...assignments }
    const currentOwner = Object.entries(nextAssignments).find(
      ([, val]) => normalizeDigitInput(val) === digit
    )?.[0]
    if (currentOwner && isNumeralCorrect(currentOwner, nextAssignments)) {
      return
    }
    if (currentOwner === selectedId) {
      delete nextAssignments[selectedId]
    } else {
      if (currentOwner) {
        delete nextAssignments[currentOwner]
      }
      nextAssignments[selectedId] = digit
    }
    setAssignments(nextAssignments)

    const currentIndex = NUMERALS.findIndex((item) => item.id === selectedId)
    if (currentIndex !== -1) {
      const nextUnsolved = NUMERALS.slice(currentIndex + 1)
        .concat(NUMERALS.slice(0, currentIndex))
        .find((item) => !isNumeralCorrect(item.id, nextAssignments))
      if (nextUnsolved) setSelectedId(nextUnsolved.id)
    }
  }

  function switchMode(next: PlayMode) {
    setMode(next)
    if (next === 'guided') {
      trackExileEvent('assisted_mode_used', { zone: '8' })
    }
  }

  function handleReset() {
    trackExileEvent('zone_reset', { zone: '8' })
    tracked.current.solved = false
    setAssignments({})
    resetZone('8')
  }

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
              Zone VIII · The Numbers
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
                Zone VIII · The Numbers
              </p>
              <h1 className="mt-2 font-serif text-4xl leading-tight text-stone-100 sm:text-5xl">
                The Numbers
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-400">
                {MODES[mode].tagline} Zero is absent — on the stone, zero is
                always an empty gap.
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
              <ProgressBar value={correctCount} max={9} />
            </div>
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-stone-500">
              <span>{correctCount}/9 solved</span>
              {!resolved && filledCount > correctCount && (
                <>
                  <span className="text-stone-700">·</span>
                  <span>{filledCount}/9 placed</span>
                </>
              )}
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-6">
              <section
                aria-label="The Numbers oval"
                className={cn(
                  'rounded-3xl border p-5 sm:p-7 transition-colors',
                  resolved
                    ? 'border-amber-400/30 bg-gradient-to-b from-amber-500/[0.06] to-zinc-950/80'
                    : 'border-white/[0.08] bg-zinc-950/60'
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] pb-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black/60 text-stone-200">
                      <ExilePictograph id="person" className="h-7 w-7" />
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-400/80">
                        Person seal · 1–9
                      </p>
                      <h2 className="mt-0.5 font-serif text-2xl text-stone-100">
                        The oval of numerals
                      </h2>
                    </div>
                  </div>
                  <div
                    aria-live="polite"
                    className="font-mono text-[11px] uppercase tracking-[0.2em] text-stone-400"
                  >
                    {resolved
                      ? 'Oval solved'
                      : `${correctCount} of 9 solved`}
                  </div>
                </div>

                {mode === 'guided' && !resolved && (
                  <div className="mt-5 rounded-2xl border border-white/[0.07] bg-black/40 p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stone-500">
                      Digit bank — assign to selected sign
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {DIGITS.map((digit) => {
                        const owner = usedDigits.get(digit)
                        const ownerLocked = owner
                          ? isNumeralCorrect(owner, assignments)
                          : false
                        const isOwnerSelected = owner === selectedId
                        return (
                          <button
                            key={digit}
                            type="button"
                            disabled={ownerLocked}
                            onClick={() => assignFromBank(digit)}
                            className={cn(
                              'flex h-10 w-10 items-center justify-center rounded-xl border font-mono text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70',
                              ownerLocked
                                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300 opacity-80'
                                : isOwnerSelected
                                  ? 'border-amber-400 bg-amber-400 text-black'
                                  : owner
                                    ? 'border-white/15 bg-white/[0.06] text-stone-400 hover:border-amber-400/50 hover:text-stone-100'
                                    : 'border-white/15 bg-zinc-900 text-stone-100 hover:border-amber-400 hover:text-amber-300'
                            )}
                          >
                            {digit}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                  {NUMERALS.map((numeral) => (
                    <NumeralSlot
                      key={numeral.id}
                      numeral={numeral}
                      mode={mode}
                      value={assignments[numeral.id] ?? ''}
                      selected={selectedId === numeral.id}
                      resolved={isNumeralCorrect(numeral.id, assignments)}
                      showClues={showClues || mode === 'guided'}
                      fromZone3Solved={Boolean(zone3Carryover[numeral.id])}
                      onSelect={() => setSelectedId(numeral.id)}
                      onChange={(value) => setReading(numeral.id, value)}
                    />
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-white/10 bg-black/30 px-4 py-3 text-xs text-stone-500">
                  <span>
                    <strong className="font-mono text-stone-300">0</strong> is
                    not in the oval — zero is written as an empty gap.
                  </span>
                  {!resolved && filledCount === 9 && correctCount < 9 && (
                    <span className="font-mono text-[10px] uppercase tracking-wider text-amber-400/80">
                      Not quite — check your placements
                    </span>
                  )}
                </div>
              </section>

              <AnimatePresence>
                {resolved && (
                  <motion.section
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="rounded-3xl border border-amber-400/35 bg-gradient-to-br from-amber-500/[0.1] via-zinc-950 to-red-950/20 p-6"
                  >
                    <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.28em] text-amber-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      Chamber VIII solved
                    </div>
                    <h3 className="mt-2 font-serif text-2xl text-stone-100">
                      All nine numerals are yours.
                    </h3>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-300">
                      You now hold every digit from 1 to 9 (with zero as an
                      empty gap). These are the numerals used inside{' '}
                      <span className="text-amber-200">God&apos;s Test</span> —
                      the 49 Magic Square.
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <Link
                        href="/games/magicSquare"
                        className="group inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                      >
                        Enter the Trial of God (49 Magic Square)
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                      <Link
                        href="/games/exile"
                        className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm text-stone-200 transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
                      >
                        <Check className="h-4 w-4 text-amber-300" />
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
          initialZoneId="8"
          progress={progress}
          onClose={() => setCompareOpen(false)}
        />
      </div>
    </MotionConfig>
  )
}
