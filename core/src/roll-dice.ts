export type RandomSource = () => number

export function rollDice(count: number, random: RandomSource) {
  return Array.from({ length: count }, () => Math.floor(random() * 6) + 1).sort((left, right) => right - left)
}
