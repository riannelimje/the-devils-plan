'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Check, Hand } from 'lucide-react'

import { cn } from '@/lib/utils'
import type { TutorialStep } from './ExileTutorialProvider'

interface ExileCoachMarkProps {
  step: TutorialStep
  mounted: boolean
  swiped: boolean
  onSkip: () => void
  onContinue: (expected?: TutorialStep) => void
}

const TARGETS: Partial<Record<TutorialStep, string>> = {
  'map-seal': '[data-tutorial="map-seal"]',
  'sheet-enter': '[data-tutorial="sheet-enter"]',
  'zone-plates': '[data-tutorial="zone-plates"]',
  'zone-input': '[data-tutorial="zone-input"]',
}

const COPY: Record<
  Exclude<TutorialStep, 'off' | 'done' | 'plates-swipe'>,
  { eyebrow: string; title: string; body: string; index: number }
> = {
  'map-seal': {
    eyebrow: 'I · The floor',
    title: 'Find the pulse.',
    body: 'One seal is awake. Touch it.',
    index: 1,
  },
  'sheet-enter': {
    eyebrow: 'II · The ledger',
    title: 'The ledger remembers.',
    body: 'It says what is cut and what is still stone. Go inside.',
    index: 2,
  },
  'zone-plates': {
    eyebrow: 'III · The key',
    title: 'The picture is the key.',
    body: 'Open the plates. The mural and the script say the same thing.',
    index: 3,
  },
  'zone-input': {
    eyebrow: 'IV · Your mark',
    title: 'Make your mark.',
    body: 'Type what you think the first sign means. The wall answers only when the whole line agrees.',
    index: 4,
  },
}

type Rect = { left: number; top: number; width: number; height: number }

