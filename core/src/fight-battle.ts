import { compareBattleDice } from './compare-battle-dice'
import { countAttackerDice, countDefenderDice } from './count-battle-dice'
import { rollDice, type RandomSource } from './roll-dice'

export type BattleMode = 'single-roll' | 'until-end'

export type BattleRound = {
  attackerDice: number[]
  defenderDice: number[]
  attackerLosses: number
  defenderLosses: number
}

export type BattleOutcome = {
  rounds: BattleRound[]
  attackerArmiesBefore: number
  defenderArmiesBefore: number
  attackerArmiesAfter: number
  defenderArmiesAfter: number
  conquered: boolean
}

export function explainInvalidBattle(attackerArmies: number, defenderArmies: number) {
  if (!Number.isInteger(attackerArmies) || !Number.isInteger(defenderArmies)) return 'O número de exércitos precisa ser inteiro.'
  if (attackerArmies < 2) return 'Para atacar, o território precisa ter pelo menos 2 exércitos (1 sempre fica para trás).'
  if (defenderArmies < 1) return 'O território defensor precisa ter pelo menos 1 exército.'
  return null
}

export function fightBattle(attackerArmies: number, defenderArmies: number, mode: BattleMode, random: RandomSource): BattleOutcome {
  const invalidReason = explainInvalidBattle(attackerArmies, defenderArmies)
  if (invalidReason) throw new Error(invalidReason)
  const rounds: BattleRound[] = []
  let remainingAttackers = attackerArmies
  let remainingDefenders = defenderArmies
  do {
    const attackerDice = rollDice(countAttackerDice(remainingAttackers), random)
    const defenderDice = rollDice(countDefenderDice(remainingDefenders), random)
    const losses = compareBattleDice(attackerDice, defenderDice)
    rounds.push({ attackerDice, defenderDice, ...losses })
    remainingAttackers -= losses.attackerLosses
    remainingDefenders -= losses.defenderLosses
  } while (mode === 'until-end' && remainingAttackers > 1 && remainingDefenders > 0)
  return {
    rounds,
    attackerArmiesBefore: attackerArmies,
    defenderArmiesBefore: defenderArmies,
    attackerArmiesAfter: remainingAttackers,
    defenderArmiesAfter: remainingDefenders,
    conquered: remainingDefenders === 0,
  }
}

export function calculateMaxArmiesToMove(outcome: BattleOutcome) {
  const lastRound = outcome.rounds[outcome.rounds.length - 1]
  return Math.min(lastRound.attackerDice.length, outcome.attackerArmiesAfter - 1)
}
