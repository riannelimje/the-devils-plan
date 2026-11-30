'use client'

/**
 * Exile first-run onboarding.
 *
 * A pull-revelation coach mark: one spotlight at a time, anchored to a real
 * control. Steps complete when the player performs the real action, never on
 * a fake "Next". Skip and Esc are always available, and the tour can be
 * replayed from the `?` button in either header.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import { ExileCoachMark } from '@/components/exile/ExileCoachMark'
import { trackExileEvent } from '@/lib/exile/telemetry'

const STORAGE_KEY = 'the-devils-plan:exile:tutorial:v1'

export type TutorialStep =
  | 'off'
  | 'map-seal'
  | 'sheet-enter'
  | 'zone-plates'
  | 'plates-swipe'
  | 'zone-input'
  | 'done'

interface TutorialState {
  seen: boolean
  step: TutorialStep
}

interface ExileTutorialValue {
  step: TutorialStep
  seen: boolean
  mounted: boolean
  swiped: boolean
  start: (fresh: boolean) => void
  advance: (expected?: TutorialStep) => void
  skip: () => void
  replay: () => void
  onPlatesOpen: () => void
  onPlatesClose: () => void
  notifyPlateSwipe: () => void
}

const INITIAL: TutorialState = { seen: false, step: 'off' }

const ExileTutorialContext = createContext<ExileTutorialValue | null>(null)

function readState(): TutorialState {
  if (typeof window === 'undefined') return INITIAL
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL
    const parsed = JSON.parse(raw) as Partial<TutorialState>
    return {
      seen: Boolean(parsed.seen),
      step: (parsed.step as TutorialStep) ?? 'off',
    }
  } catch {
    return INITIAL
  }
}

function writeState(state: TutorialState) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage can be blocked; the in-memory session still works.
  }
}

export function ExileTutorialProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<TutorialState>(INITIAL)
  const [mounted, setMounted] = useState(false)
  const [swiped, setSwiped] = useState(false)
  const stateRef = useRef(state)

  useEffect(() => {
    const loaded = readState()
    stateRef.current = loaded
    setState(loaded)
    setMounted(true)
  }, [])

  const update = useCallback((change: (value: TutorialState) => TutorialState) => {
    const next = change(stateRef.current)
    stateRef.current = next
    setState(next)
    writeState(next)
  }, [])

  const start = useCallback(
    (fresh: boolean) => {
      if (!mounted) return
      if (!fresh || stateRef.current.seen) return
      if (stateRef.current.step !== 'off') return
      update(() => ({ seen: false, step: 'map-seal' }))
      trackExileEvent('tutorial_start')
    },
    [mounted, update]
  )

  const complete = useCallback(() => {
    update(() => ({ seen: true, step: 'done' }))
    setSwiped(false)
    trackExileEvent('tutorial_complete')
  }, [update])

  const advance = useCallback(
    (expected?: TutorialStep) => {
      const current = stateRef.current.step
      if (expected && current !== expected) return

      if (current === 'map-seal') {
        update(() => ({ seen: false, step: 'sheet-enter' }))
        trackExileEvent('tutorial_step_complete', { step: 'map-seal' })
      } else if (current === 'sheet-enter') {
        update(() => ({ seen: false, step: 'zone-plates' }))
        trackExileEvent('tutorial_step_complete', { step: 'sheet-enter' })
      } else if (current === 'zone-input') {
        complete()
      }
    },
    [complete, update]
  )

  const skip = useCallback(() => {
    if (stateRef.current.step === 'off' || stateRef.current.step === 'done') return
    const step = stateRef.current.step
    update(() => ({ seen: true, step: 'done' }))
    setSwiped(false)
    trackExileEvent('tutorial_skipped', { step })
  }, [update])

  const replay = useCallback(() => {
    update(() => ({ seen: true, step: 'map-seal' }))
    setSwiped(false)
    trackExileEvent('tutorial_start', { replay: true })
  }, [update])

  const onPlatesOpen = useCallback(() => {
    if (stateRef.current.step !== 'zone-plates') return
    update(() => ({ seen: false, step: 'plates-swipe' }))
    setSwiped(false)
    trackExileEvent('tutorial_step_complete', { step: 'zone-plates' })
  }, [update])

  const notifyPlateSwipe = useCallback(() => {
    if (stateRef.current.step !== 'plates-swipe' || swiped) return
    setSwiped(true)
    trackExileEvent('tutorial_step_complete', { step: 'plates-swipe' })
  }, [swiped])

  const onPlatesClose = useCallback(() => {
    const current = stateRef.current.step
    if (current !== 'plates-swipe') return
    if (swiped) {
      update(() => ({ seen: false, step: 'zone-input' }))
      setSwiped(false)
    } else {
      update(() => ({ seen: false, step: 'zone-plates' }))
    }
  }, [swiped, update])

  /* The real page controls complete each step. No synthetic "Next" is needed. */
  useEffect(() => {
    if (!mounted) return

    function onClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null
      if (!target) return
      const step = stateRef.current.step
      if (step === 'map-seal' && target.closest('[data-tutorial="map-seal"]'))
        advance('map-seal')
      if (step === 'sheet-enter' && target.closest('[data-tutorial="sheet-enter"]'))
        advance('sheet-enter')
      if (step === 'zone-plates' && target.closest('[data-tutorial="zone-plates"]'))
        onPlatesOpen()
    }

    function onFocus(event: FocusEvent) {
      if (stateRef.current.step !== 'zone-input') return
      const target = event.target as HTMLElement | null
      if (target?.matches('[data-tutorial="zone-input"]')) advance('zone-input')
    }

    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      const step = stateRef.current.step
      if (step === 'off' || step === 'done') return
      // The plate viewer owns Escape while it is open.
      if (document.querySelector('[aria-label="Compare chamber plates"]')) return
      skip()
    }

    document.addEventListener('click', onClick, true)
    document.addEventListener('focusin', onFocus, true)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('focusin', onFocus, true)
      window.removeEventListener('keydown', onKey)
    }
  }, [advance, mounted, onPlatesOpen, skip])

  const value = useMemo<ExileTutorialValue>(
    () => ({
      step: state.step,
      seen: state.seen,
      mounted,
      swiped,
      start,
      advance,
      skip,
      replay,
      onPlatesOpen,
      onPlatesClose,
      notifyPlateSwipe,
    }),
    [
      state.step,
      state.seen,
      mounted,
      swiped,
      start,
      advance,
      skip,
      replay,
      onPlatesOpen,
      onPlatesClose,
      notifyPlateSwipe,
    ]
  )

  return (
    <ExileTutorialContext.Provider value={value}>
      {children}
      <ExileCoachMark
        step={state.step}
        mounted={mounted}
        swiped={swiped}
        onSkip={skip}
        onContinue={advance}
      />
    </ExileTutorialContext.Provider>
  )
}

export function useExileTutorial(): ExileTutorialValue {
  const context = useContext(ExileTutorialContext)
  if (!context)
    throw new Error('useExileTutorial must be used inside ExileTutorialProvider')
  return context
}
