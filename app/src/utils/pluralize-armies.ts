export function pluralizeArmies(count: number) {
  return `${count} ${count === 1 ? 'exército' : 'exércitos'}`
}
