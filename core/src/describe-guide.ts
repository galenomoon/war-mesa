import { describeObjective, findObjectiveById } from './objectives'
import { calculateNextCardTradeArmies, findPlayerById, FIRST_ROUND, type RoomState } from './reduce-room-events'
import { CARDS_THAT_FORCE_TRADE, MIN_PLAYERS, type PlayerColor } from './war-rules'

const NEUTRAL_COLOR_PHRASES: Record<PlayerColor, string> = {
  blue: 'azuis',
  yellow: 'amarelos',
  red: 'vermelhos',
  black: 'pretos',
  white: 'brancos',
  green: 'verdes',
}

export type Guide = { headline: string; steps: string[]; tip: string | null }

function describeLobbyGuide(state: RoomState): Guide {
  const missing = Math.max(0, MIN_PLAYERS - state.players.length)
  return {
    headline: missing > 0 ? 'Entrem pelo QR code' : 'Todos dentro? Toquem em “Começar partida”',
    steps: [
      'Cada um aponta a câmera do celular para o QR code.',
      'Escolham nome e cor: a cor é a dos exércitos de plástico de cada um.',
      'Ao começar, o app sorteia a ordem de jogo e um objetivo secreto para cada um.',
    ],
    tip: missing > 0 ? `Faltam ${missing} para começar.` : null,
  }
}

function describeSetupGuide(state: RoomState): Guide {
  const neutral = state.players.find((player) => player.isNeutral)
  const dealTo = neutral ? 'entre vocês dois e um monte do Neutro (três montes iguais)' : 'entre todos, uma por vez'
  return {
    headline: 'Preparação do tabuleiro',
    steps: [
      `Separem as cartas de território, tirem os 2 coringas, embaralhem e distribuam ${dealTo}.`,
      `Cada um põe 1 exército da sua cor em cada território das suas cartas${neutral ? `; nos do Neutro vão exércitos ${NEUTRAL_COLOR_PHRASES[neutral.color]}` : ''}.`,
      'Devolvam as cartas ao monte com os coringas e embaralhem: elas viram o monte de troca.',
      'Cada um abre a aba Objetivo no celular e lê o seu sem mostrar para ninguém.',
    ],
    tip: 'Quando o tabuleiro estiver montado, qualquer um toca em “Tabuleiro pronto” no celular.',
  }
}

function describeReinforceGuide(state: RoomState, playerName: string): Guide {
  const firstRound = state.round === FIRST_ROUND
  return {
    headline: `${playerName}: receba seus reforços`,
    steps: [
      'Conte quantos territórios você tem no tabuleiro e coloque o número na aba Reforço.',
      'Marque os continentes que são inteiramente seus: cada um dá um bônus.',
      `Se tiver 3 cartas com o mesmo símbolo ou 3 símbolos diferentes (coringa vale qualquer um), pode trocar: a próxima troca vale ${calculateNextCardTradeArmies(state)}.`,
      'Toque em “Mostrar na TV” e coloque os exércitos no tabuleiro.',
    ],
    tip: firstRound
      ? 'Na 1ª rodada ninguém ataca: cada um só recebe e coloca seus reforços.'
      : `Com ${CARDS_THAT_FORCE_TRADE} cartas na mão a troca é obrigatória. Exércitos de bônus de continente vão só naquele continente.`,
  }
}

function describeAttackGuide(playerName: string): Guide {
  return {
    headline: `${playerName}: hora de atacar (se quiser)`,
    steps: [
      'Ataque de um território seu para um território vizinho de outra cor (as linhas e fronteiras mostram os vizinhos).',
      'O território que ataca precisa de pelo menos 2 exércitos: 1 sempre fica para trás.',
      'No celular escolha quem defende, quantos exércitos tem cada lado e role os dados.',
      'Quando não quiser mais atacar, toque em “Terminar ataques”.',
    ],
    tip: 'O celular mostra a chance de conquistar antes de você rolar. Acima de 70% costuma valer a pena.',
  }
}

function describeRegroupGuide(state: RoomState, playerName: string): Guide {
  return {
    headline: `${playerName}: remaneje e passe a vez`,
    steps: [
      'Se quiser, mova exércitos entre territórios seus que fazem fronteira.',
      'Todo território precisa continuar com pelo menos 1 exército.',
      ...(state.conqueredThisTurn ? ['Você conquistou território neste turno: pegue 1 carta do monte.'] : []),
      'Toque em “Passar a vez”.',
    ],
    tip: state.conqueredThisTurn ? null : 'Só ganha carta quem conquista pelo menos 1 território no turno.',
  }
}

function describeFinishedGuide(state: RoomState): Guide {
  const winner = findPlayerById(state, state.winner!.playerId)!
  return {
    headline: `${winner.name} venceu!`,
    steps: [`Objetivo: ${describeObjective(findObjectiveById(state.winner!.objectiveId))}`],
    tip: 'Para jogar de novo, criem uma sala nova.',
  }
}

export function describeGuide(state: RoomState): Guide {
  if (state.status === 'lobby') return describeLobbyGuide(state)
  if (state.status === 'finished') return describeFinishedGuide(state)
  if (!state.setupCompleted) return describeSetupGuide(state)
  const playerName = findPlayerById(state, state.currentPlayerId)!.name
  if (state.turnPhase === 'reinforce') return describeReinforceGuide(state, playerName)
  if (state.turnPhase === 'attack') return describeAttackGuide(playerName)
  if (state.turnPhase === 'regroup') return describeRegroupGuide(state, playerName)
  return {
    headline: `${playerName}: passe a vez`,
    steps: ['Na 1ª rodada não há ataques nem remanejamento.', 'Toque em “Passar a vez” para o próximo colocar os reforços.'],
    tip: 'Os ataques começam na 2ª rodada.',
  }
}
