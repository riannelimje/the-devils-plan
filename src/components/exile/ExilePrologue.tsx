'use client'

import { useEffect } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, SkipForward } from 'lucide-react'

const EMBERS = [
  { left: 8, top: 22, size: 2, delay: 0 },
  { left: 16, top: 68, size: 1, delay: 1.2 },
  { left: 24, top: 38, size: 2, delay: 2.4 },
  { left: 33, top: 82, size: 1, delay: 0.6 },
  { left: 41, top: 16, size: 1, delay: 3.1 },
  { left: 49, top: 60, size: 2, delay: 1.8 },
  { left: 57, top: 30, size: 1, delay: 2.9 },
  { left: 64, top: 74, size: 2, delay: 0.9 },
  { left: 72, top: 20, size: 1, delay: 2.1 },
  { left: 79, top: 54, size: 2, delay: 3.6 },
  { left: 86, top: 34, size: 1, delay: 1.5 },
  { left: 92, top: 78, size: 2, delay: 0.3 },
] as const

interface ExilePrologueProps {
  onEnter: () => void
  onSkip: () => void
  replay?: boolean
}

export function ExilePrologue({ onEnter, onSkip, replay }: ExilePrologueProps) {
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    // Warm the floor image while the player reads the title.
    const floor = new window.Image()
    floor.src = '/images/exile/exile-full-hieroplyphs.webp'

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onSkip()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [onSkip])

  const reveal = (delay: number) =>
    reduceMotion
      ? { initial: { opacity: 1 }, animate: { opacity: 1 } }
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
        }

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#050505]"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      role="dialog"
      aria-modal="true"
      aria-label="The Exile prologue"
    >
      {/* Room light */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 55% at 50% 46%, rgba(245,181,68,0.10), transparent 70%), radial-gradient(80% 80% at 50% 50%, rgba(120,20,20,0.10), transparent 75%)',
        }}
      />

      {/* Embers */}
      {!reduceMotion &&
        EMBERS.map((ember, index) => (
          <motion.span
            key={index}
            className="pointer-events-none absolute rounded-full bg-amber-300/60"
            style={{
              left: `${ember.left}%`,
              top: `${ember.top}%`,
              width: ember.size,
              height: ember.size,
            }}
            animate={{ opacity: [0, 0.8, 0], y: [0, -18, -36] }}
            transition={{
              duration: 7,
              delay: ember.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}

      {/* The seam */}
      <motion.div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[46vh] w-px -translate-x-1/2 -translate-y-1/2 bg-gradient-to-b from-transparent via-red-500 to-transparent"
        initial={reduceMotion ? { opacity: 0.35 } : { opacity: 0, scaleY: 0.2 }}
        animate={
          reduceMotion
            ? { opacity: 0.35 }
            : { opacity: [0, 0.9, 0.45, 1, 0.55], scaleY: [0.2, 1, 0.94, 1, 0.98] }
        }
        transition={{ duration: 3.6, delay: 0.3, ease: 'easeInOut' }}
        style={{ boxShadow: '0 0 24px 1px rgba(220,38,38,0.55)' }}
      />

      <motion.div
        className="relative z-10 mx-auto w-full max-w-2xl px-6 text-center"
        animate={
          reduceMotion
            ? undefined
            : { x: [0, 0, -3, 3, -2, 0], y: [0, 0, 2, -1, 1, 0] }
        }
        transition={{ duration: 0.45, delay: 1.05, times: [0, 0.55, 0.7, 0.82, 0.92, 1] }}
      >
        <motion.p
          {...reveal(0.6)}
          className="font-mono text-[10px] uppercase tracking-[0.42em] text-red-400/80"
        >
          The Devil&apos;s Plan · Season III
        </motion.p>

        <motion.h1
          initial={
            reduceMotion
              ? { opacity: 1, letterSpacing: '0.06em' }
              : { opacity: 0, letterSpacing: '0.32em' }
          }
          animate={{ opacity: 1, letterSpacing: '0.06em' }}
          transition={{ duration: 1.4, delay: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 font-serif text-5xl font-normal text-stone-100 sm:text-7xl"
        >
          The Exile
        </motion.h1>

        <motion.p
          {...reveal(1.7)}
          className="mt-4 font-mono text-[10px] uppercase tracking-[0.3em] text-amber-400/80"
        >
          Decrypt the Hieroglyphs
        </motion.p>

        <div className="mx-auto mt-9 max-w-md space-y-3">
          <motion.p
            {...reveal(1.8)}
            className="font-serif text-lg leading-relaxed text-stone-300 sm:text-xl"
          >
            You have been banished to the Exile.
          </motion.p>
          <motion.p
            {...reveal(2.3)}
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-stone-500"
          >
            Six days. Fourteen chambers. One door.
          </motion.p>
          <motion.p
            {...reveal(2.8)}
            className="font-serif text-base italic leading-relaxed text-stone-400"
          >
            The floor is a language. The mural is its key.
          </motion.p>
        </div>

        <motion.div {...reveal(3.2)} className="mt-10 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={onEnter}
            className="group inline-flex items-center gap-3 rounded-full bg-amber-400 px-7 py-3 text-sm font-semibold text-black transition-colors hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            Enter the Exile
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stone-600">
            Zone III · The Counting Wall is open
          </p>
        </motion.div>
      </motion.div>

      {/* Always available, from the first frame. */}
      <motion.button
        type="button"
        onClick={onSkip}
        initial={{ opacity: reduceMotion ? 1 : 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.4 }}
        className="absolute bottom-6 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-stone-500 transition-colors hover:text-stone-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60"
      >
        <SkipForward className="h-3 w-3" />
        {replay ? 'Close prologue' : 'Skip prologue'}
      </motion.button>
    </motion.div>
  )
}
