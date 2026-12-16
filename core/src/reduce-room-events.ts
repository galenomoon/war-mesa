import { calculateCardTradeArmies, calculateOwnedCardTerritoryArmies } from './calculate-card-trade-armies'
import { calculateReinforcements } from './calculate-reinforcements'
import type { BattleOutcome } from './fight-battle'
import type { RoomEvent } from './room-events'
import type { PlayerColor } from './war-rules'

export type RoomPlayer = { id: string; name: string; color: PlayerColor; eliminatedByPlayerId: string | null }

export type ReinforcementBreakdown = {
  territoryCount: number
  territoryArmies: number
  continentBonuses: { continentId: string; name: string; armies: number }[]
  cardTrade: { tradeNumber: number; armies: number; ownedCardTerritoryArmies: number } | null
  totalArmies: number
}

export type FeedEntry =
  | { eventId: string; kind: 'battle'; attackerPlayerId: string; defenderPlayerId: string; outcome: BattleOutcome }
  | { eventId: string; kind: 'reinforcements'; playerId: string; breakdown: ReinforcementBreakdown }
  | { eventId: string; kind: 'turn'; playerId: string; round: number }
  | { eventId: string; kind: 'elimination'; playerId: string; eliminatedPlayerId: string }

export type RoomState = {
  status: 'lobby' | 'playing'
  players: RoomPlayer[]
  turnOrder: string[]
  currentPlayerId: string | null
  round: number
  cardTradeCount: number
  feed: FeedEntry[]
}

export const INITIAL_ROOM_STATE: RoomState = {
  status: 'lobby',
  players: [],
  turnOrder: [],
  currentPlayerId: null,
  round: 0,
  cardTradeCount: 0,
  feed: [],
}

export function calculateNextCardTradeArmies(state: RoomState) {
  return calculateCardTradeArmies(state.cardTradeCount + 1)
}

export function findPlayerById(state: RoomState, playerId: string | null) {
  return state.players.find((player) => player.id === playerId) ?? null
}

function findNextActivePlayerId(state: RoomState, currentPlayerId: string) {
  const currentIndex = state.turnOrder.indexOf(currentPlayerId)
  const candidateIndexes = state.turnOrder.map((_, step) => (currentIndex + step + 1) % state.turnOrder.length)
  const nextIndex = candidateIndexes.find((candidateIndex) => !findPlayerById(state, state.turnOrder[candidateIndex])!.eliminatedByPlayerId)!
  return { playerId: state.turnOrder[nextIndex], wrapped: nextIndex <= currentIndex }
}

function buildReinforcementBreakdown(state: RoomState, event: Extract<RoomEvent, { type: 'reinforcements-announced' }>) {
  const reinforcements = calculateReinforcements(event.territoryCount, event.continentIds)
  const cardTrade = event.cardTrade && {
    tradeNumber: state.cardTradeCount + 1,
    armies: calculateCardTradeArmies(state.cardTradeCount + 1),
    ownedCardTerritoryArmies: calculateOwnedCardTerritoryArmies(event.cardTrade.ownedCardTerritories),
  }
  const cardTradeTotal = cardTrade ? cardTrade.armies + cardTrade.ownedCardTerritoryArmies : 0
  return {
    territoryCount: event.territoryCount,
    territoryArmies: reinforcements.territoryArmies,
    continentBonuses: reinforcements.continentBonuses,
    cardTrade,
    totalArmies: reinforcements.totalArmies + cardTradeTotal,
  }
}

export function applyRoomEvent(state: RoomState, event: RoomEvent): RoomState {
  if (event.type === 'player-joined') {
    return { ...state, players: [...state.players, { id: event.playerId, name: event.name, color: event.color, eliminatedByPlayerId: null }] }
  }
  if (event.type === 'game-started') {
    const firstPlayerId = event.turnOrder[0]
    return {
      ...state,
      status: 'playing',
      turnOrder: event.turnOrder,
      currentPlayerId: firstPlayerId,
      round: 1,
      feed: [...state.feed, { eventId: event.id, kind: 'turn', playerId: firstPlayerId, round: 1 }],
    }
  }
  if (event.type === 'battle-fought') {
    return {
      ...state,
      feed: [
        ...state.feed,
        { eventId: event.id, kind: 'battle', attackerPlayerId: event.playerId, defenderPlayerId: event.defenderPlayerId, outcome: event.outcome },
      ],
    }
  }
  if (event.type === 'reinforcements-announced') {
    const breakdown = buildReinforcementBreakdown(state, event)
    return {
      ...state,
      cardTradeCount: state.cardTradeCount + (event.cardTrade ? 1 : 0),
      feed: [...state.feed, { eventId: event.id, kind: 'reinforcements', playerId: event.playerId, breakdown }],
    }
  }
  if (event.type === 'player-eliminated') {
    return {
      ...state,
      players: state.players.map((player) => (player.id === event.eliminatedPlayerId ? { ...player, eliminatedByPlayerId: event.playerId } : player)),
      feed: [...state.feed, { eventId: event.id, kind: 'elimination', playerId: event.playerId, eliminatedPlayerId: event.eliminatedPlayerId }],
    }
  }
  const next = findNextActivePlayerId(state, event.playerId)
  const round = state.round + (next.wrapped ? 1 : 0)
  return {
    ...state,
    currentPlayerId: next.playerId,
    round,
    feed: [...state.feed, { eventId: event.id, kind: 'turn', playerId: next.playerId, round }],
  }
}

export function reduceRoomEvents(events: readonly RoomEvent[]) {
  return events.reduce(applyRoomEvent, INITIAL_ROOM_STATE)
}
