import { MAX_DICE_PER_SIDE } from './war-rules'

export function countAttackerDice(attackerArmies: number) {
  return Math.max(0, Math.min(MAX_DICE_PER_SIDE, attackerArmies - 1))
}

export function countDefenderDice(defenderArmies: number) {
  return Math.max(0, Math.min(MAX_DICE_PER_SIDE, defenderArmies))
}
