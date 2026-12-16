export const PLAYER_COLORS = ['blue', 'yellow', 'red', 'black', 'white', 'green'] as const

export type PlayerColor = (typeof PLAYER_COLORS)[number]

export const PLAYER_COLOR_NAMES: Record<PlayerColor, string> = {
  blue: 'Azul',
  yellow: 'Amarelo',
  red: 'Vermelho',
  black: 'Preto',
  white: 'Branco',
  green: 'Verde',
}

export const MIN_PLAYERS = 2
export const MAX_PLAYERS = 6
export const MAX_DICE_PER_SIDE = 3
export const MIN_REINFORCEMENT = 3
export const TOTAL_TERRITORIES = 42

export const CONTINENTS = [
  { id: 'north-america', name: 'América do Norte', bonus: 5, territoryCount: 9 },
  { id: 'south-america', name: 'América do Sul', bonus: 2, territoryCount: 4 },
  { id: 'europe', name: 'Europa', bonus: 5, territoryCount: 7 },
  { id: 'africa', name: 'África', bonus: 3, territoryCount: 6 },
  { id: 'asia', name: 'Ásia', bonus: 7, territoryCount: 12 },
  { id: 'oceania', name: 'Oceania', bonus: 2, territoryCount: 4 },
] as const

export type ContinentId = (typeof CONTINENTS)[number]['id']

export const CARD_TRADE_ARMIES = [4, 6, 8, 10, 12, 15] as const
export const CARD_TRADE_INCREMENT_AFTER_TABLE = 5
export const ARMIES_PER_OWNED_CARD_TERRITORY = 2
export const CARDS_PER_TRADE = 3

export const NEUTRAL_PLAYER_ID = 'neutral'
export const NEUTRAL_PLAYER_NAME = 'Neutro'
export const PLAYERS_THAT_ADD_NEUTRAL = 2
export const CARDS_THAT_FORCE_TRADE = 5
