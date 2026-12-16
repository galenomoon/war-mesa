import { CONTINENTS, MIN_REINFORCEMENT, TOTAL_TERRITORIES, type ContinentId } from './war-rules'

export function explainInvalidTerritoryCount(territoryCount: number) {
  if (!Number.isInteger(territoryCount)) return 'O número de territórios precisa ser inteiro.'
  if (territoryCount < 1) return 'Quem ainda está no jogo tem pelo menos 1 território.'
  if (territoryCount > TOTAL_TERRITORIES) return `O mapa tem só ${TOTAL_TERRITORIES} territórios.`
  return null
}

export function calculateReinforcements(territoryCount: number, ownedContinentIds: readonly ContinentId[]) {
  const territoryArmies = Math.max(MIN_REINFORCEMENT, Math.floor(territoryCount / 2))
  const continentBonuses = CONTINENTS.filter((continent) => ownedContinentIds.includes(continent.id)).map((continent) => ({
    continentId: continent.id,
    name: continent.name,
    armies: continent.bonus,
  }))
  const continentArmies = continentBonuses.reduce((total, bonus) => total + bonus.armies, 0)
  return { territoryArmies, continentBonuses, totalArmies: territoryArmies + continentArmies }
}

export function sumContinentTerritories(continentIds: readonly ContinentId[]) {
  return CONTINENTS.filter((continent) => continentIds.includes(continent.id)).reduce((total, continent) => total + continent.territoryCount, 0)
}
