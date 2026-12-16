export const DICE_ANIMATION_TIMING = {
  full: { rollMs: 1100, dieStaggerMs: 110, pauseBeforeDuelsMs: 350, duelIntervalMs: 650, holdAfterMs: 700 },
  quick: { rollMs: 550, dieStaggerMs: 50, pauseBeforeDuelsMs: 120, duelIntervalMs: 260, holdAfterMs: 350 },
} as const

export type DiceAnimationPace = keyof typeof DICE_ANIMATION_TIMING
