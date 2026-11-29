'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  Hammer,
  Info,
  Lightbulb,
  Lock,
  PenLine,
  RotateCcw,
  X,
} from 'lucide-react'

import { ExileDigit } from '@/components/ExileGlyph'
import { ExilePictograph } from '@/components/exile/ExilePictograph'
import { ZonePictures } from '@/components/exile/ZonePictures'
import { cn } from '@/lib/utils'
import { useExileProgress } from '@/lib/exile/progress'
import {
  GLYPHS,
  MODES,
  SENTENCES,
  buildGloss,
  glyphsInResolvedRows,
  isSentenceResolved,
  isUnknown,
  type PlayMode,
  type SentenceDef,
} from '@/lib/exilePoc'

/* ────────────────────────────────────────────────────────────────────────────
 * Small pieces
 * ──────────────────────────────────────────────────────────────────────────── */

function GlyphMark({ id, className }: { id: string; className?: string }) {
  const glyph = GLYPHS[id]
  if (glyph.kind === 'numeral') {
    return <ExileDigit digit={glyph.digit ?? 0} className={className} />
  }
  return <ExilePictograph id={id} className={className} />
}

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
                layoutId="zone3-mode-pill"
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

function GlyphTile({
  mode,
  token,
  assignments,
  resolved,
  onGlyphClick,
  onType,
  inputId,
}: {
  mode: PlayMode
  token: string
  assignments: Record<string, string>
  resolved: boolean
  onGlyphClick: (id: string) => void
  onType: (id: string, value: string) => void
  inputId: string
}) {
  const glyph = GLYPHS[token]
  const unknown = isUnknown(mode, token)
  const assigned = assignments[token]
  const interactive = unknown && !resolved

  /* Freeform: every sign gets an empty box you type into. */
  if (mode === 'freeform') {
    return (
      <div className="flex w-[2.875rem] shrink-0 flex-col items-center gap-2 pt-1.5 min-[360px]:w-[3.25rem] sm:w-20">
        <span
          className={cn(
            'flex h-10 w-10 items-center justify-center sm:h-12 sm:w-12',
            resolved ? 'text-emerald-300' : 'text-amber-300'
          )}
        >
          <GlyphMark id={token} className="h-full w-full" />
        </span>
        <input
          data-exile-input
          value={assigned ?? ''}
          onChange={(event) => onType(token, event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return
            event.preventDefault()
            const inputs = Array.from(
              document.querySelectorAll<HTMLInputElement>('[data-exile-input]')
            )
            const position = inputs.indexOf(event.currentTarget)
            inputs[position + 1]?.focus()
          }}
          readOnly={resolved}
          maxLength={12}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          inputMode={glyph.kind === 'numeral' ? 'numeric' : 'text'}
          aria-label={`Meaning of sign ${inputId}`}
          className={cn(
            'h-9 w-full rounded-md border bg-transparent px-1 text-center font-mono text-[11px] leading-none outline-none transition-colors sm:text-xs',
            resolved
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : assigned
                ? 'border-amber-500/50 bg-amber-500/10 text-amber-100 focus:border-amber-400'
                : 'border-dashed border-white/20 text-white focus:border-amber-400/70 focus:bg-amber-500/5'
          )}
        />
      </div>
    )
  }

  /* Guided: tap the box to open the numeral bank. */
  return (
    <button
      type="button"
      disabled={!interactive}
      onClick={() => interactive && onGlyphClick(token)}
      aria-label={
        unknown
          ? interactive
            ? assigned
              ? `Revise this glyph, currently ${assigned}`
              : 'Assign a meaning to this glyph'
            : `${glyph.meaning}`
          : glyph.meaning
      }
      className={cn(
        'group flex w-[2.875rem] shrink-0 flex-col items-center gap-2 rounded-lg pt-1.5 outline-none min-[360px]:w-[3.25rem] sm:w-20',
        'focus-visible:ring-2 focus-visible:ring-amber-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950',
        interactive ? 'cursor-pointer' : 'cursor-default'
      )}
    >
      <span
        className={cn(
          'flex h-10 w-10 items-center justify-center transition-transform sm:h-12 sm:w-12',
          interactive && 'group-hover:-translate-y-0.5',
          resolved
            ? 'text-emerald-300'
            : unknown
              ? 'text-amber-300'
              : 'text-stone-300'
        )}
      >
        <GlyphMark id={token} className="h-full w-full" />
      </span>

      <span
        className={cn(
          'flex h-9 w-full items-center justify-center rounded-md border px-1 font-mono text-[11px] leading-none tracking-wide transition-colors sm:text-xs',
          resolved
            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
            : unknown
              ? assigned
                ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                : 'border-dashed border-amber-500/40 bg-amber-500/[0.04] text-amber-500/70 group-hover:border-amber-400/80 group-hover:bg-amber-500/10'
              : 'border-white/10 bg-white/[0.03] text-gray-400'
        )}
      >
        {unknown ? (assigned ?? '?') : glyph.meaning}
      </span>
    </button>
  )
}

