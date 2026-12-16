import type { ReinforcementBreakdown } from '@war-mesa/core'

export type ReinforcementPlacement = { label: string; armies: number; where: string }

export function listReinforcementPlacements(breakdown: ReinforcementBreakdown): ReinforcementPlacement[] {
  const { cardTrade } = breakdown
  return [
    { label: `${breakdown.territoryCount} territórios`, armies: breakdown.territoryArmies, where: 'onde quiser' },
    ...breakdown.continentBonuses.map((bonus) => ({ label: bonus.name, armies: bonus.armies, where: `só na ${bonus.name}` })),
    ...(cardTrade ? [{ label: `${cardTrade.tradeNumber}ª troca de cartas`, armies: cardTrade.armies, where: 'onde quiser' }] : []),
    ...(cardTrade && cardTrade.ownedCardTerritoryArmies > 0
      ? [{ label: 'Cartas com território seu', armies: cardTrade.ownedCardTerritoryArmies, where: 'nos territórios das cartas' }]
      : []),
  ]
}
