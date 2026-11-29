'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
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

type Door = 'red' | 'blue'
type Scene = 'intro' | 'doors'

interface ExilePrologueProps {
  /** Entering the red door reveals the Exile map. */
  onEnter: () => void
  /** Leaving through the blue door returns to the Season 3 hub. */
  onLeave: () => void
  /** Persist the choice before the transition finishes. */
  onDoorChoice: () => void
  /** Skip the cinematic and reveal the Exile map directly. */
  onSkip: () => void
  replay?: boolean
}

export function ExilePrologue({
  onEnter,
  onLeave,
  onDoorChoice,
  onSkip,
  replay,
}: ExilePrologueProps) {
  const reduceMotion = useReducedMotion()
  const [scene, setScene] = useState<Scene>('intro')
  const [chosenDoor, setChosenDoor] = useState<Door | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const blueDoorRef = useRef<HTMLButtonElement>(null)
  const redDoorRef = useRef<HTMLButtonElement>(null)
  const skipRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    skipRef.current?.focus()

    // Warm the floor image while the player reads the title.
    const floor = new window.Image()
    floor.src = '/images/exile/exile-full-hieroplyphs.webp'

    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  useEffect(() => {
    if (scene !== 'doors') {
      skipRef.current?.focus()
      return
    }

    // The new scene mounts after the intro's exit animation finishes.
    const timeout = window.setTimeout(
      () => blueDoorRef.current?.focus(),
      reduceMotion ? 0 : 500
    )
    return () => window.clearTimeout(timeout)
  }, [scene, reduceMotion])

  useEffect(() => {
    if (chosenDoor) skipRef.current?.focus()
  }, [chosenDoor])

  useEffect(() => {
    if (!chosenDoor || reduceMotion) return

    const timeout = window.setTimeout(() => {
      if (chosenDoor === 'red') onEnter()
      else onLeave()
    }, 760)

    return () => window.clearTimeout(timeout)
  }, [chosenDoor, onEnter, onLeave, reduceMotion])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onSkip()
        return
      }

      if (event.key !== 'Tab') return
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      )
      if (!focusable?.length) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onSkip])

  const reveal = (delay: number) =>
    reduceMotion
      ? { initial: { opacity: 1 }, animate: { opacity: 1 } }
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
        }

  function chooseDoor(door: Door) {
    if (chosenDoor) return
    onDoorChoice()
    if (reduceMotion) {
      if (door === 'red') onEnter()
      else onLeave()
      return
    }
    setChosenDoor(door)
  }

  const skipLabel = scene === 'doors' ? (replay ? 'Close prologue' : 'Skip to map') : replay ? 'Close prologue' : 'Skip prologue'

  return (
    <motion.div
      ref={dialogRef}
      className="fixed inset-0 z-[100] overflow-x-hidden overflow-y-auto bg-[#050505]"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      role="dialog"
      aria-modal="true"
      aria-label="The Exile prologue"
    >
      {/* Warm room light in the opening scene; split red and blue light at the choice. */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 55% at 50% 46%, rgba(245,181,68,0.10), transparent 70%), radial-gradient(80% 80% at 50% 50%, rgba(120,20,20,0.10), transparent 75%)',
        }}
      />
      <motion.div
        className="pointer-events-none absolute inset-0"
        animate={{ opacity: scene === 'doors' ? 1 : 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.8 }}
        style={{
          background:
            'radial-gradient(40% 60% at 23% 53%, rgba(185,28,28,0.18), transparent 78%), radial-gradient(40% 60% at 77% 53%, rgba(37,99,235,0.19), transparent 78%)',
        }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-center bg-cover"
        animate={{ opacity: chosenDoor === 'red' ? 0.88 : 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.55 }}
        style={{
          backgroundImage:
            'linear-gradient(rgba(5,5,5,0.48), rgba(5,5,5,0.76)), url("/images/exile/exile-full-hieroplyphs.webp")',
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

      {/* Red seam from the original prologue. */}
      <motion.div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[46vh] w-px -translate-x-1/2 -translate-y-1/2 bg-gradient-to-b from-transparent via-red-500 to-transparent"
        initial={reduceMotion ? { opacity: 0.35 } : { opacity: 0, scaleY: 0.2 }}
        animate={
          reduceMotion
            ? { opacity: 0.35 }
            : scene === 'intro'
              ? { opacity: [0, 0.9, 0.45, 1, 0.55], scaleY: [0.2, 1, 0.94, 1, 0.98] }
              : { opacity: 0.2, scaleY: 1 }
        }
        transition={{ duration: 3.6, delay: scene === 'intro' ? 0.3 : 0, ease: 'easeInOut' }}
        style={{ boxShadow: '0 0 24px 1px rgba(220,38,38,0.55)' }}
      />

      <main className="relative z-10 mx-auto flex min-h-full w-full max-w-2xl flex-col justify-center px-5 pt-14 pb-28 text-center sm:px-6 sm:pt-20">
        <AnimatePresence mode="wait" initial={false}>
          {scene === 'intro' ? (
            <motion.div
              key="intro"
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
              transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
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
                  id="exile-prologue-title"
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
                    onClick={() => setScene('doors')}
                    className="group inline-flex items-center gap-3 rounded-full bg-amber-400 px-7 py-3 text-sm font-semibold text-black transition-colors hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                  >
                    Choose your door
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stone-600">
                    Zone III · The Counting Wall is open
                  </p>
                </motion.div>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="doors"
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 1.01 }}
              transition={{ duration: reduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
              aria-labelledby="door-choice-title"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.38em] text-stone-500">
                The inscription
              </p>
              <div className="mx-auto mt-4 max-w-lg space-y-2 text-left font-serif text-[13px] leading-relaxed text-stone-300 sm:space-y-2.5 sm:text-sm">
                <p>If you open the blue door, your journey stops here and you return to your daily life.</p>
                <p>If you open the red door, you will be transported to the place of exile.</p>
                <p>You are given another chance to return to the game from the place of exile.</p>
                <p>This opportunity will require you to have patience to endure long adversity and God-given genius.</p>
              </div>
              <h1
                id="door-choice-title"
                className="mt-4 font-serif text-2xl text-stone-100 sm:mt-5 sm:text-4xl"
              >
                Which of the two doors will you choose?
              </h1>

              <div className="mx-auto mt-7 grid w-full max-w-md grid-cols-2 gap-3 sm:gap-5">
                <motion.button
                  ref={blueDoorRef}
                  type="button"
                  disabled={Boolean(chosenDoor)}
                  onClick={() => chooseDoor('blue')}
                  animate={{ opacity: chosenDoor && chosenDoor !== 'blue' ? 0.42 : 1 }}
                  transition={{ duration: reduceMotion ? 0 : 0.25 }}
                  className="group relative flex aspect-[4/5] min-h-44 w-full flex-col items-center justify-end overflow-hidden rounded-t-[48%] border border-blue-500/35 bg-gradient-to-b from-blue-950/50 via-[#09101a] to-black px-2.5 pb-4 pt-8 text-center transition-colors hover:border-blue-300/75 hover:from-blue-900/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505] disabled:cursor-wait sm:px-4 sm:pb-5"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-2 top-3 bottom-3 rounded-t-[48%] border border-blue-300/20 bg-gradient-to-b from-blue-400/[0.08] to-transparent"
                  />
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-4 top-5 bottom-12 rounded-t-[48%] border border-blue-300/35 bg-gradient-to-b from-blue-400/20 via-blue-950/20 to-black/80 shadow-[0_0_35px_rgba(37,99,235,0.16)]"
                    style={{ transformOrigin: 'right center', transformStyle: 'preserve-3d' }}
                    animate={{ rotateY: chosenDoor === 'blue' ? 72 : 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <span className="absolute left-2 top-1/2 h-2 w-2 rounded-full bg-blue-100/80 shadow-[0_0_12px_rgba(147,197,253,0.8)]" />
                  </motion.span>
                  <span className="relative z-10">
                    <span className="block font-mono text-[9px] uppercase tracking-[0.22em] text-blue-200/85 sm:text-[10px]">
                      Blue door
                    </span>
                    <span className="mt-1 block font-serif text-sm leading-tight text-stone-100 sm:text-lg">
                      Return to Season 3
                    </span>
                    <span className="mt-1 block text-[10px] leading-snug text-stone-400 sm:text-xs">
                      Return to your daily life.
                    </span>
                  </span>
                </motion.button>

                <motion.button
                  ref={redDoorRef}
                  type="button"
                  disabled={Boolean(chosenDoor)}
                  onClick={() => chooseDoor('red')}
                  animate={{ opacity: chosenDoor && chosenDoor !== 'red' ? 0.42 : 1 }}
                  transition={{ duration: reduceMotion ? 0 : 0.25 }}
                  className="group relative flex aspect-[4/5] min-h-44 w-full flex-col items-center justify-end overflow-hidden rounded-t-[48%] border border-red-500/35 bg-gradient-to-b from-red-950/50 via-[#17090b] to-black px-2.5 pb-4 pt-8 text-center transition-colors hover:border-red-400/75 hover:from-red-900/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505] disabled:cursor-wait sm:px-4 sm:pb-5"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-2 top-3 bottom-3 rounded-t-[48%] border border-red-300/20 bg-gradient-to-b from-red-500/[0.08] to-transparent"
                  />
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-4 top-5 bottom-12 rounded-t-[48%] border border-red-400/35 bg-gradient-to-b from-red-500/20 via-red-950/20 to-black/80 shadow-[0_0_35px_rgba(220,38,38,0.16)]"
                    style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
                    animate={{ rotateY: chosenDoor === 'red' ? -72 : 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <span className="absolute right-2 top-1/2 h-2 w-2 rounded-full bg-red-200/80 shadow-[0_0_12px_rgba(252,165,165,0.8)]" />
                  </motion.span>
                  <span className="relative z-10">
                    <span className="block font-mono text-[9px] uppercase tracking-[0.22em] text-red-300/85 sm:text-[10px]">
                      Red door
                    </span>
                    <span className="mt-1 block font-serif text-sm leading-tight text-stone-100 sm:text-lg">
                      Enter the Exile
                    </span>
                    <span className="mt-1 block text-[10px] leading-snug text-stone-400 sm:text-xs">
                      Face the Exile. Find a way back.
                    </span>
                  </span>
                </motion.button>
              </div>

              {chosenDoor && (
                <p role="status" className="mt-3 font-serif text-sm italic text-stone-400">
                  {chosenDoor === 'red' ? 'The red door opens.' : 'The blue door leads you home.'}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Always available, including while the second scene is playing. */}
      <motion.button
        ref={skipRef}
        type="button"
        onClick={onSkip}
        className="fixed bottom-6 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/75 px-3 py-1.5 text-xs text-stone-400 transition-colors hover:text-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60"
      >
        <SkipForward className="h-3 w-3" />
        {skipLabel}
      </motion.button>
    </motion.div>
  )
}
