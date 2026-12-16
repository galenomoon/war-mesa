import { describeObjective, findObjectiveById } from './objectives'
import { calculateNextCardTradeArmies, findPlayerById, FIRST_ROUND, type RoomState } from './reduce-room-events'
import type { PlayerColor } from './war-rules'

export type Guide = { headline: string; hint: string | null; steps: string[] }

const ARMY_COLOR_PLURALS: Record<PlayerColor, string> = {
  blue: 'azuis',
  yellow: 'amarelos',
  red: 'vermelhos',
  black: 'pretos',
  white: 'brancos',
  green: 'verdes',
}

function describeSetupGuide(state: RoomState): Guide {
  const neutral = state.players.find((player) => player.isNeutral)
  return {
    headline: 'Montem o tabuleiro',
    hint: neutral ? `O Neutro joga com os exércitos ${ARMY_COLOR_PLURALS[neutral.color]} e nunca ataca.` : null,
    steps: [
      neutral ? 'Distribuam as cartas de território em 3 montes (vocês e o Neutro), sem os coringas' : 'Distribuam as cartas de território, sem os coringas',
      '1 exército em cada território das suas cartas',
      'Cartas de volta ao monte, com os coringas',
    ],
  }
}

export function describeGuide(state: RoomState): Guide {
  if (state.status === 'lobby') return { headline: 'Escaneiem o QR code', hint: null, steps: [] }
  if (state.status === 'finished') {
    const winner = findPlayerById(state, state.winner!.playerId)!
    return { headline: `${winner.name} venceu!`, hint: describeObjective(findObjectiveById(state.winner!.objectiveId)), steps: [] }
  }
  if (!state.setupCompleted) return describeSetupGuide(state)
  const playerName = findPlayerById(state, state.currentPlayerId)!.name
  const firstRound = state.round === FIRST_ROUND
  if (state.turnPhase === 'reinforce') {
    return { headline: `${playerName} recebe reforços`, hint: firstRound ? '1ª rodada: ninguém ataca' : `Troca de cartas vale ${calculateNextCardTradeArmies(state)}`, steps: [] }
  }
  if (state.turnPhase === 'attack') return { headline: `${playerName} ataca`, hint: 'Ataque é opcional', steps: [] }
  if (state.turnPhase === 'regroup') {
    return { headline: `${playerName} remaneja`, hint: state.conqueredThisTurn ? 'Conquistou: pega 1 carta' : null, steps: [] }
  }
  return { headline: `${playerName} posiciona os exércitos`, hint: '1ª rodada: ninguém ataca', steps: [] }
}
