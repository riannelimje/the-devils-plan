import React from 'react'
import { cn } from '@/lib/utils'

interface ExilePictographProps {
  id: string
  className?: string
  strokeWidth?: number
}

/**
 * Exile pictographs, traced from the Zone 3 stele.
 *
 * Each sign keeps the part-of-speech marker that is engraved above it in the
 * real script: a horizontal bar for nouns, a dot for verbs. The numerals live
 * in `components/ExileGlyph.tsx`.
 */
export function ExilePictograph({
  id,
  className,
  strokeWidth = 5.5,
}: ExilePictographProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('shrink-0', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* person — the plain triangle sign */}
      {id === 'person' && (
        <>
          <path d="M18 10 H82" strokeWidth={strokeWidth * 0.9} />
          <path d="M50 24 L84 84 H16 Z" />
        </>
      )}

      {/* bird — diamond head, outspread wings, two legs */}
      {id === 'bird' && (
        <>
          <path d="M18 10 H82" strokeWidth={strokeWidth * 0.9} />
          <path
            d="M50 22 L65 38 L50 54 L35 38 Z"
            fill="currentColor"
            stroke="none"
          />
          <path d="M14 54 H86" />
          <path d="M28 54 V76 M50 54 V88 M72 54 V76" />
          <path d="M22 76 H34 M66 76 H78" />
        </>
      )}

      {/* cow — horned head with snout and eyes */}
      {id === 'cow' && (
        <>
          <path d="M18 10 H82" strokeWidth={strokeWidth * 0.9} />
          <path d="M30 36 Q18 20 10 32" />
          <path d="M70 36 Q82 20 90 32" />
          <path d="M28 36 Q50 24 72 36 L72 60 Q72 84 50 84 Q28 84 28 60 Z" />
          <circle cx="40" cy="52" r="2.8" fill="currentColor" stroke="none" />
          <circle cx="60" cy="52" r="2.8" fill="currentColor" stroke="none" />
          <path d="M38 68 Q50 62 62 68 Q62 80 50 80 Q38 80 38 68 Z" />
          <circle cx="45" cy="72" r="1.8" fill="currentColor" stroke="none" />
          <circle cx="55" cy="72" r="1.8" fill="currentColor" stroke="none" />
        </>
      )}

      {/* spider — body, eyes, eight legs */}
      {id === 'spider' && (
        <>
          <path d="M18 10 H82" strokeWidth={strokeWidth * 0.9} />
          <circle cx="50" cy="58" r="12" />
          <circle cx="45" cy="55" r="2" fill="currentColor" stroke="none" />
          <circle cx="55" cy="55" r="2" fill="currentColor" stroke="none" />
          <path d="M41 49 L24 34 L12 40" />
          <path d="M39 57 L18 53 L6 62" />
          <path d="M41 66 L24 76 L16 90" />
          <path d="M45 70 L39 88 L45 95" />
          <path d="M59 49 L76 34 L88 40" />
          <path d="M61 57 L82 53 L94 62" />
          <path d="M59 66 L76 76 L84 90" />
          <path d="M55 70 L61 88 L55 95" />
        </>
      )}

      {/* leg — the two-legged pi sign */}
      {id === 'leg' && (
        <>
          <path d="M18 10 H82" strokeWidth={strokeWidth * 0.9} />
          <path d="M28 30 H72" />
          <path d="M33 30 V78 M67 30 V78" />
          <path d="M33 78 H22 M67 78 H78" />
        </>
      )}

      {/* arm — squared U with the small hand-hook at the top right */}
      {id === 'arm' && (
        <>
          <path d="M18 10 H82" strokeWidth={strokeWidth * 0.9} />
          <path d="M30 30 V76 H70 V30" />
          <path d="M70 30 H80" />
        </>
      )}

      {/* has — verb marker over three counting strokes */}
      {id === 'has' && (
        <>
          <circle cx="50" cy="12" r="5" fill="currentColor" stroke="none" />
          <path d="M34 36 V82 M50 36 V82 M66 36 V82" />
        </>
      )}

      {/* eats — verb marker over a lined vessel */}
      {id === 'eats' && (
        <>
          <circle cx="50" cy="12" r="5" fill="currentColor" stroke="none" />
          <rect x="30" y="32" width="40" height="40" rx="4" />
          <path d="M38 44 H62 M38 54 H62 M38 64 H62" />
          <path d="M30 52 H20 M70 52 H80" />
        </>
      )}
    </svg>
  )
}