function SentenceRow({
  mode,
  sentence,
  assignments,
  resolved,
  index,
  onGlyphClick,
  onType,
}: {
  mode: PlayMode
  sentence: SentenceDef
  assignments: Record<string, string>
  resolved: boolean
  index: number
  onGlyphClick: (id: string) => void
  onType: (id: string, value: string) => void
}) {
  const gloss = buildGloss(mode, sentence, assignments)

  return (
    <motion.div
      layout="position"
      className={cn(
        'relative rounded-xl border px-3 py-3 transition-colors sm:px-4',
        resolved
          ? 'border-emerald-500/25 bg-emerald-500/[0.05]'
          : 'border-white/[0.06] bg-white/[0.015]'
      )}
    >
      <div className="flex flex-wrap items-end gap-1 min-[360px]:gap-1.5 sm:gap-2.5">
        <span className="mr-1 hidden self-center font-mono text-[10px] text-gray-600 sm:block">
          {String(index + 1).padStart(2, '0')}
        </span>
        {sentence.tokens.map((token, tokenIndex) => (
          <GlyphTile
            key={`${sentence.id}-${token}-${tokenIndex}`}
            mode={mode}
            token={token}
            assignments={assignments}
            resolved={resolved}
            onGlyphClick={onGlyphClick}
            onType={onType}
            inputId={`${index + 1}.${tokenIndex + 1}`}
          />
        ))}

        <AnimatePresence>
          {resolved && (
            <motion.span
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="ml-auto mb-2 inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300"
            >
              <CheckCircle2 className="h-3 w-3" /> read
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {(resolved || mode === 'guided') && (
        <div className="mt-2.5 flex flex-col gap-1 border-t border-white/[0.05] pt-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <p
            className={cn(
              'font-serif text-sm italic transition-colors',
              resolved ? 'text-emerald-100/90' : 'text-gray-500'
            )}
          >
            “{resolved ? sentence.translation : gloss}”
          </p>
          {resolved && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-[300px] text-[11px] leading-snug text-emerald-300/70 sm:text-right"
            >
              {sentence.why}
            </motion.p>
          )}
        </div>
      )}
    </motion.div>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
 * Dictionary drawer
 * ──────────────────────────────────────────────────────────────────────────── */

const DICTIONARY_GROUPS: { label: string; ids: string[] }[] = [
  { label: 'Nouns', ids: ['person', 'bird', 'cow', 'spider', 'leg', 'arm'] },
  { label: 'Verbs', ids: ['has'] },
  { label: 'Numerals', ids: ['num-2', 'num-4', 'num-8'] },
]

function DictionaryDrawer({
  open,
  mode,
  assignments,
  learned,
  onClose,
}: {
  open: boolean
  mode: PlayMode
  assignments: Record<string, string>
  learned: Set<string>
  onClose: () => void
}) {
  useEffect(() => {
    if (!open) return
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
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Dictionary"
        >
          <motion.aside
            className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0a0a0b] shadow-2xl"
            initial={{ x: 40, opacity: 0 }}
            animate={{
              x: 0,
              opacity: 1,
              transition: { type: 'spring', stiffness: 360, damping: 34 },
            }}
            exit={{ x: 30, opacity: 0, transition: { duration: 0.18 } }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] p-6">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-400/80">
                  Zone III
                </p>
                <h2 className="mt-2 font-serif text-2xl text-stone-100">
                  Dictionary
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  {MODES[mode].dictionaryTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-white/10 p-2 text-stone-500 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
                aria-label="Close dictionary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              {DICTIONARY_GROUPS.map((group) => (
                <section key={group.label}>
                  <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-stone-600">
                    {group.label}
                  </h3>
                  <div className="mt-2 space-y-1.5">
                    {group.ids.map((id) => {
                      const glyph = GLYPHS[id]
                      const unknown = isUnknown(mode, id)
                      const assigned = assignments[id]
                      const solved = learned.has(id)
                      const label = unknown ? (assigned ?? '?') : glyph.meaning

                      return (
                        <div
                          key={id}
                          className={cn(
                            'flex items-center gap-3 rounded-lg border px-3 py-2',
                            solved
                              ? 'border-emerald-500/20 bg-emerald-500/[0.04]'
                              : unknown
                                ? 'border-amber-500/20 bg-amber-500/[0.03]'
                                : 'border-white/[0.06] bg-white/[0.02]'
                          )}
                        >
                          <span
                            className={cn(
                              'flex h-7 w-7 shrink-0 items-center justify-center',
                              solved
                                ? 'text-emerald-300'
                                : unknown
                                  ? 'text-amber-300'
                                  : 'text-stone-400'
                            )}
                          >
                            <GlyphMark id={id} className="h-full w-full" />
                          </span>
                          <span
                            className={cn(
                              'min-w-0 flex-1 truncate font-mono text-xs',
                              solved
                                ? 'text-emerald-200'
                                : unknown
                                  ? 'text-amber-200'
                                  : 'text-stone-400'
                            )}
                          >
                            {label}
                          </span>
                          {solved ? (
                            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          ) : unknown ? (
                            <Lock className="h-3.5 w-3.5 shrink-0 text-amber-500/50" />
                          ) : null}
                        </div>
                      )
                    })}
                  </div>
                </section>
              ))}
            </div>

            <p className="border-t border-white/[0.07] p-6 text-[11px] leading-relaxed text-stone-500">
              {mode === 'guided'
                ? 'The nouns are already in your dictionary. Every numeral you read is added here.'
                : 'Nothing is given. Every reading you enter is your own — confirmed meanings are added here.'}
            </p>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
 * Mural
 * ──────────────────────────────────────────────────────────────────────────── */

function MuralCard({ onOpen }: { onOpen: () => void }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/80">
      <button
        type="button"
        onClick={onOpen}
        className="group relative block w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 focus-visible:ring-inset"
        aria-label="Open the full mural"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-[#f4f0e4]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/exile/zone3-panel.jpg"
            alt="The Zone 3 mural: a person reaching for fruit, birds, a spider, a cow, a snake and a tree"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-amber-300">
                The mural is the key
              </p>
              <p className="mt-0.5 text-sm font-medium text-white">
                Every creature is drawn here.
              </p>
            </div>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-sm transition-colors group-hover:border-amber-400/60 group-hover:text-amber-300">
              <Eye className="h-4 w-4" />
            </span>
          </div>
        </div>
      </button>
    </section>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
 * Guided picker
 * ──────────────────────────────────────────────────────────────────────────── */

function Picker({
  mode,
  glyphId,
  assignments,
  onAssign,
  onClear,
  onClose,
}: {
  mode: PlayMode
  glyphId: string
  assignments: Record<string, string>
  onAssign: (value: string) => void
  onClear: () => void
  onClose: () => void
}) {
  const config = MODES[mode]
  const glyph = GLYPHS[glyphId]
  const current = assignments[glyphId]
  const rows = SENTENCES.filter((sentence) => sentence.tokens.includes(glyphId)).length
  const used = useMemo(
    () =>
      new Set(
        Object.entries(assignments)
          .filter(([id]) => id !== glyphId)
          .map(([, value]) => value)
      ),
    [assignments, glyphId]
  )

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (mode === 'guided' && /^[0-9]$/.test(event.key)) {
        const value = event.key
        if (!used.has(value)) onAssign(value)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mode, onAssign, onClose, used])

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Assign a meaning"
    >
      <motion.div
        className="w-full max-w-lg overflow-hidden rounded-t-3xl border border-white/10 bg-[#0b0b0d] shadow-2xl sm:rounded-3xl"
        initial={{ y: 40, scale: 0.98, opacity: 0 }}
        animate={{
          y: 0,
          scale: 1,
          opacity: 1,
          transition: { type: 'spring', stiffness: 360, damping: 34 },
        }}
        exit={{ y: 24, opacity: 0, transition: { duration: 0.16 } }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] text-amber-300">
              <GlyphMark id={glyphId} className="h-10 w-10" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-amber-400">
                {glyph.kind === 'numeral'
                  ? 'Numeral sign'
                  : `Pictograph · ${glyph.pos}`}
              </p>
              <h3 className="mt-1 text-lg font-semibold text-white">
                What does this glyph mean?
              </h3>
              <p className="mt-1 text-xs text-gray-400">
                Appears in {rows} {rows === 1 ? 'sentence' : 'sentences'}.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-white/5 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <div
            className={cn(
              'grid gap-2',
              mode === 'guided' ? 'grid-cols-5' : 'grid-cols-2'
            )}
          >
            {config.bank.map((value) => {
              const isUsed = used.has(value)
              const isCurrent = current === value
              return (
                <button
                  key={value}
                  type="button"
                  disabled={isUsed}
                  onClick={() => onAssign(value)}
                  className={cn(
                    'relative flex items-center justify-center rounded-xl border font-mono transition-colors',
                    mode === 'guided' ? 'h-12 text-lg' : 'h-11 text-xs',
                    isCurrent
                      ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                      : isUsed
                        ? 'cursor-not-allowed border-white/[0.04] bg-white/[0.01] text-gray-700'
                        : 'border-white/10 bg-white/[0.03] text-gray-200 hover:border-amber-400/50 hover:bg-amber-400/10 hover:text-amber-200'
                  )}
                >
                  {value}
                  {isUsed && (
                    <span className="absolute bottom-1 text-[8px] uppercase tracking-wide text-gray-600">
                      used
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {current !== undefined && (
            <button
              type="button"
              onClick={onClear}
              className="mt-4 w-full rounded-xl border border-white/10 py-2.5 text-xs text-gray-400 transition-colors hover:border-red-500/40 hover:text-red-300"
            >
              Clear this assignment
            </button>
          )}

          <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-gray-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            One numeral, one meaning. A numeral you place here fills every
            sentence that uses the same glyph.
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
 * Page
 * ──────────────────────────────────────────────────────────────────────────── */

export default function Zone3Page() {
  const reduceMotion = useReducedMotion()
  const { progress, mounted, saveZone, resetZone } = useExileProgress()
  const [mode, setMode] = useState<PlayMode>('freeform')
  const [assignments, setAssignments] = useState<Record<string, string>>({})
  const [hydrated, setHydrated] = useState(false)
  const [activeGlyph, setActiveGlyph] = useState<string | null>(null)
  const [compareOpen, setCompareOpen] = useState(false)
  const [dictionaryOpen, setDictionaryOpen] = useState(false)
  const [hintOpen, setHintOpen] = useState(false)

  /* Load the saved reading once. */
  useEffect(() => {
    if (!mounted || hydrated) return
    setAssignments(progress.zones['3']?.assignments ?? {})
    setHydrated(true)
  }, [mounted, hydrated, progress.zones])

  const config = MODES[mode]

  const resolvedIds = useMemo(
    () =>
      new Set(
        SENTENCES.filter((sentence) =>
          isSentenceResolved(mode, sentence, assignments)
        ).map((sentence) => sentence.id)
      ),
    [mode, assignments]
  )

  const learned = useMemo(
    () => glyphsInResolvedRows(mode, assignments),
    [mode, assignments]
  )

  const solvedCount = resolvedIds.size
  const allSolved = solvedCount === SENTENCES.length
  const inscriptionsDone = allSolved ? 1 : 0

  /* Save after hydration, so a refresh never wipes the wall. */
  useEffect(() => {
    if (!hydrated) return
    saveZone('3', {
      assignments,
      completedInscriptions: allSolved ? ['counting-key'] : [],
    })
  }, [assignments, allSolved, hydrated, saveZone])

  const hint = useMemo(() => {
    if (assignments['num-2'] !== '2') {
      return 'Two sentences share one numeral. Count the person’s arms, then look for the same glyph beside the bird.'
    }
    if (assignments['num-4'] !== '4') {
      return 'The cow’s numeral is twice the person’s.'
    }
    if (assignments['num-8'] !== '8') {
      return 'The spider carries the highest count on the wall.'
    }
    return 'Every row reads. The counting key is finished.'
  }, [assignments])

  function switchMode(next: PlayMode) {
    if (next === mode) return
    if (
      Object.keys(assignments).length > 0 &&
      !window.confirm(
        'Switching modes resets this chamber. Your current reading will be cleared. Continue?'
      )
    ) {
      return
    }
    setMode(next)
    setAssignments({})
    setActiveGlyph(null)
    setHintOpen(false)
  }

  function assign(value: string) {
    if (!activeGlyph) return
    const taken = Object.entries(assignments).some(
      ([id, assigned]) => assigned === value && id !== activeGlyph
    )
    if (taken) return
    setAssignments((prev) => ({ ...prev, [activeGlyph]: value }))
    setActiveGlyph(null)
  }

  function typeGlyph(id: string, value: string) {
    setAssignments((prev) => {
      const next = { ...prev }
      if (value.trim() === '') {
        delete next[id]
      } else {
        next[id] = value
      }
      return next
    })
  }

  function clearActive() {
    if (!activeGlyph) return
    setAssignments((prev) => {
      const next = { ...prev }
      delete next[activeGlyph]
      return next
    })
    setActiveGlyph(null)
  }

  function reset() {
    if (
      !window.confirm(
        'Reset this chamber? Every reading you have entered here will be cleared.'
      )
    ) {
      return
    }
    setAssignments({})
    setActiveGlyph(null)
    setHintOpen(false)
    resetZone('3')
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

        {/* In-game chrome */}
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
              Zone III · The Counting Wall
            </span>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDictionaryOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-[11px] text-stone-400 transition-colors hover:border-amber-500/40 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
              >
                <BookOpen className="h-3 w-3" />
                Dictionary
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-[11px] text-stone-400 transition-colors hover:border-red-500/40 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/50"
              >
                <RotateCcw className="h-3 w-3" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </div>
          </div>
        </header>

        <main className="relative mx-auto w-full max-w-7xl px-4 pb-20 pt-8 sm:px-6 sm:pt-10">
          {/* Title */}
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-amber-400/80">
                Zone III · The Counting Wall
              </p>
              <h1 className="mt-2 font-serif text-4xl leading-tight text-stone-100 sm:text-5xl">
                The Counting Wall
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-400">
                {config.tagline} The mural is the Rosetta Stone — the script and
                the picture describe the same world.
              </p>
            </div>
            <div className="flex flex-col items-start gap-2 lg:items-end">
              <ModeSwitch mode={mode} onChange={switchMode} />
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-stone-600">
                {config.short}
              </p>
            </div>
          </div>

          {/* Progress */}
          <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-zinc-950/70 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-semibold tabular-nums text-white">
                {solvedCount}
              </span>
              <span className="text-sm text-stone-600">/ {SENTENCES.length}</span>
            </div>
            <div className="flex-1">
              <ProgressBar value={solvedCount} max={SENTENCES.length} />
            </div>
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-stone-500">
              <span>sentences read</span>
              <span className="text-stone-700">·</span>
              <span>{inscriptionsDone}/2 inscriptions</span>
            </div>
          </div>

          {/* Main */}
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            {/* The wall */}
            <section className="relative overflow-hidden rounded-2xl border border-red-900/30 bg-gradient-to-b from-zinc-950 to-black shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-stone-500">
                    Inscription I · the counting key
                  </p>
                  <h2 className="mt-0.5 text-lg font-medium text-white">
                    Four sentences
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCompareOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-stone-400 transition-colors hover:border-amber-500/40 hover:text-amber-300"
                  >
                    <Eye className="h-3 w-3" /> Mural
                  </button>
                  <span
                    className={cn(
                      'rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider',
                      allSolved
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                        : 'border-amber-500/25 bg-amber-500/[0.06] text-amber-300'
                    )}
                  >
                    {allSolved ? 'complete' : `${solvedCount} read`}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 p-4 sm:p-5">
                {SENTENCES.map((sentence, index) => (
                  <SentenceRow
                    key={sentence.id}
                    mode={mode}
                    sentence={sentence}
                    assignments={assignments}
                    resolved={resolvedIds.has(sentence.id)}
                    index={index}
                    onGlyphClick={setActiveGlyph}
                    onType={typeGlyph}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] px-5 py-3.5 text-[11px] text-stone-500">
                <Info className="h-3.5 w-3.5 shrink-0" />
                {mode === 'guided'
                  ? 'Tap a dashed box to assign a numeral. A glyph keeps the same meaning in every sentence.'
                  : 'Type a meaning under each sign. Press Enter to move to the next box. A row reads when every sign in it is right.'}
              </div>
            </section>

            {/* Side rail */}
            <aside className="space-y-4">
              <MuralCard onOpen={() => setCompareOpen(true)} />

              <section className="rounded-2xl border border-white/10 bg-zinc-950/60 p-5">
                <div className="flex items-center gap-2">
                  <Hammer className="h-4 w-4 text-amber-400/80" />
                  <h2 className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-400/80">
                    Inscription II
                  </h2>
                </div>
                <p className="mt-3 font-serif text-lg text-stone-200">
                  The left inscription
                </p>
                <p className="mt-2 text-sm leading-relaxed text-stone-500">
                  Eight lines about sound, eating, building. The scribes are
                  still cutting this block — the counting key can be read on its
                  own.
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-stone-600">
                  <Lock className="h-3 w-3" />
                  In transcription
                </div>
              </section>

              {config.showHints ? (
                <section className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.03] p-5">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-amber-400" />
                    <h2 className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-400">
                      Nudge
                    </h2>
                  </div>
                  {hintOpen ? (
                    <motion.p
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3 text-sm leading-relaxed text-gray-300"
                    >
                      {hint}
                    </motion.p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setHintOpen(true)}
                      className="mt-3 inline-flex items-center gap-2 rounded-full border border-amber-500/30 px-3.5 py-2 text-xs text-amber-200 transition-colors hover:bg-amber-500/10"
                    >
                      <Lightbulb className="h-3.5 w-3.5" /> Show a nudge
                    </button>
                  )}
                </section>
              ) : (
                <section className="rounded-2xl border border-white/10 bg-zinc-950/60 p-5">
                  <div className="flex items-center gap-2">
                    <PenLine className="h-4 w-4 text-amber-400/80" />
                    <h2 className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-400/80">
                      Freeform
                    </h2>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-stone-400">
                    No bank, no labels, no nudges. Every box is yours to fill —
                    the mural is the only witness.
                  </p>
                </section>
              )}
            </aside>
          </div>

          {/* Completion */}
          <AnimatePresence>
            {allSolved && (
              <motion.section
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="mt-6 overflow-hidden rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-950/30 via-zinc-950 to-black p-6 sm:p-8"
              >
                <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-emerald-400">
                      Counting key read
                    </p>
                    <h2 className="mt-2 font-serif text-2xl text-white sm:text-3xl">
                      The wall yields a number.
                    </h2>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-400">
                      The left inscription is still being transcribed. Return when
                      the stone is ready — the chamber is only half read.
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                    <Link
                      href="/games/exile"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-400 px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-amber-300"
                    >
                      Return to the map
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={reset}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs text-stone-400 transition-colors hover:border-white/25 hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Read it again
                    </button>
                  </div>
                </div>

                <div className="mt-6 grid gap-2 border-t border-white/[0.07] pt-5 sm:grid-cols-2">
                  {SENTENCES.map((sentence) => (
                    <div
                      key={sentence.id}
                      className="flex items-center gap-2 rounded-lg bg-white/[0.02] px-3 py-2"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span className="font-serif text-sm italic text-gray-300">
                        {sentence.translation}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          <p className="mt-8 flex items-center gap-2 text-[11px] text-stone-600">
            <Info className="h-3.5 w-3.5" />
            Your reading is saved in this browser. The mural is traced from the
            Zone III stele.
          </p>
        </main>

        <div aria-live="polite" className="sr-only">
          {allSolved
            ? 'Counting key read. The left inscription is still in transcription.'
            : `${solvedCount} of ${SENTENCES.length} sentences read.`}
        </div>

        <AnimatePresence>
          {mode === 'guided' && activeGlyph && (
            <Picker
              mode={mode}
              glyphId={activeGlyph}
              assignments={assignments}
              onAssign={assign}
              onClear={clearActive}
              onClose={() => setActiveGlyph(null)}
            />
          )}
        </AnimatePresence>

        <DictionaryDrawer
          open={dictionaryOpen}
          mode={mode}
          assignments={assignments}
          learned={learned}
          onClose={() => setDictionaryOpen(false)}
        />

        <ZonePictures
          open={compareOpen}
          initialZoneId="3"
          progress={progress}
          onClose={() => setCompareOpen(false)}
        />
      </div>
    </MotionConfig>
  )
}
