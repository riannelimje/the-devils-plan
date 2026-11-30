'use client'

import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Compass, Images, PenLine, RotateCcw, X } from 'lucide-react'

interface ExileGuideSheetProps {
  open: boolean
  onClose: () => void
  onReplay: () => void
}

const GUIDE = [
  {
    icon: Compass,
    label: 'The floor',
    text: 'Numbered seals are chambers. The blank panel is not a chamber.',
  },
  {
    icon: Images,
    label: 'The plates',
    text: 'Drag the rubbing left or right. The same sign repeats across chambers.',
  },
  {
    icon: PenLine,
    label: 'Your mark',
    text: 'Type a meaning under each sign. A row resolves only when every sign is right.',
  },
  {
    icon: RotateCcw,
    label: 'Your pace',
    text: 'Progress is saved in this browser. Reset clears it for a fresh read.',
  },
]

export function ExileGuideSheet({
  open,
  onClose,
  onReplay,
}: ExileGuideSheetProps) {
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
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
          className="fixed inset-0 z-[90] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Exile field guide"
        >
          <motion.div
            className="w-full max-w-md overflow-hidden rounded-t-3xl border border-white/10 bg-[#0a0a0b] shadow-2xl sm:rounded-[26px]"
            initial={{ y: 30, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 340, damping: 32 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] p-6">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-amber-400/80">
                  The scribe&apos;s note
                </p>
                <h2 className="mt-2 font-serif text-2xl text-stone-100">
                  Field guide
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close field guide"
                className="rounded-full border border-white/10 p-2 text-stone-500 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1 p-4">
              {GUIDE.map((item, index) => (
                <div
                  key={item.label}
                  className="flex gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-white/[0.02]"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-400/25 bg-amber-400/[0.06] text-amber-300">
                    <item.icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-stone-500">
                      {String(index + 1).padStart(2, '0')} · {item.label}
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-stone-300">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-white/[0.07] p-5">
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onReplay()
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-amber-400 px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0b]"
              >
                <RotateCcw className="h-4 w-4" />
                Replay the tour
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
