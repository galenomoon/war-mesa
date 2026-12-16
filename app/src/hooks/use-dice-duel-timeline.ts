import { useEffect, useRef, useState } from 'react'
import { DICE_ANIMATION_TIMING, type DiceAnimationPace } from '../constants/dice-animation-timing'
import { usePrefersReducedMotion } from './use-prefers-reduced-motion'

export type DiceDuelTimeline = { landed: boolean; revealedDuels: number; finished: boolean }

const INITIAL_TIMELINE: DiceDuelTimeline = { landed: false, revealedDuels: 0, finished: false }

export function useDiceDuelTimeline(duelCount: number, maxDicePerSide: number, pace: DiceAnimationPace, onFinished?: () => void) {
  const reducedMotion = usePrefersReducedMotion()
  const [timeline, setTimeline] = useState<DiceDuelTimeline>(INITIAL_TIMELINE)
  const onFinishedRef = useRef(onFinished)

  useEffect(() => {
    onFinishedRef.current = onFinished
  }, [onFinished])

  useEffect(() => {
    const timing = DICE_ANIMATION_TIMING[pace]
    const landAt = reducedMotion ? 0 : timing.rollMs + (maxDicePerSide - 1) * timing.dieStaggerMs
    const firstDuelAt = reducedMotion ? 0 : landAt + timing.pauseBeforeDuelsMs
    const duelInterval = reducedMotion ? 0 : timing.duelIntervalMs
    const finishAt = reducedMotion ? 0 : firstDuelAt + duelCount * duelInterval + timing.holdAfterMs
    const timeoutIds = [
      window.setTimeout(() => setTimeline((current) => ({ ...current, landed: true })), landAt),
      ...Array.from({ length: duelCount }, (_, index) =>
        window.setTimeout(() => setTimeline((current) => ({ ...current, revealedDuels: index + 1 })), firstDuelAt + index * duelInterval),
      ),
      window.setTimeout(() => {
        setTimeline((current) => ({ ...current, finished: true }))
        onFinishedRef.current?.()
      }, finishAt),
    ]
    return () => timeoutIds.forEach((timeoutId) => window.clearTimeout(timeoutId))
  }, [duelCount, maxDicePerSide, pace, reducedMotion])

  return timeline
}
