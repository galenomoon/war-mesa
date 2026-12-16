import {
  ARMIES_PER_OWNED_CARD_TERRITORY,
  CARD_TRADE_ARMIES,
  CARD_TRADE_INCREMENT_AFTER_TABLE,
  CARDS_PER_TRADE,
} from './war-rules'

export function calculateCardTradeArmies(tradeNumber: number) {
  if (tradeNumber <= CARD_TRADE_ARMIES.length) return CARD_TRADE_ARMIES[tradeNumber - 1]
  const lastTableValue = CARD_TRADE_ARMIES[CARD_TRADE_ARMIES.length - 1]
  return lastTableValue + (tradeNumber - CARD_TRADE_ARMIES.length) * CARD_TRADE_INCREMENT_AFTER_TABLE
}

export function explainInvalidOwnedCardTerritories(ownedCardTerritories: number) {
  if (Number.isInteger(ownedCardTerritories) && ownedCardTerritories >= 0 && ownedCardTerritories <= CARDS_PER_TRADE) return null
  return `Cada troca tem ${CARDS_PER_TRADE} cartas, então de 0 a ${CARDS_PER_TRADE} podem mostrar territórios seus.`
}

export function calculateOwnedCardTerritoryArmies(ownedCardTerritories: number) {
  return ownedCardTerritories * ARMIES_PER_OWNED_CARD_TERRITORY
}
