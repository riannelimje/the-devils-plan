'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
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
  Info,
  Lightbulb,
  Lock,
  Maximize2,
  Minimize2,
  PenLine,
  RotateCcw,
  X,
} from 'lucide-react'

import { ExileDigit } from '@/components/ExileGlyph'
import { ExileGuideSheet } from '@/components/exile/ExileGuideSheet'
import { ExilePictograph } from '@/components/exile/ExilePictograph'
import { useExileTutorial } from '@/components/exile/ExileTutorialProvider'
import { ZonePictures } from '@/components/exile/ZonePictures'
import { OthersRead } from '@/components/exile/OthersRead'
import { cn } from '@/lib/utils'
import { useExileProgress } from '@/lib/exile/progress'
import { formatOthers, trackExileEvent } from '@/lib/exile/telemetry'
import { useReadCounts } from '@/lib/exile/useReadCounts'
import {
  GLYPHS,
  GUIDED_BANK,
  INSCRIPTIONS,
  MODES,
  buildGloss,
  glyphsInResolvedRows,
  guidedNudge,
  isSentenceResolved,
  isUnknown,
  type InscriptionDef,
  type PlayMode,
  type SentenceDef,
} from '@/lib/exile/zone3'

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
  inscriptionId,
  token,
  assignments,
  resolved,
  onGlyphClick,
  onType,
  inputId,
}: {
  mode: PlayMode
  inscriptionId: string
  token: string
  assignments: Record<string, string>
  resolved: boolean
  onGlyphClick: (id: string) => void
  onType: (id: string, value: string) => void
  inputId: string
}) {
  const glyph = GLYPHS[token]
  const unknown = isUnknown(mode, inscriptionId, token)
  const assigned = assignments[token]
  const interactive = unknown && !resolved

  // Zero is written as an empty gap on the stone, not as a sign or a box.
  if (token === 'num-0') {
    return (
      <div className="w-[4.25rem] shrink-0 sm:w-20" aria-label="blank: zero" />
    )
  }

  if (mode === 'freeform') {
    return (
      <div className="flex w-[4.25rem] shrink-0 flex-col items-center gap-2 pt-1.5 sm:w-20">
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
          maxLength={16}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          inputMode={glyph.kind === 'numeral' ? 'numeric' : 'text'}
          aria-label={`Meaning of sign ${inputId}`}
          data-tutorial={
            inscriptionId === 'counting-key' && inputId === '1.1'
              ? 'zone-input'
              : undefined
          }
          className={cn(
            'h-9 w-full rounded-md border bg-transparent px-1 text-center font-mono text-[10px] leading-tight outline-none transition-colors sm:text-[11px]',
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
              : 'Choose a meaning for this glyph'
            : glyph.meaning
          : glyph.meaning
      }
      className={cn(
        'group flex w-[4.25rem] shrink-0 flex-col items-center gap-2 rounded-lg pt-1.5 outline-none sm:w-20',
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
          'flex h-9 w-full items-center justify-center rounded-md border px-1 text-center font-mono text-[10px] leading-tight transition-colors sm:text-[11px]',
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
  inscriptionId,
  sentence,
  assignments,
  resolved,
  index,
  others,
  onGlyphClick,
  onType,
}: {
  mode: PlayMode
  inscriptionId: string
  sentence: SentenceDef
  assignments: Record<string, string>
  resolved: boolean
  index: number
  others?: number
  onGlyphClick: (id: string) => void
  onType: (id: string, value: string) => void
}) {
  const gloss = buildGloss(mode, inscriptionId, sentence, assignments)
  const othersLabel =
    typeof others === 'number' && others > 0 ? formatOthers(others) : null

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
      <div className="flex flex-wrap items-end gap-1.5 sm:gap-2.5">
        <span className="mr-1 hidden self-center font-mono text-[10px] text-gray-600 sm:block">
          {String(index + 1).padStart(2, '0')}
        </span>
        {sentence.tokens.map((token, tokenIndex) => (
          <GlyphTile
            key={`${sentence.id}-${token}-${tokenIndex}`}
            mode={mode}
            inscriptionId={inscriptionId}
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
              className="ml-auto mb-2 inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300"
            >
              <CheckCircle2 className="h-3 w-3" /> solved
              {othersLabel && (
                <span
                  className="text-emerald-200/60"
                  title={`${othersLabel} ${
                    others === 1 ? 'has' : 'have'
                  } solved this sentence.`}
                >
                  · {othersLabel}
                </span>
              )}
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
 * Dictionary
 * ──────────────────────────────────────────────────────────────────────────── */

const DICTIONARY_GROUPS: { label: string; ids: string[] }[] = [
  { label: 'Nouns', ids: ['person', 'bird', 'cow', 'spider', 'snake', 'fruit', 'grass', 'tree', 'nest', 'head', 'tail', 'egg', 'leg', 'arm'] },
  { label: 'Verbs', ids: ['has', 'eat', 'sound', 'make', 'become'] },
  { label: 'Functions', ids: ['can', 'not', 'with', 'and', 'many'] },
  { label: 'Adjectives', ids: ['small'] },
  { label: 'Numerals', ids: ['num-0', 'num-2', 'num-4', 'num-8'] },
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
                <h2 className="mt-2 font-serif text-2xl text-stone-100">Dictionary</h2>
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
                      const assigned = assignments[id]
                      const solved = learned.has(id)
                      const knownInGuided = mode === 'guided' && !GUIDED_UNION.includes(id)
                      const label = solved
                        ? glyph.meaning
                        : assigned ?? (knownInGuided ? glyph.meaning : '?')

                      return (
                        <div
                          key={id}
                          className={cn(
                            'flex items-center gap-3 rounded-lg border px-3 py-2',
                            solved
                              ? 'border-emerald-500/20 bg-emerald-500/[0.04]'
                              : 'border-white/[0.06] bg-white/[0.02]'
                          )}
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center text-stone-400">
                            <GlyphMark id={id} className="h-full w-full" />
                          </span>
                          <span
                            className={cn(
                              'min-w-0 flex-1 truncate font-mono text-xs',
                              solved ? 'text-emerald-200' : 'text-stone-400'
                            )}
                          >
                            {label}
                          </span>
                          {solved && (
                            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          )}
                        </div>
                      )
                    })}
                  </div>
                </section>
              ))}
            </div>

            <p className="border-t border-white/[0.07] p-6 text-[11px] leading-relaxed text-stone-500">
              {mode === 'guided'
                ? 'Word banks include plausible decoys. A row is solved only when every sign in it is right.'
                : 'Nothing is given. Every reading you enter is your own — confirmed meanings are added here.'}
            </p>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/**
 * Mobile companion: a slim, sticky strip that keeps the mural in view while
 * the player works through the rows. One tap opens the full plate viewer.
 */
function MuralPeek({ onOpen }: { onOpen: () => void }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="sticky top-14 z-30 -mx-4 mb-5 border-b border-white/[0.07] bg-[#050505]/90 px-4 py-2 backdrop-blur-xl lg:hidden">
      <div className="flex w-full items-center gap-3 rounded-xl text-left">
        <button
          type="button"
          onClick={onOpen}
          data-tutorial="zone-plates"
          aria-label="Open the chamber plates"
          className="flex min-w-0 flex-1 items-center gap-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
        >
          <span className="relative h-11 w-[4.5rem] shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#f4f0e4]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/exile/zone3-panel.jpg"
              alt=""
              className="h-full w-full object-cover object-top"
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-mono text-[9px] uppercase tracking-[0.22em] text-amber-300/80">
              The mural is the key
            </span>
            <span className="mt-0.5 block truncate text-[11px] text-stone-400">
              {expanded ? 'Reading beside the rows' : 'Tap to compare plates'}
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-label={expanded ? 'Collapse mural' : 'Keep mural in view'}
          aria-pressed={expanded}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-stone-400 transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
        >
          {expanded ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="mural-peek"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="overflow-hidden"
          >
            <div className="relative mt-2 overflow-hidden rounded-xl border border-white/10 bg-[#f4f0e4]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/exile/zone3-panel.jpg"
                alt="The Zone 3 mural and its inscriptions"
                className="max-h-[38vh] w-full object-contain"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-2 pt-8">
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-amber-300">
                  Read the signs here, then type below
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const GUIDED_UNION = Object.values(GUIDED_BANK).flat()

/* ────────────────────────────────────────────────────────────────────────────
 * Mural card
 * ──────────────────────────────────────────────────────────────────────────── */

function MuralCard({ onOpen }: { onOpen: () => void }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/80">
      <button
        type="button"
        onClick={onOpen}
        className="group relative block w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 focus-visible:ring-inset"
        aria-label="Open the chamber plates"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-[#f4f0e4]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/exile/zone3-panel.jpg"
            alt="The Zone 3 mural and its inscriptions"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-amber-300">
                The mural is the key
              </p>
              <p className="mt-0.5 text-sm font-medium text-white">
                Compare plates across the wall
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
  inscriptionId,
  glyphId,
  assignments,
  onAssign,
  onClear,
  onClose,
}: {
  mode: PlayMode
  inscriptionId: string
  glyphId: string
  assignments: Record<string, string>
  onAssign: (value: string) => void
  onClear: () => void
  onClose: () => void
}) {
  const glyph = GLYPHS[glyphId]
  const current = assignments[glyphId]
  const options = useMemo(
    () => GUIDED_BANK[glyphId] ?? ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
    [glyphId]
  )
  const rows = (INSCRIPTIONS.find((item) => item.id === inscriptionId)?.sentences ?? []).filter(
    (sentence) => sentence.tokens.includes(glyphId)
  ).length

  const used = useMemo(
    () =>
      glyph.kind === 'numeral'
        ? new Set(
            Object.entries(assignments)
              .filter(([id]) => id !== glyphId)
              .map(([, value]) => value)
          )
        : new Set<string>(),
    [assignments, glyphId, glyph.kind]
  )

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (/^[1-9]$/.test(event.key)) {
        const index = Number(event.key) - 1
        const value = options[index]
        if (value && !(glyph.kind === 'numeral' && used.has(value))) onAssign(value)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onAssign, onClose, options, used, glyph.kind])

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Choose a meaning"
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
                {glyph.kind === 'numeral' ? 'Numeral sign' : `${glyph.pos} sign`}
              </p>
              <h3 className="mt-1 text-lg font-semibold text-white">
                Choose a meaning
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
          <div className="grid grid-cols-2 gap-2">
            {options.map((value, index) => {
              const isUsed = used.has(value)
              const isCurrent = current === value
              return (
                <button
                  key={value}
                  type="button"
                  disabled={isUsed}
                  onClick={() => onAssign(value)}
                  className={cn(
                    'relative flex h-11 items-center justify-center gap-2 rounded-xl border font-mono text-xs transition-colors',
                    isCurrent
                      ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                      : isUsed
                        ? 'cursor-not-allowed border-white/[0.04] bg-white/[0.01] text-gray-700'
                        : 'border-white/10 bg-white/[0.03] text-gray-200 hover:border-amber-400/50 hover:bg-amber-400/10 hover:text-amber-200'
                  )}
                >
                  <span>{value}</span>
                  {index < 9 && (
                    <span className="absolute right-2 top-1.5 font-mono text-[8px] text-stone-600">
                      {index + 1}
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
            Decoys are here on purpose. If a reading breaks another row, a nudge
            will tell you where to look — a glyph only counts when the whole
            sentence is solved.
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
 * Inscription panel
 * ──────────────────────────────────────────────────────────────────────────── */

function InscriptionPanel({
  inscription,
  label,
  unlocked,
  mode,
  assignments,
  resolvedIds,
  sentenceCounts,
  blockCount,
  onGlyphClick,
  onType,
  onOpenPlates,
}: {
  inscription: InscriptionDef
  label: string
  unlocked: boolean
  mode: PlayMode
  assignments: Record<string, string>
  resolvedIds: Set<string>
  sentenceCounts?: Record<string, number>
  blockCount?: number | null
  onGlyphClick: (id: string) => void
  onType: (id: string, value: string) => void
  onOpenPlates: () => void
}) {
  const solved = resolvedIds.size
  const total = inscription.sentences.length
  const complete = solved === total

  return (
    <section className="relative overflow-hidden rounded-2xl border border-red-900/30 bg-gradient-to-b from-zinc-950 to-black shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-stone-500">
            {label}
          </p>
          <h2 className="mt-0.5 text-lg font-medium text-white">{inscription.name}</h2>
          {complete && blockCount != null && (
            <OthersRead count={blockCount} subject="block" className="mt-1.5" />
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPlates}
            data-tutorial={inscription.id === 'counting-key' ? 'zone-plates' : undefined}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-stone-400 transition-colors hover:border-amber-500/40 hover:text-amber-300"
          >
            <Images className="h-3 w-3" /> Plates
          </button>
          <span
            className={cn(
              'rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider',
              complete
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-amber-500/25 bg-amber-500/[0.06] text-amber-300'
            )}
          >
            {complete ? 'complete' : `${solved}/${total}`}
          </span>
        </div>
      </div>

      {unlocked ? (
        <div className="space-y-2.5 p-4 sm:p-5">
          {inscription.sentences.map((sentence, index) => (
            <SentenceRow
              key={sentence.id}
              mode={mode}
              inscriptionId={inscription.id}
              sentence={sentence}
              assignments={assignments}
              resolved={resolvedIds.has(sentence.id)}
              index={index}
              others={sentenceCounts?.[sentence.id]}
              onGlyphClick={onGlyphClick}
              onType={onType}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-start gap-3 p-8">
          <div className="flex items-center gap-2 text-amber-400/80">
            <Lock className="h-4 w-4" />
            <p className="font-mono text-[10px] uppercase tracking-[0.28em]">
              Opens with the counting key
            </p>
          </div>
          <p className="max-w-lg text-sm leading-relaxed text-stone-500">
            The scribes have cut the left block, but it stays sealed until the
            counting key is solved. Finish the eight rows above, then come back.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] px-5 py-3.5 text-[11px] text-stone-500">
        <Info className="h-3.5 w-3.5 shrink-0" />
        {mode === 'guided'
          ? 'Choose from the word banks. Decoys look convincing — a row is solved only when every sign in it is right.'
          : 'Type a meaning under each sign. Press Enter to move to the next box. A row is solved when every sign in it is right.'}
      </div>
    </section>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
 * Page
 * ──────────────────────────────────────────────────────────────────────────── */

export default function Zone3Page() {
  const reduceMotion = useReducedMotion()
  const router = useRouter()
  const { progress, mounted, saveZone, resetZone } = useExileProgress()
  const tutorial = useExileTutorial()
  const [mode, setMode] = useState<PlayMode>('freeform')
  const [assignments, setAssignments] = useState<Record<string, string>>({})
  const [hydrated, setHydrated] = useState(false)
  const [activeGlyph, setActiveGlyph] = useState<string | null>(null)
  const [activeInscription, setActiveInscription] = useState('counting-key')
  const [dictionaryOpen, setDictionaryOpen] = useState(false)
  const [compareOpen, setCompareOpen] = useState(false)
  const [compareZone, setCompareZone] = useState('3')
  const [hintOpen, setHintOpen] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const readCounts = useReadCounts('3')

  useEffect(() => {
    if (!mounted || hydrated) return
    setAssignments(progress.zones['3']?.assignments ?? {})
    setHydrated(true)
  }, [mounted, hydrated, progress.zones])

  const resolvedByInscription = useMemo(() => {
    const map: Record<string, Set<string>> = {}
    for (const inscription of INSCRIPTIONS) {
      map[inscription.id] = new Set(
        inscription.sentences
          .filter((sentence) =>
            isSentenceResolved(mode, inscription.id, sentence, assignments)
          )
          .map((sentence) => sentence.id)
      )
    }
    return map
  }, [mode, assignments])

  const learned = useMemo(() => {
    const all = new Set<string>()
    for (const inscription of INSCRIPTIONS) {
      for (const id of glyphsInResolvedRows(mode, inscription.id, assignments)) {
        all.add(id)
      }
    }
    return all
  }, [mode, assignments])

  /* Telemetry: a sentence counts once, on the transition to resolved. */
  const trackedSentences = useRef<Set<string> | null>(null)
  useEffect(() => {
    if (!hydrated) return
    const current = new Set<string>()
    for (const inscription of INSCRIPTIONS) {
      for (const id of resolvedByInscription[inscription.id]) current.add(id)
    }
    if (trackedSentences.current === null) {
      trackedSentences.current = current
      return
    }
    for (const id of current) {
      if (trackedSentences.current.has(id)) continue
      trackedSentences.current.add(id)
      trackExileEvent('sentence_read', { zone: '3', inscription: id })
    }
  }, [hydrated, resolvedByInscription])

  const keyResolved = resolvedByInscription['counting-key'].size === 8
  const leftResolved = resolvedByInscription['left-inscription'].size === 8
  const keySolved = resolvedByInscription['counting-key'].size
  const leftSolved = resolvedByInscription['left-inscription'].size
  const inscriptionsDone = Number(keyResolved) + Number(leftResolved)
  const allSolved = keyResolved && leftResolved
  const totalSolved = keySolved + leftSolved

  useEffect(() => {
    if (!hydrated) return
    const completed: string[] = []
    if (keyResolved) completed.push('counting-key')
    if (leftResolved) completed.push('left-inscription')
    saveZone('3', { assignments, completedInscriptions: completed })
  }, [assignments, keyResolved, leftResolved, hydrated, saveZone])

  /* Telemetry: one event per milestone, never on first mount. */
  const tracked = useRef({ entered: false, key: false, left: false, all: false })
  useEffect(() => {
    if (!hydrated) return
    if (!tracked.current.entered) {
      tracked.current.entered = true
      trackExileEvent('zone_opened', { zone: '3' })
      return
    }
    if (keyResolved && !tracked.current.key) {
      tracked.current.key = true
      trackExileEvent('inscription_read', {
        zone: '3',
        inscription: 'counting-key',
      })
    }
    if (leftResolved && !tracked.current.left) {
      tracked.current.left = true
      trackExileEvent('inscription_read', {
        zone: '3',
        inscription: 'left-inscription',
      })
    }
    if (allSolved && !tracked.current.all) {
      tracked.current.all = true
      trackExileEvent('zone_read', { zone: '3' })
    }
  }, [hydrated, keyResolved, leftResolved, allSolved])

  const nudge = guidedNudge(assignments)

  function switchMode(next: PlayMode) {
    if (next === mode) return
    if (
      Object.keys(assignments).length > 0 &&
      !window.confirm(
        'Switching modes resets this chamber. Your current readings will be cleared. Continue?'
      )
    ) {
      return
    }
    if (next === 'guided') trackExileEvent('assisted_mode_used', { zone: '3' })
    setMode(next)
    setAssignments({})
    setActiveGlyph(null)
    setHintOpen(false)
  }

  function assign(value: string) {
    if (!activeGlyph) return
    const glyph = GLYPHS[activeGlyph]
    if (glyph.kind === 'numeral') {
      const taken = Object.entries(assignments).some(
        ([id, assigned]) => assigned === value && id !== activeGlyph
      )
      if (taken) return
    }
    setAssignments((prev) => ({ ...prev, [activeGlyph]: value }))
    setActiveGlyph(null)
  }

  function typeGlyph(id: string, value: string) {
    setAssignments((prev) => {
      const next = { ...prev }
      if (value.trim() === '') delete next[id]
      else next[id] = value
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
    trackExileEvent('zone_reset', { zone: '3' })
    setAssignments({})
    setActiveGlyph(null)
    setHintOpen(false)
    resetZone('3')
  }

  function openPlates(zoneId: string) {
    tutorial.onPlatesOpen()
    setCompareZone(zoneId)
    setCompareOpen(true)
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
              Zone III · The Counting Wall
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
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-amber-400/80">
                Zone III · The Counting Wall
              </p>
              <h1 className="mt-2 font-serif text-4xl leading-tight text-stone-100 sm:text-5xl">
                The Counting Wall
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-400">
                {MODES[mode].tagline} The mural is the Rosetta Stone — the script
                and the picture describe the same world.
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
                {inscriptionsDone}
              </span>
              <span className="text-sm text-stone-600">/ 2 inscriptions</span>
            </div>
            <div className="flex-1">
              <ProgressBar value={totalSolved} max={16} />
            </div>
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-stone-500">
              <span>{keySolved}/8 counting key</span>
              <span className="text-stone-700">·</span>
              <span>{leftSolved}/8 left block</span>
            </div>
          </div>

          <MuralPeek onOpen={() => openPlates('3')} />

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-6">
              <InscriptionPanel
                inscription={INSCRIPTIONS[0]}
                label="Inscription I"
                unlocked
                mode={mode}
                assignments={assignments}
                resolvedIds={resolvedByInscription['counting-key']}
                sentenceCounts={readCounts?.sentences}
                blockCount={
                  readCounts
                    ? (readCounts.inscriptions['counting-key'] ?? 0)
                    : undefined
                }
                onGlyphClick={(id) => {
                  setActiveInscription('counting-key')
                  setActiveGlyph(id)
                }}
                onType={typeGlyph}
                onOpenPlates={() => openPlates('3')}
              />

              <InscriptionPanel
                inscription={INSCRIPTIONS[1]}
                label="Inscription II"
                unlocked
                mode={mode}
                assignments={assignments}
                resolvedIds={resolvedByInscription['left-inscription']}
                sentenceCounts={readCounts?.sentences}
                blockCount={
                  readCounts
                    ? (readCounts.inscriptions['left-inscription'] ?? 0)
                    : undefined
                }
                onGlyphClick={(id) => {
                  setActiveInscription('left-inscription')
                  setActiveGlyph(id)
                }}
                onType={typeGlyph}
                onOpenPlates={() => openPlates('7')}
              />
            </div>

            <aside className="min-w-0 space-y-4 lg:sticky lg:top-20 lg:self-start">
              <MuralCard onOpen={() => openPlates('3')} />

              {mode === 'guided' ? (
                <section className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.03] p-5">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-amber-400" />
                    <h2 className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-400">
                      Evidence
                    </h2>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-gray-300">
                    {nudge ??
                      (keyResolved
                        ? 'The left block reuses signs from the counting key. A meaning stays the same wherever the glyph appears.'
                        : 'Count the arms, legs and spider legs in the mural. One numeral fills every row that shares a sign.')}
                  </p>
                  <button
                    type="button"
                    onClick={() => openPlates(nudge?.includes('compass') ? '7' : '3')}
                    className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-500/30 px-3.5 py-2 text-xs text-amber-200 transition-colors hover:bg-amber-500/10"
                  >
                    <Images className="h-3.5 w-3.5" /> Cross-check the plates
                  </button>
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

              <section className="rounded-2xl border border-white/10 bg-zinc-950/60 p-5">
                <div className="flex items-center gap-2">
                  <Info className="h-4 w-4 text-amber-400/80" />
                  <h2 className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-400/80">
                    Solve log
                  </h2>
                </div>
                <ul className="mt-3 space-y-2 text-xs text-stone-400">
                  <li className="flex items-center gap-2">
                    <Check className={cn('h-3.5 w-3.5', keyResolved ? 'text-emerald-400' : 'text-stone-600')} />
                    Counting key {keyResolved ? 'solved' : 'in progress'}
                  </li>
                  <li className="flex items-center gap-2">
                    {leftResolved ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-stone-600" />
                    )}
                    Left inscription{' '}
                    {leftResolved ? 'solved' : 'open'}
                  </li>
                </ul>
              </section>
            </aside>
          </div>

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
                      Zone III solved
                    </p>
                    <h2 className="mt-2 font-serif text-2xl text-white sm:text-3xl">
                      The counting wall yields its two inscriptions.
                    </h2>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-400">
                      The bird can make a sound, the person can too, and the fruit
                      cannot. The mural and the script describe the same world.
                    </p>
                    <OthersRead
                      zoneId="3"
                      count={readCounts?.zone}
                      subject="chamber"
                      className="mt-3"
                    />
                  </div>
                  <Link
                    href="/games/exile"
                    className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-amber-400 px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-amber-300"
                  >
                    Return to the map
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          <p className="mt-8 flex items-center gap-2 text-[11px] text-stone-600">
            <Info className="h-3.5 w-3.5" />
            Your reading is saved in this browser. The plaques are traced from
            the Zone III stele. Anonymous progress counts.
          </p>
        </main>

        <div aria-live="polite" className="sr-only">
          {allSolved
            ? 'Zone III solved. Both inscriptions complete.'
            : `${inscriptionsDone} of 2 inscriptions solved. ${totalSolved} of 16 sentences solved.`}
        </div>

        <AnimatePresence>
          {mode === 'guided' && activeGlyph && (
            <Picker
              mode={mode}
              inscriptionId={activeInscription}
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
          initialZoneId={compareZone}
          progress={progress}
          onSwipe={tutorial.notifyPlateSwipe}
          onClose={() => {
            setCompareOpen(false)
            tutorial.onPlatesClose()
          }}
        />

        <ExileGuideSheet
          open={guideOpen}
          onClose={() => setGuideOpen(false)}
          onReplay={() => {
            tutorial.replay()
            router.push('/games/exile')
          }}
        />
      </div>
    </MotionConfig>
  )
}
