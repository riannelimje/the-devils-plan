import React from 'react'
import { cn } from '@/lib/utils'

interface ExilePictographProps {
  id: string
  className?: string
  strokeWidth?: number
}

/**
 * Exile pictographs traced from the Zone 3 rubbing.
 *
 * A bar above a root marks a noun; a dot marks a verb; a slash marks an
 * adjective; function words carry no marker. Shapes follow the stone: for
 * example `can` is two up-arrows, `many` is the wind swirl, and `eat` is a 日
 * whose middle stroke runs out past the frame.
 */
export function ExilePictograph({
  id,
  className,
  strokeWidth = 5.5,
}: ExilePictographProps) {
  const nounBar = (
    <path d="M18 10 H82" strokeWidth={strokeWidth * 0.9} />
  )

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
      {/* person — the plain triangle */}
      {id === 'person' && (
        <>
          {nounBar}
          <path d="M50 24 L84 84 H16 Z" />
        </>
      )}

      {/* bird — diamond head, outspread wings, two legs */}
      {id === 'bird' && (
        <>
          {nounBar}
          <path
            d="M50 22 L65 38 L50 54 L35 38 Z"
            fill="currentColor"
            stroke="none"
          />
          <path d="M14 54 H86" />
          <path d="M22 54 V74 M40 54 V88 M60 54 V88 M78 54 V74" />
          <path d="M16 74 H28 M34 88 H46 M54 88 H66 M72 74 H84" />
        </>
      )}

      {/* cow — horned head with snout and eyes */}
      {id === 'cow' && (
        <>
          {nounBar}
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
          {nounBar}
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

      {/* snake — noun bar, horizontal S, diamond head */}
      {id === 'snake' && (
        <>
          {nounBar}
          <path d="M28 56 Q42 36 56 56 Q68 74 78 56" />
          <path d="M78 44 L90 56 L78 68 L66 56 Z" />
        </>
      )}

      {/* head — noun bar over the diamond */}
      {id === 'head' && (
        <>
          {nounBar}
          <path d="M50 30 L70 56 L50 82 L30 56 Z" />
        </>
      )}

      {/* tail — noun bar over the sideways S */}
      {id === 'tail' && (
        <>
          {nounBar}
          <path d="M28 56 Q42 36 56 56 Q68 76 80 56" />
        </>
      )}

      {/* egg — noun bar over an oval with its yolk */}
      {id === 'egg' && (
        <>
          {nounBar}
          <ellipse cx="50" cy="58" rx="19" ry="26" />
          <circle cx="50" cy="58" r="4" fill="currentColor" stroke="none" />
        </>
      )}

      {/* fruit — noun bar over the diamond with a small cup on top */}
      {id === 'fruit' && (
        <>
          {nounBar}
          <path d="M50 40 L72 66 L50 92 L28 66 Z" />
          <path
            d="M38 24 H62 L54 40 H46 Z"
            fill="currentColor"
            stroke="none"
          />
        </>
      )}

      {/* grass — noun marker over two tufts */}
      {id === 'grass' && (
        <>
          {nounBar}
          <path d="M22 80 L38 38 L50 80 M50 80 L64 34 L80 80" />
        </>
      )}

      {/* tree — noun bar over a triangle on a stem */}
      {id === 'tree' && (
        <>
          {nounBar}
          <path d="M50 36 L70 62 H30 Z" />
          <path d="M24 62 H76" />
          <path d="M50 62 V88" />
        </>
      )}

      {/* nest — open-top basket with the nesting mark inside */}
      {id === 'nest' && (
        <>
          {nounBar}
          <path d="M32 40 V82 H68 V40" />
          <path d="M40 58 L50 44 L60 58" />
        </>
      )}

      {/* leg — noun bar over the pi shaped leg with feet out */}
      {id === 'leg' && (
        <>
          {nounBar}
          <path d="M28 30 H72" />
          <path d="M33 30 V78 M33 78 H22" />
          <path d="M67 30 V78 M67 78 H78" />
        </>
      )}

      {/* arm — a U with flanged top, under the noun bar */}
      {id === 'arm' && (
        <>
          {nounBar}
          <path d="M22 36 H40 V78 H60 V36 H78" />
        </>
      )}

      {/* has — verb dot over two counting strokes */}
      {id === 'has' && (
        <>
          <circle cx="50" cy="12" r="5" fill="currentColor" stroke="none" />
          <path d="M40 34 V82 M60 34 V82" />
        </>
      )}

      {/* eat — verb dot over a 日 with the middle stroke extended */}
      {id === 'eat' && (
        <>
          <circle cx="50" cy="12" r="5" fill="currentColor" stroke="none" />
          <rect x="32" y="36" width="36" height="42" />
          <path d="M24 57 H76" />
        </>
      )}

      {/* eats — POC vessel glyph, kept for the frozen prototype */}
      {id === 'eats' && (
        <>
          <circle cx="50" cy="12" r="5" fill="currentColor" stroke="none" />
          <rect x="30" y="32" width="40" height="40" rx="4" />
          <path d="M38 44 H62 M38 54 H62 M38 64 H62" />
          <path d="M30 52 H20 M70 52 H80" />
        </>
      )}

      {/* sound — verb dot, flanged box, down arrow inside */}
      {id === 'sound' && (
        <>
          <circle cx="50" cy="12" r="5" fill="currentColor" stroke="none" />
          <rect x="32" y="32" width="36" height="44" rx="2" />
          <path d="M20 34 L50 60 L80 34" />
        </>
      )}

      {/* make — verb dot, tilted hammer head, handle, ground line */}
      {id === 'make' && (
        <>
          <circle cx="50" cy="12" r="5" fill="currentColor" stroke="none" />
          <path d="M36 36 L62 30 L70 66 L44 72 Z" />
          <path d="M36 54 L20 62" />
          <path d="M24 84 H76" />
        </>
      )}

      {/* can — a large chevron above a smaller one */}
      {id === 'can' && (
        <>
          <path d="M28 52 L50 20 L72 52" />
          <path d="M36 84 L50 58 L64 84" />
        </>
      )}

      {/* not — verb dot, crossed uprights, diagonal stroke */}
      {id === 'not' && (
        <>
          <circle cx="50" cy="12" r="5" fill="currentColor" stroke="none" />
          <path d="M34 34 V84 M66 34 V84" />
          <path d="M26 78 L74 36" />
        </>
      )}

      {/* with — an S rotated ninety degrees */}
      {id === 'with' && (
        <path d="M22 50 C22 28 46 28 50 50 C54 72 78 72 78 50" />
      )}

      {/* and — the unmarked chevron */}
      {id === 'and' && <path d="M28 62 L50 28 L72 62" />}

      {/* many — the wind swirl */}
      {id === 'many' && (
        <path d="M34 34 Q54 22 70 38 Q78 56 58 64 Q40 70 38 54 Q38 42 50 42" />
      )}

      {/* become — verb dot, two uprights, arrow between them */}
      {id === 'become' && (
        <>
          <circle cx="50" cy="12" r="5" fill="currentColor" stroke="none" />
          <path d="M34 34 V82 M66 34 V82" />
          <path d="M42 56 H60 M54 50 L60 56 L54 62" />
        </>
      )}

      {/* small — rising tone over an open-top box with a dot */}
      {id === 'small' && (
        <>
          <path d="M32 32 L60 18" />
          <path d="M32 44 V80 H68 V44" />
          <circle cx="50" cy="62" r="4" fill="currentColor" stroke="none" />
        </>
      )}

      {/* big — rising tone over an open-top box with a large circle */}
      {id === 'big' && (
        <>
          <path d="M32 32 L60 18" />
          <path d="M32 44 V80 H68 V44" />
          <circle cx="50" cy="62" r="10" />
        </>
      )}

      {/* kill — verb dot over crossed A-frame */}
      {id === 'kill' && (
        <>
          <circle cx="50" cy="12" r="5" fill="currentColor" stroke="none" />
          <path d="M50 28 L24 84 M50 28 L76 84 M20 62 H80" />
        </>
      )}

      {/* together — falling tone over two crossed spears */}
      {id === 'together' && (
        <>
          <path d="M62 16 L78 28" />
          <path d="M26 78 L72 32 M74 78 L28 32" />
          <path d="M58 32 H72 V46 M42 32 H28 V46" />
        </>
      )}

      {/* human — rising tone over person triangle (possessive/adjectival) */}
      {id === 'human' && (
        <>
          <path d="M32 28 L60 14" />
          <path d="M50 32 L80 84 H20 Z" />
        </>
      )}

      {/* hole — noun bar over concentric circles */}
      {id === 'hole' && (
        <>
          {nounBar}
          <circle cx="50" cy="56" r="24" />
          <circle cx="50" cy="56" r="10" />
        </>
      )}

      {/* or — unmarked downward V chevron */}
      {id === 'or' && <path d="M28 34 L50 68 L72 34" />}

      {/* front — rising tone over top-half-shaded diamond */}
      {id === 'front' && (
        <>
          <path d="M32 26 L60 12" />
          <path d="M50 32 L76 60 L50 88 L24 60 Z" />
          <path
            d="M50 32 L76 60 H24 Z"
            fill="currentColor"
            stroke="none"
          />
        </>
      )}

      {/* left — rising tone over left-half-shaded diamond */}
      {id === 'left' && (
        <>
          <path d="M32 26 L60 12" />
          <path d="M50 32 L76 60 L50 88 L24 60 Z" />
          <path
            d="M50 32 V88 L24 60 Z"
            fill="currentColor"
            stroke="none"
          />
        </>
      )}

      {/* right — rising tone over right-half-shaded diamond */}
      {id === 'right' && (
        <>
          <path d="M32 26 L60 12" />
          <path d="M50 32 L76 60 L50 88 L24 60 Z" />
          <path
            d="M50 32 L76 60 L50 88 Z"
            fill="currentColor"
            stroke="none"
          />
        </>
      )}

      {/* see — verb dot over left-pointing angle with inner iris curve */}
      {id === 'see' && (
        <>
          <circle cx="50" cy="12" r="5" fill="currentColor" stroke="none" />
          <path d="M74 34 L26 58 L74 82" />
          <path d="M68 38 Q82 58 68 78" />
          <path d="M54 46 Q64 58 54 70" />
        </>
      )}

      {/* hear — verb dot over curved ear-helix around inner dot */}
      {id === 'hear' && (
        <>
          <circle cx="50" cy="12" r="5" fill="currentColor" stroke="none" />
          <path d="M36 42 C36 28 68 28 68 48 C68 62 54 66 54 76 C54 84 44 86 38 80" />
          <circle cx="50" cy="50" r="4.5" fill="currentColor" stroke="none" />
        </>
      )}

      {/* black — rising tone over trapezoid charcoal root and two colour dots */}
      {id === 'black' && (
        <>
          <path d="M32 24 L60 10" />
          <path d="M34 38 H66 L76 66 H24 Z" />
          <circle cx="40" cy="82" r="4.5" fill="currentColor" stroke="none" />
          <circle cx="60" cy="82" r="4.5" fill="currentColor" stroke="none" />
        </>
      )}

      {/* dead — rising tone over crossed A-frame */}
      {id === 'dead' && (
        <>
          <path d="M32 24 L60 10" />
          <path d="M50 32 L24 86 M50 32 L76 86 M20 64 H80" />
        </>
      )}
    </svg>
  )
}
