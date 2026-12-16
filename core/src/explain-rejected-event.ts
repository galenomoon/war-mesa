import { explainInvalidOwnedCardTerritories } from './calculate-card-trade-armies'
import { explainInvalidTerritoryCount, sumContinentTerritories } from './calculate-reinforcements'
import { compareBattleDice } from './compare-battle-dice'
import { countAttackerDice, countDefenderDice } from './count-battle-dice'
import { explainInvalidBattle, type BattleOutcome } from './fight-battle'
import { findPlayerById, type RoomState } from './reduce-room-events'
import type { RoomEvent } from './room-events'
import { CONTINENTS, MAX_PLAYERS, MIN_PLAYERS, PLAYER_COLOR_NAMES, PLAYER_COLORS } from './war-rules'

export const MAX_PLAYER_NAME_LENGTH = 20

function isDieFace(value: number) {
  return Number.isInteger(value) && value >= 1 && value <= 6
}

export function explainInvalidBattleOutcome(outcome: BattleOutcome) {
  const invalidStart = explainInvalidBattle(outcome.attackerArmiesBefore, outcome.defenderArmiesBefore)
  if (invalidStart) return invalidStart
  if (outcome.rounds.length === 0) return 'A batalha precisa de pelo menos uma rolagem.'
  let attackers = outcome.attackerArmiesBefore
  let defenders = outcome.defenderArmiesBefore
  for (const round of outcome.rounds) {
    if (attackers < 2 || defenders < 1) return 'A batalha continuou depois de já ter acabado.'
    if (round.attackerDice.length !== countAttackerDice(attackers)) return `Com ${attackers} exércitos o ataque rola ${countAttackerDice(attackers)} dados.`
    if (round.defenderDice.length !== countDefenderDice(defenders)) return `Com ${defenders} exércitos a defesa rola ${countDefenderDice(defenders)} dados.`
    if (![...round.attackerDice, ...round.defenderDice].every(isDieFace)) return 'Todo dado mostra um número de 1 a 6.'
    const losses = compareBattleDice(round.attackerDice, round.defenderDice)
    if (losses.attackerLosses !== round.attackerLosses || losses.defenderLosses !== round.defenderLosses) return 'As perdas não batem com os dados.'
    attackers -= losses.attackerLosses
    defenders -= losses.defenderLosses
  }
  if (attackers !== outcome.attackerArmiesAfter || defenders !== outcome.defenderArmiesAfter) return 'Os exércitos restantes não batem com as rolagens.'
  if (outcome.conquered !== (defenders === 0)) return 'O território só é conquistado quando a defesa fica sem exércitos.'
  return null
}

function explainRejectedLobbyEvent(state: RoomState, event: Extract<RoomEvent, { type: 'player-joined' | 'game-started' }>) {
  if (state.status !== 'lobby') return 'A partida já começou.'
  if (event.type === 'game-started') {
    if (state.players.length < MIN_PLAYERS) return `O WAR precisa de pelo menos ${MIN_PLAYERS} jogadores.`
    const sortedOrder = [...event.turnOrder].sort()
    const sortedPlayers = state.players.map((player) => player.id).sort()
    if (sortedOrder.join() !== sortedPlayers.join()) return 'A ordem de jogo precisa ter cada jogador exatamente uma vez.'
    return null
  }
  const trimmedName = event.name.trim()
  if (trimmedName.length === 0) return 'Digite um nome para aparecer na TV.'
  if (trimmedName.length > MAX_PLAYER_NAME_LENGTH) return `O nome pode ter no máximo ${MAX_PLAYER_NAME_LENGTH} letras.`
  if (!PLAYER_COLORS.includes(event.color)) return 'Escolha uma das 6 cores do jogo.'
  if (state.players.length >= MAX_PLAYERS) return `A sala já tem ${MAX_PLAYERS} jogadores, o máximo do WAR.`
  if (state.players.some((player) => player.color === event.color)) return `O ${PLAYER_COLOR_NAMES[event.color]} já foi escolhido por outro jogador.`
  return null
}

export function explainRejectedEvent(state: RoomState, event: RoomEvent) {
  if (event.type === 'player-joined' || event.type === 'game-started') return explainRejectedLobbyEvent(state, event)
  if (state.status !== 'playing') return 'A partida ainda não começou.'
  if (event.playerId !== state.currentPlayerId) return `Agora é a vez de ${findPlayerById(state, state.currentPlayerId)!.name}.`
  if (event.type === 'turn-ended') return null
  if (event.type === 'reinforcements-announced') {
    const invalidTerritoryCount = explainInvalidTerritoryCount(event.territoryCount)
    if (invalidTerritoryCount) return invalidTerritoryCount
    const knownContinentIds: readonly string[] = CONTINENTS.map((continent) => continent.id)
    if (!event.continentIds.every((continentId) => knownContinentIds.includes(continentId))) return 'Continente desconhecido.'
    if (new Set(event.continentIds).size !== event.continentIds.length) return 'Cada continente conta uma vez só.'
    const continentTerritories = sumContinentTerritories(event.continentIds)
    if (continentTerritories > event.territoryCount) {
      return `Os continentes marcados somam ${continentTerritories} territórios, mais do que os ${event.territoryCount} informados.`
    }
    if (!event.cardTrade) return null
    return explainInvalidOwnedCardTerritories(event.cardTrade.ownedCardTerritories)
  }
  const targetPlayerId = event.type === 'battle-fought' ? event.defenderPlayerId : event.eliminatedPlayerId
  const target = findPlayerById(state, targetPlayerId)
  if (!target) return 'Esse jogador não está na sala.'
  if (target.id === event.playerId) return event.type === 'battle-fought' ? 'Você não pode atacar a si mesmo.' : 'Você não pode eliminar a si mesmo.'
  if (target.eliminatedByPlayerId) return `${target.name} já foi eliminado.`
  if (event.type === 'player-eliminated') return null
  return explainInvalidBattleOutcome(event.outcome)
}
