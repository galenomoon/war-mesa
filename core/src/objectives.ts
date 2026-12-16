import { CONTINENTS, PLAYER_COLOR_NAMES, PLAYER_COLORS, type ContinentId, type PlayerColor } from './war-rules'

export type Objective =
  | { id: string; kind: 'continents'; continentIds: ContinentId[]; plusAnyContinent: boolean }
  | { id: string; kind: 'territories'; territoryCount: number; minArmiesEach: number }
  | { id: string; kind: 'destroy'; color: PlayerColor }

export const FALLBACK_OBJECTIVE_ID = 'territories-24'

export const OBJECTIVES: Objective[] = [
  { id: 'europe-oceania-plus-one', kind: 'continents', continentIds: ['europe', 'oceania'], plusAnyContinent: true },
  { id: 'europe-south-america-plus-one', kind: 'continents', continentIds: ['europe', 'south-america'], plusAnyContinent: true },
  { id: 'asia-south-america', kind: 'continents', continentIds: ['asia', 'south-america'], plusAnyContinent: false },
  { id: 'asia-africa', kind: 'continents', continentIds: ['asia', 'africa'], plusAnyContinent: false },
  { id: 'north-america-africa', kind: 'continents', continentIds: ['north-america', 'africa'], plusAnyContinent: false },
  { id: 'north-america-oceania', kind: 'continents', continentIds: ['north-america', 'oceania'], plusAnyContinent: false },
  { id: FALLBACK_OBJECTIVE_ID, kind: 'territories', territoryCount: 24, minArmiesEach: 1 },
  { id: 'territories-18-two-armies', kind: 'territories', territoryCount: 18, minArmiesEach: 2 },
  ...PLAYER_COLORS.map((color) => ({ id: `destroy-${color}`, kind: 'destroy' as const, color })),
]

const DESTROY_COLOR_PHRASES: Record<PlayerColor, string> = {
  blue: 'os exércitos azuis',
  yellow: 'os exércitos amarelos',
  red: 'os exércitos vermelhos',
  black: 'os exércitos pretos',
  white: 'os exércitos brancos',
  green: 'os exércitos verdes',
}

export function findObjectiveById(objectiveId: string) {
  const objective = OBJECTIVES.find((candidate) => candidate.id === objectiveId)
  if (!objective) throw new Error(`Objetivo desconhecido: ${objectiveId}`)
  return objective
}

function joinWithAnd(parts: string[]) {
  return `${parts.slice(0, -1).join(', ')} e ${parts[parts.length - 1]}`
}

export function describeObjective(objective: Objective) {
  if (objective.kind === 'destroy') return `Destruir totalmente ${DESTROY_COLOR_PHRASES[objective.color]}.`
  if (objective.kind === 'territories' && objective.minArmiesEach > 1) {
    return `Conquistar ${objective.territoryCount} territórios e ocupar cada um deles com pelo menos ${objective.minArmiesEach} exércitos.`
  }
  if (objective.kind === 'territories') return `Conquistar ${objective.territoryCount} territórios à sua escolha.`
  const continentNames = objective.continentIds.map((continentId) => CONTINENTS.find((continent) => continent.id === continentId)!.name)
  const listedContinents = objective.plusAnyContinent ? [...continentNames, 'mais um terceiro continente à sua escolha'] : continentNames
  return `Conquistar na totalidade ${joinWithAnd(listedContinents)}.`
}

export type Elimination = { eliminatedColor: PlayerColor; eliminatedByColor: PlayerColor }

export type ObjectiveContext = {
  ownColor: PlayerColor
  colorsInGame: readonly PlayerColor[]
  eliminations: readonly Elimination[]
}

export function resolveEffectiveObjective(objective: Objective, context: ObjectiveContext) {
  if (objective.kind !== 'destroy') return { objective, replacedBecause: null }
  const fallback = findObjectiveById(FALLBACK_OBJECTIVE_ID)
  const targetName = PLAYER_COLOR_NAMES[objective.color]
  if (objective.color === context.ownColor) return { objective: fallback, replacedBecause: `Você é o ${targetName}.` }
  if (!context.colorsInGame.includes(objective.color)) return { objective: fallback, replacedBecause: `Ninguém joga com o ${targetName}.` }
  const elimination = context.eliminations.find((candidate) => candidate.eliminatedColor === objective.color)
  if (!elimination || elimination.eliminatedByColor === context.ownColor) return { objective, replacedBecause: null }
  return {
    objective: fallback,
    replacedBecause: `O ${targetName} foi eliminado pelo ${PLAYER_COLOR_NAMES[elimination.eliminatedByColor]}.`,
  }
}

export function shuffle<T>(items: readonly T[], random: () => number) {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
  }
  return shuffled
}

function isObjectiveDealable(objective: Objective, colorsInGame: readonly PlayerColor[]) {
  return objective.kind !== 'destroy' || colorsInGame.includes(objective.color)
}

export function dealObjectives(playerIds: readonly string[], colorsInGame: readonly PlayerColor[], random: () => number) {
  const deck = shuffle(OBJECTIVES.filter((objective) => isObjectiveDealable(objective, colorsInGame)), random)
  return new Map(playerIds.map((playerId, index) => [playerId, deck[index].id]))
}
