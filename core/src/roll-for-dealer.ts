import type { RandomSource } from './roll-dice'

export type DealerRoll = { playerId: string; value: number }

function rollOneDie(random: RandomSource) {
  return Math.floor(random() * 6) + 1
}

function findHighestRolls(round: DealerRoll[]) {
  const highest = Math.max(...round.map((roll) => roll.value))
  return round.filter((roll) => roll.value === highest)
}

export function rollForDealer(playerIds: readonly string[], random: RandomSource) {
  const rounds: DealerRoll[][] = []
  let contenders = [...playerIds]
  while (contenders.length > 1) {
    const round = contenders.map((playerId) => ({ playerId, value: rollOneDie(random) }))
    rounds.push(round)
    contenders = findHighestRolls(round).map((roll) => roll.playerId)
  }
  return rounds
}

export function findDealerPlayerId(rounds: readonly DealerRoll[][]) {
  const lastRound = rounds.at(-1)
  if (!lastRound) return null
  return findHighestRolls(lastRound)[0].playerId
}
