import type { DealerRoll } from './roll-for-dealer'
import type { BattleOutcome } from './fight-battle'
import type { ContinentId, PlayerColor } from './war-rules'

export type CardTrade = { ownedCardTerritories: number }

export type RoomEventBody =
  | { type: 'player-joined'; playerId: string; name: string; color: PlayerColor }
  | { type: 'game-started'; turnOrder: string[]; dealerRolls?: DealerRoll[][] }
  | { type: 'setup-completed'; playerId: string }
  | { type: 'battle-fought'; playerId: string; defenderPlayerId: string; outcome: BattleOutcome }
  | {
      type: 'reinforcements-announced'
      playerId: string
      territoryCount: number
      continentIds: ContinentId[]
      cardTrade: CardTrade | null
    }
  | { type: 'attacks-finished'; playerId: string }
  | { type: 'turn-ended'; playerId: string }
  | { type: 'player-eliminated'; playerId: string; eliminatedPlayerId: string }
  | { type: 'game-won'; playerId: string; objectiveId: string }

export type RoomEvent = RoomEventBody & { id: string }

export const PLAYER_SUBMITTED_EVENT_TYPES = [
  'setup-completed',
  'battle-fought',
  'reinforcements-announced',
  'attacks-finished',
  'turn-ended',
  'player-eliminated',
  'game-won',
] as const

export type PlayerSubmittedEvent = Extract<RoomEvent, { type: (typeof PLAYER_SUBMITTED_EVENT_TYPES)[number] }>

export function isPlayerSubmittedEvent(event: RoomEvent): event is PlayerSubmittedEvent {
  return (PLAYER_SUBMITTED_EVENT_TYPES as readonly string[]).includes(event.type)
}
