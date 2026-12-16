import type { BattleRound } from './fight-battle'

export type DiceDuel = { attackerDie: number; defenderDie: number; winner: 'attacker' | 'defender' }

export function pairBattleDice(round: BattleRound): DiceDuel[] {
  const comparedPairs = Math.min(round.attackerDice.length, round.defenderDice.length)
  return round.attackerDice.slice(0, comparedPairs).map((attackerDie, index) => {
    const defenderDie = round.defenderDice[index]
    return { attackerDie, defenderDie, winner: attackerDie > defenderDie ? 'attacker' : 'defender' }
  })
}

export function explainDiceDuel(duel: DiceDuel) {
  if (duel.attackerDie === duel.defenderDie) return `${duel.attackerDie} contra ${duel.defenderDie}: empate fica com a defesa`
  if (duel.winner === 'attacker') return `${duel.attackerDie} contra ${duel.defenderDie}: ataque vence`
  return `${duel.attackerDie} contra ${duel.defenderDie}: defesa vence`
}

export function countUnpairedDice(round: BattleRound) {
  return Math.abs(round.attackerDice.length - round.defenderDice.length)
}
