export function compareBattleDice(attackerDice: readonly number[], defenderDice: readonly number[]) {
  const sortedAttackerDice = [...attackerDice].sort((left, right) => right - left)
  const sortedDefenderDice = [...defenderDice].sort((left, right) => right - left)
  const comparedPairs = Math.min(sortedAttackerDice.length, sortedDefenderDice.length)
  let attackerLosses = 0
  for (let index = 0; index < comparedPairs; index++) {
    if (sortedAttackerDice[index] > sortedDefenderDice[index]) continue
    attackerLosses++
  }
  return { attackerLosses, defenderLosses: comparedPairs - attackerLosses }
}
