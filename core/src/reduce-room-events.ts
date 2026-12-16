import { findDealerPlayerId, type DealerRoll } from './roll-for-dealer'
import { calculateCardTradeArmies, calculateOwnedCardTerritoryArmies } from './calculate-card-trade-armies'
import { calculateReinforcements } from './calculate-reinforcements'
import type { BattleOutcome } from './fight-battle'
import type { RoomEvent } from './room-events'
import { NEUTRAL_PLAYER_ID, NEUTRAL_PLAYER_NAME, PLAYER_COLORS, PLAYERS_THAT_ADD_NEUTRAL, type PlayerColor } from './war-rules'

export type RoomPlayer = {
  id: string
  name: string
  color: PlayerColor
  eliminatedByPlayerId: string | null
  isNeutral: boolean
}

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
  | { eventId: string; kind: 'setup'; playerId: string }
  | { eventId: string; kind: 'attacks-finished'; playerId: string }
  | { eventId: string; kind: 'victory'; playerId: string; objectiveId: string }

export type TurnPhase = 'reinforce' | 'attack' | 'regroup' | 'finish'

export type RoomState = {
  status: 'lobby' | 'playing' | 'finished'
  players: RoomPlayer[]
  turnOrder: string[]
  currentPlayerId: string | null
  round: number
  setupCompleted: boolean
  dealerRolls: DealerRoll[][]
  dealerPlayerId: string | null
  turnPhase: TurnPhase
  conqueredThisTurn: boolean
  cardTradeCount: number
  winner: { playerId: string; objectiveId: string } | null
  feed: FeedEntry[]
}

export const INITIAL_ROOM_STATE: RoomState = {
  status: 'lobby',
  players: [],
  turnOrder: [],
  currentPlayerId: null,
  round: 0,
  setupCompleted: false,
  dealerRolls: [],
  dealerPlayerId: null,
  turnPhase: 'reinforce',
  conqueredThisTurn: false,
  cardTradeCount: 0,
  winner: null,
  feed: [],
}

export const FIRST_ROUND = 1

export function calculateNextCardTradeArmies(state: RoomState) {
  return calculateCardTradeArmies(state.cardTradeCount + 1)
}

export function findPlayerById(state: RoomState, playerId: string | null) {
  return state.players.find((player) => player.id === playerId) ?? null
}

export function listHumanPlayers(state: RoomState) {
  return state.players.filter((player) => !player.isNeutral)
}

function findNextActivePlayerId(state: RoomState, currentPlayerId: string) {
  const currentIndex = state.turnOrder.indexOf(currentPlayerId)
  const candidateIndexes = state.turnOrder.map((_, step) => (currentIndex + step + 1) % state.turnOrder.length)
  const nextIndex = candidateIndexes.find((candidateIndex) => !findPlayerById(state, state.turnOrder[candidateIndex])!.eliminatedByPlayerId)!
  return { playerId: state.turnOrder[nextIndex], wrapped: nextIndex <= currentIndex }
}

function buildNeutralPlayer(players: RoomPlayer[]): RoomPlayer[] {
  if (players.length !== PLAYERS_THAT_ADD_NEUTRAL) return []
  const color = PLAYER_COLORS.find((candidate) => !players.some((player) => player.color === candidate))!
  return [{ id: NEUTRAL_PLAYER_ID, name: NEUTRAL_PLAYER_NAME, color, eliminatedByPlayerId: null, isNeutral: true }]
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
    return {
      ...state,
      players: [...state.players, { id: event.playerId, name: event.name, color: event.color, eliminatedByPlayerId: null, isNeutral: false }],
    }
  }
  if (event.type === 'game-started') {
    const firstPlayerId = event.turnOrder[0]
    return {
      ...state,
      status: 'playing',
      players: [...state.players, ...buildNeutralPlayer(state.players)],
      turnOrder: event.turnOrder,
      dealerRolls: event.dealerRolls ?? [],
      dealerPlayerId: findDealerPlayerId(event.dealerRolls ?? []),
      currentPlayerId: firstPlayerId,
      round: FIRST_ROUND,
      feed: [...state.feed, { eventId: event.id, kind: 'turn', playerId: firstPlayerId, round: FIRST_ROUND }],
    }
  }
  if (event.type === 'setup-completed') {
    return { ...state, setupCompleted: true, feed: [...state.feed, { eventId: event.id, kind: 'setup', playerId: event.playerId }] }
  }
  if (event.type === 'battle-fought') {
    return {
      ...state,
      conqueredThisTurn: state.conqueredThisTurn || event.outcome.conquered,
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
      turnPhase: state.round === FIRST_ROUND ? 'finish' : 'attack',
      cardTradeCount: state.cardTradeCount + (event.cardTrade ? 1 : 0),
      feed: [...state.feed, { eventId: event.id, kind: 'reinforcements', playerId: event.playerId, breakdown }],
    }
  }
  if (event.type === 'attacks-finished') {
    return { ...state, turnPhase: 'regroup', feed: [...state.feed, { eventId: event.id, kind: 'attacks-finished', playerId: event.playerId }] }
  }
  if (event.type === 'player-eliminated') {
    return {
      ...state,
      players: state.players.map((player) => (player.id === event.eliminatedPlayerId ? { ...player, eliminatedByPlayerId: event.playerId } : player)),
      feed: [...state.feed, { eventId: event.id, kind: 'elimination', playerId: event.playerId, eliminatedPlayerId: event.eliminatedPlayerId }],
    }
  }
  if (event.type === 'game-won') {
    const winner = { playerId: event.playerId, objectiveId: event.objectiveId }
    return { ...state, status: 'finished', winner, feed: [...state.feed, { eventId: event.id, kind: 'victory', ...winner }] }
  }
  const next = findNextActivePlayerId(state, event.playerId)
  const round = state.round + (next.wrapped ? 1 : 0)
  return {
    ...state,
    currentPlayerId: next.playerId,
    round,
    turnPhase: 'reinforce',
    conqueredThisTurn: false,
    feed: [...state.feed, { eventId: event.id, kind: 'turn', playerId: next.playerId, round }],
  }
}

export function reduceRoomEvents(events: readonly RoomEvent[]) {
  return events.reduce(applyRoomEvent, INITIAL_ROOM_STATE)
}
