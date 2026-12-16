import { compareBattleDice } from './compare-battle-dice'
import { countAttackerDice, countDefenderDice } from './count-battle-dice'

type LossDistribution = Map<string, number>

const lossDistributionsByDice = new Map<string, LossDistribution>()

function listAllRolls(diceCount: number): number[][] {
  if (diceCount === 0) return [[]]
  return listAllRolls(diceCount - 1).flatMap((roll) => [1, 2, 3, 4, 5, 6].map((face) => [...roll, face]))
}

function computeLossDistribution(attackerDiceCount: number, defenderDiceCount: number) {
  const cacheKey = `${attackerDiceCount}:${defenderDiceCount}`
  const cached = lossDistributionsByDice.get(cacheKey)
  if (cached) return cached
  const attackerRolls = listAllRolls(attackerDiceCount)
  const defenderRolls = listAllRolls(defenderDiceCount)
  const outcomeWeight = 1 / (attackerRolls.length * defenderRolls.length)
  const distribution: LossDistribution = new Map()
  for (const attackerRoll of attackerRolls) {
    for (const defenderRoll of defenderRolls) {
      const { attackerLosses, defenderLosses } = compareBattleDice(attackerRoll, defenderRoll)
      const outcomeKey = `${attackerLosses}:${defenderLosses}`
      distribution.set(outcomeKey, (distribution.get(outcomeKey) ?? 0) + outcomeWeight)
    }
  }
  lossDistributionsByDice.set(cacheKey, distribution)
  return distribution
}

export function calculateConquestProbability(attackerArmies: number, defenderArmies: number) {
  const memo = new Map<string, number>()
  function solve(attackers: number, defenders: number): number {
    if (defenders <= 0) return 1
    if (attackers <= 1) return 0
    const stateKey = `${attackers}:${defenders}`
    const memoized = memo.get(stateKey)
    if (memoized !== undefined) return memoized
    let probability = 0
    for (const [outcomeKey, weight] of computeLossDistribution(countAttackerDice(attackers), countDefenderDice(defenders))) {
      const [attackerLosses, defenderLosses] = outcomeKey.split(':').map(Number)
      probability += weight * solve(attackers - attackerLosses, defenders - defenderLosses)
    }
    memo.set(stateKey, probability)
    return probability
  }
  return solve(attackerArmies, defenderArmies)
}
