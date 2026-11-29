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
          <path d="M30 54 V78 M64 54 V78" />
          <path d="M22 78 H38 M56 78 H72" />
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

      {/* arm — noun bar over a squared arch with inward hooks */}
      {id === 'arm' && (
        <>
          <path d="M18 10 H82" strokeWidth={strokeWidth * 0.9} />
          <path d="M26 28 H74 M30 28 V72 H42 M70 28 V72 H58" />
        </>
      )}

      {/* has — verb dot over two counting strokes */}
      {id === 'has' && (
        <>
          <circle cx="50" cy="12" r="5" fill="currentColor" stroke="none" />
          <path d="M40 34 V82 M60 34 V82" />
        </>
      )}

      {/* eats — verb marker over a lined vessel (POC) */}
      {id === 'eats' && (
        <>
          <circle cx="50" cy="12" r="5" fill="currentColor" stroke="none" />
          <rect x="30" y="32" width="40" height="40" rx="4" />
          <path d="M38 44 H62 M38 54 H62 M38 64 H62" />
          <path d="M30 52 H20 M70 52 H80" />
        </>
      )}

      {/* can — the unmarked chevron auxiliary */}
      {id === 'can' && <path d="M26 62 L50 28 L74 62" />}

      {/* sound — verb marker over a sounding vessel */}
      {id === 'sound' && (
        <>
          <circle cx="50" cy="12" r="5" fill="currentColor" stroke="none" />
          <rect x="32" y="32" width="36" height="44" rx="3" />
          <path d="M42 46 H58 M42 58 H58" />
        </>
      )}

      {/* not — the negation spiral */}
      {id === 'not' && (
        <path d="M34 30 Q54 20 70 34 Q76 52 58 60 Q40 64 38 50 Q38 38 50 38 Q60 38 60 48" />
      )}

      {/* fruit — noun marker over a round fruit on a stem */}
      {id === 'fruit' && (
        <>
          <path d="M18 12 H82" strokeWidth={strokeWidth * 0.9} />
          <circle cx="50" cy="58" r="18" />
          <path d="M50 40 V28 M50 28 Q62 24 66 32" />
        </>
      )}

      {/* grass — noun marker over two tufts */}
      {id === 'grass' && (
        <>
          <path d="M18 12 H82" strokeWidth={strokeWidth * 0.9} />
          <path d="M22 80 L38 38 L50 80 M50 80 L64 34 L80 80" />
        </>
      )}

      {/* tree — noun marker over a trunk and branches */}
      {id === 'tree' && (
        <>
          <path d="M18 12 H82" strokeWidth={strokeWidth * 0.9} />
          <path d="M50 84 V42 M50 50 L26 26 M50 50 L74 26 M50 66 L32 50 M50 66 L68 50" />
        </>
      )}

      {/* nest — noun marker over a woven bowl */}
      {id === 'nest' && (
        <>
          <path d="M18 12 H82" strokeWidth={strokeWidth * 0.9} />
          <path d="M26 50 Q50 82 74 50 M26 50 H74" />
          <path d="M38 62 L44 50 M50 66 V50 M62 62 L56 50" />
        </>
      )}

      {/* snake — noun marker over a coiled snake */}
      {id === 'snake' && (
        <>
          <path d="M18 12 H82" strokeWidth={strokeWidth * 0.9} />
          <path d="M64 28 Q44 22 44 40 Q44 54 60 56 Q76 58 76 72 Q76 84 56 84" />
          <circle cx="66" cy="28" r="3" fill="currentColor" stroke="none" />
        </>
      )}

      {/* eat — verb marker over an open mouth */}
      {id === 'eat' && (
        <>
          <circle cx="50" cy="12" r="5" fill="currentColor" stroke="none" />
          <path d="M26 40 Q50 22 74 40 Q50 78 26 40 Z" />
          <path d="M38 44 L42 54 M50 44 V56 M62 44 L58 54" />
        </>
      )}

      {/* make — verb marker over a shaping tool */}
      {id === 'make' && (
        <>
          <circle cx="50" cy="12" r="5" fill="currentColor" stroke="none" />
          <path d="M26 72 L50 32 L74 72 M38 56 H62" />
        </>
      )}

      {/* with — the unmarked instrument zigzag */}
      {id === 'with' && <path d="M24 32 H44 L32 72 H76" />}

      {/* and — the unmarked chevron, shared with "can" */}
      {id === 'and' && <path d="M28 62 L50 28 L72 62" />}

      {/* head — noun bar over the diamond head */}
      {id === 'head' && (
        <>
          <path d="M18 12 H82" strokeWidth={strokeWidth * 0.9} />
          <path d="M50 30 L70 56 L50 82 L30 56 Z" />
        </>
      )}

      {/* tail — the plain spiral */}
      {id === 'tail' && (
        <path d="M34 34 Q54 22 70 38 Q78 56 58 64 Q40 70 38 54 Q38 42 50 42" />
      )}

      {/* egg — noun bar over an oval with its yolk */}
      {id === 'egg' && (
        <>
          <path d="M18 12 H82" strokeWidth={strokeWidth * 0.9} />
          <ellipse cx="50" cy="58" rx="19" ry="26" />
          <circle cx="50" cy="58" r="4" fill="currentColor" stroke="none" />
        </>
      )}

      {/* plural — the six-rayed marker */}
      {id === 'plural' && (
        <path d="M50 28 V72 M31 39 L69 61 M69 39 L31 61" />
      )}

      {/* become — the unmarked arrow */}
      {id === 'become' && (
        <path d="M24 52 H74 M60 38 L74 52 L60 66" />
      )}

      {/* small — noun bar over a small enclosed mark */}
      {id === 'small' && (
        <>
          <path d="M18 12 H82" strokeWidth={strokeWidth * 0.9} />
          <rect x="34" y="34" width="32" height="32" rx="3" />
          <circle cx="50" cy="50" r="4" fill="currentColor" stroke="none" />
        </>
      )}
    </svg>
  )
}
