import type { BattleOutcome } from '@war-mesa/core'
import { MAX_ANIMATED_ROUNDS } from '../constants/battle-sequence-limits'

export function splitBattleRounds(outcome: BattleOutcome) {
  const skippedRounds = outcome.rounds.slice(0, Math.max(0, outcome.rounds.length - MAX_ANIMATED_ROUNDS))
  const animatedRounds = outcome.rounds.slice(skippedRounds.length)
  const skippedAttackerLosses = skippedRounds.reduce((total, round) => total + round.attackerLosses, 0)
  const skippedDefenderLosses = skippedRounds.reduce((total, round) => total + round.defenderLosses, 0)
  return { skippedRounds, animatedRounds, skippedAttackerLosses, skippedDefenderLosses }
}

export function calculateArmiesAfterRounds(outcome: BattleOutcome, roundCount: number) {
  const playedRounds = outcome.rounds.slice(0, roundCount)
  return {
    attackerArmies: outcome.attackerArmiesBefore - playedRounds.reduce((total, round) => total + round.attackerLosses, 0),
    defenderArmies: outcome.defenderArmiesBefore - playedRounds.reduce((total, round) => total + round.defenderLosses, 0),
  }
}