export function ExileCoachMark({
  step,
  mounted,
  swiped,
  onSkip,
  onContinue,
}: ExileCoachMarkProps) {
  const reduceMotion = useReducedMotion()
  const [rect, setRect] = useState<Rect | null>(null)
  const [viewport, setViewport] = useState({ width: 0, height: 0 })

  const selector = TARGETS[step]
  const copy = selector ? COPY[step as keyof typeof COPY] : null

  useEffect(() => {
    if (!mounted || !selector) {
      setRect(null)
      return
    }

    let frame = 0
    let raf = 0
    let disposed = false

    const measure = () => {
      if (disposed) return
      const element = Array.from(
        document.querySelectorAll<HTMLElement>(selector)
      ).find((candidate) => candidate.getBoundingClientRect().width > 0)
      if (!element) {
        if (frame++ < 60) raf = requestAnimationFrame(measure)
        return
      }

      const box = element.getBoundingClientRect()
      setRect({
        left: box.left,
        top: box.top,
        width: box.width,
        height: box.height,
      })
      setViewport({ width: window.innerWidth, height: window.innerHeight })

      if (frame === 0 && !reduceMotion) {
        element.scrollIntoView({ block: 'center', behavior: 'smooth' })
      }
      // Focus real buttons so keyboard players can press Enter on the target.
      // Inputs are deliberately not focused — focusing them completes the step.
      if (step !== 'zone-input' && document.activeElement === document.body) {
        element.focus({ preventScroll: true })
      }
    }

    raf = requestAnimationFrame(measure)
    const onRefresh = () => measure()
    window.addEventListener('resize', onRefresh)
    window.addEventListener('scroll', onRefresh, true)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onRefresh)
      window.removeEventListener('scroll', onRefresh, true)
    }
  }, [mounted, reduceMotion, selector, step])

  if (!mounted || typeof document === 'undefined') return null

  if (step === 'plates-swipe') {
    return createPortal(
      <AnimatePresence>
        <motion.div
          key="plate-hint"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          className="pointer-events-auto fixed bottom-6 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/10 bg-[#0c0c0e]/90 px-4 py-2.5 text-[11px] text-stone-300 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
        >
          {swiped ? (
            <>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-black">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              <span className="font-serif text-sm text-stone-100">
                The picture speaks.
              </span>
            </>
          ) : (
            <>
              <Hand className="h-3.5 w-3.5 text-amber-300" />
              <span>Drag once to compare</span>
              <span className="font-mono text-[9px] uppercase tracking-wider text-stone-600">
                Esc to close
              </span>
              <button
                type="button"
                onClick={onSkip}
                className="ml-1 font-mono text-[9px] uppercase tracking-wider text-stone-500 transition-colors hover:text-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
              >
                Skip
              </button>
            </>
          )}
        </motion.div>
      </AnimatePresence>,
      document.body
    )
  }

  if (!selector || !copy || !rect) return null

  const padding = 10
  const spot: Rect = {
    left: rect.left - padding,
    top: rect.top - padding,
    width: rect.width + padding * 2,
    height: rect.height + padding * 2,
  }

  const isMobile = viewport.width < 640
  const cardWidth = Math.min(340, viewport.width - 32)
  const cardHeight = isMobile ? 210 : 224
  let top = rect.top + rect.height + 18
  if (top + cardHeight > viewport.height - 16) {
    top = Math.max(16, rect.top - cardHeight - 18)
  }
  let left = rect.left + rect.width / 2 - cardWidth / 2
  left = Math.min(Math.max(16, left), Math.max(16, viewport.width - cardWidth - 16))

  function continueTour() {
    const target = selector
      ? document.querySelector<HTMLElement>(selector)
      : null
    if (!target) {
      onContinue()
      return
    }
    if (step === 'zone-input') target.focus()
    else target.click()
  }

  const cardStyle: CSSProperties = isMobile
    ? { left: 16, right: 16, bottom: 16, width: 'auto' }
    : { left, top, width: cardWidth }

  const spring = reduceMotion
    ? { duration: 0.01 }
    : { type: 'spring' as const, stiffness: 320, damping: 30 }

  return createPortal(
    <>
      <motion.div
        key={`spot-${step}`}
        aria-hidden="true"
        className="pointer-events-none fixed z-[70] rounded-[22px]"
        initial={false}
        animate={{
          left: spot.left,
          top: spot.top,
          width: spot.width,
          height: spot.height,
          opacity: 1,
        }}
        transition={spring}
        style={{
          border: '1px solid rgba(245,181,68,0.55)',
          boxShadow:
            '0 0 0 9999px rgba(0,0,0,0.74), 0 0 34px rgba(245,181,68,0.22), inset 0 0 22px rgba(245,181,68,0.06)',
        }}
      />

      {!reduceMotion && (
        <motion.div
          key={`pulse-${step}`}
          aria-hidden="true"
          className="pointer-events-none fixed z-[70] rounded-[22px] border border-amber-300/40"
          initial={{ opacity: 0.7, scale: 1 }}
          animate={{ opacity: [0.7, 0, 0.7], scale: [1, 1.03, 1] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            left: spot.left,
            top: spot.top,
            width: spot.width,
            height: spot.height,
          }}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          role="status"
          aria-live="polite"
          data-tutorial-card
          className="fixed z-[80] overflow-hidden rounded-[22px] border border-white/[0.10] bg-[#0c0c0e]/92 p-5 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
          style={cardStyle}
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          transition={spring}
        >
          <div className="absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/70 to-transparent" />

          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-amber-300/80">
              {copy.eyebrow}
            </p>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {[1, 2, 3, 4].map((dot) => (
                <motion.span
                  key={dot}
                  className={cn(
                    'h-1.5 rounded-full',
                    dot === copy.index
                      ? 'w-4 bg-amber-300'
                      : dot < copy.index
                        ? 'w-1.5 bg-amber-300/60'
                        : 'w-1.5 bg-white/15'
                  )}
                  initial={false}
                  animate={{ scale: dot === copy.index ? 1.15 : 1 }}
                  transition={spring}
                />
              ))}
            </div>
          </div>

          <h3 className="mt-3 font-serif text-[22px] leading-[1.15] text-stone-100">
            {copy.title}
          </h3>
          <p className="mt-2 text-[13px] leading-relaxed text-stone-400">
            {copy.body}
          </p>

          <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
            <button
              type="button"
              onClick={onSkip}
              className="font-mono text-[9px] uppercase tracking-[0.2em] text-stone-500 transition-colors hover:text-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
            >
              Skip tour
            </button>
            <button
              type="button"
              onClick={continueTour}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-amber-200 transition-colors hover:border-amber-300/60 hover:bg-amber-400/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
            >
              Continue
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </>,
    document.body
  )
}
