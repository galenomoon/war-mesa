import { describe, expect, it } from 'vitest'
import { explainInvalidBattleOutcome, explainRejectedEvent } from './explain-rejected-event'
import { fightBattle } from './fight-battle'
import { calculateNextCardTradeArmies, INITIAL_ROOM_STATE, listHumanPlayers, reduceRoomEvents, type RoomState } from './reduce-room-events'
import { isPlayerSubmittedEvent, type RoomEvent } from './room-events'
import { createDiceRandom } from './test-random'

const joinAna: RoomEvent = { id: 'e1', type: 'player-joined', playerId: 'ana', name: 'Ana', color: 'blue' }
const joinBia: RoomEvent = { id: 'e2', type: 'player-joined', playerId: 'bia', name: 'Bia', color: 'red' }
const joinCaio: RoomEvent = { id: 'e3', type: 'player-joined', playerId: 'caio', name: 'Caio', color: 'green' }
const start: RoomEvent = { id: 'e4', type: 'game-started', turnOrder: ['ana', 'bia', 'caio'] }
const setup: RoomEvent = { id: 'e5', type: 'setup-completed', playerId: 'bia' }
const lobbyEvents = [joinAna, joinBia, joinCaio]
const firstRoundEvents = [...lobbyEvents, start, setup]

const conqueringBattle = fightBattle(4, 1, 'single-roll', createDiceRandom([6, 6, 6, 1]))

let eventCounter = 0
function nextId() {
  eventCounter++
  return `x${eventCounter}`
}

function reinforce(playerId: string, overrides: object = {}): RoomEvent {
  return { id: nextId(), type: 'reinforcements-announced', playerId, territoryCount: 10, continentIds: [], cardTrade: null, ...overrides }
}

function endTurn(playerId: string): RoomEvent {
  return { id: nextId(), type: 'turn-ended', playerId }
}

function battle(playerId: string, defenderPlayerId: string): RoomEvent {
  return { id: nextId(), type: 'battle-fought', playerId, defenderPlayerId, outcome: conqueringBattle }
}

const secondRoundEvents = [
  ...firstRoundEvents,
  ...['ana', 'bia', 'caio'].flatMap((playerId) => [reinforce(playerId), endTurn(playerId)]),
]
const attackEvents = [...secondRoundEvents, reinforce('ana')]
const attackState = reduceRoomEvents(attackEvents)

describe('estado da sala', () => {
  it('começa vazia e no lobby', () => {
    expect(reduceRoomEvents([])).toEqual(INITIAL_ROOM_STATE)
  })

  it('a primeira da ordem começa a rodada 1, depois da preparação', () => {
    const state = reduceRoomEvents(firstRoundEvents)
    expect(state.status).toBe('playing')
    expect(state.currentPlayerId).toBe('ana')
    expect(state.round).toBe(1)
    expect(state.setupCompleted).toBe(true)
    expect(state.turnPhase).toBe('reinforce')
    expect(state.feed.map((entry) => entry.kind)).toEqual(['turn', 'setup'])
  })

  it('com 2 jogadores entra um exército neutro na primeira cor livre', () => {
    const state = reduceRoomEvents([{ ...joinAna, color: 'yellow' }, joinBia, { ...start, turnOrder: ['ana', 'bia'] }])
    const neutral = state.players.find((player) => player.isNeutral)!
    expect(neutral).toMatchObject({ id: 'neutral', name: 'Neutro', color: 'blue' })
    expect(listHumanPlayers(state).map((player) => player.id)).toEqual(['ana', 'bia'])
    expect(state.turnOrder).toEqual(['ana', 'bia'])
  })

  it('na 1ª rodada o reforço leva direto a passar a vez', () => {
    expect(reduceRoomEvents([...firstRoundEvents, reinforce('ana')]).turnPhase).toBe('finish')
  })

  it('passa a vez em ordem, abre nova rodada e volta para o reforço', () => {
    const state = reduceRoomEvents(secondRoundEvents)
    expect(state.currentPlayerId).toBe('ana')
    expect(state.round).toBe(2)
    expect(state.turnPhase).toBe('reinforce')
  })

  it('a partir da 2ª rodada o reforço abre os ataques e a conquista é lembrada até o fim do turno', () => {
    expect(attackState.turnPhase).toBe('attack')
    const afterBattle = reduceRoomEvents([...attackEvents, battle('ana', 'bia'), { id: 'f1', type: 'attacks-finished', playerId: 'ana' }])
    expect(afterBattle.conqueredThisTurn).toBe(true)
    expect(afterBattle.turnPhase).toBe('regroup')
    expect(afterBattle.feed.at(-2)).toMatchObject({ kind: 'battle', attackerPlayerId: 'ana', defenderPlayerId: 'bia' })
    const nextTurn = reduceRoomEvents([...attackEvents, battle('ana', 'bia'), endTurn('ana')])
    expect(nextTurn.conqueredThisTurn).toBe(false)
  })

  it('pula quem foi eliminado', () => {
    const state = reduceRoomEvents([...attackEvents, { id: 'k1', type: 'player-eliminated', playerId: 'ana', eliminatedPlayerId: 'bia' }, endTurn('ana')])
    expect(state.currentPlayerId).toBe('caio')
    expect(state.players.find((player) => player.id === 'bia')!.eliminatedByPlayerId).toBe('ana')
  })

  it('continua com o mesmo jogador quando todos os outros saíram', () => {
    const state = reduceRoomEvents([
      ...attackEvents,
      { id: 'k1', type: 'player-eliminated', playerId: 'ana', eliminatedPlayerId: 'bia' },
      { id: 'k2', type: 'player-eliminated', playerId: 'ana', eliminatedPlayerId: 'caio' },
      endTurn('ana'),
    ])
    expect(state.currentPlayerId).toBe('ana')
    expect(state.round).toBe(3)
  })

  it('calcula o reforço com troca de cartas e avança o contador de trocas', () => {
    const state = reduceRoomEvents([
      ...firstRoundEvents,
      reinforce('ana', { territoryCount: 12, continentIds: ['oceania'], cardTrade: { ownedCardTerritories: 1 } }),
    ])
    expect(state.cardTradeCount).toBe(1)
    expect(calculateNextCardTradeArmies(state)).toBe(6)
    expect(state.feed.at(-1)).toMatchObject({
      kind: 'reinforcements',
      playerId: 'ana',
      breakdown: {
        territoryCount: 12,
        territoryArmies: 6,
        continentBonuses: [{ continentId: 'oceania', name: 'Oceania', armies: 2 }],
        cardTrade: { tradeNumber: 1, armies: 4, ownedCardTerritoryArmies: 2 },
        totalArmies: 14,
      },
    })
    expect(reduceRoomEvents([...firstRoundEvents, reinforce('ana')]).feed.at(-1)).toMatchObject({ breakdown: { cardTrade: null, totalArmies: 5 } })
  })

  it('registra a vitória e encerra a partida', () => {
    const state = reduceRoomEvents([...attackEvents, { id: 'w', type: 'game-won', playerId: 'caio', objectiveId: 'asia-africa' }])
    expect(state.status).toBe('finished')
    expect(state.winner).toEqual({ playerId: 'caio', objectiveId: 'asia-africa' })
  })

  it('separa os eventos que os jogadores podem enviar', () => {
    expect(isPlayerSubmittedEvent(joinAna)).toBe(false)
    expect(isPlayerSubmittedEvent(endTurn('ana'))).toBe(true)
  })
})

describe('validação no lobby', () => {
  const lobby = reduceRoomEvents(lobbyEvents)

  it('aceita uma entrada válida', () => {
    expect(explainRejectedEvent(INITIAL_ROOM_STATE, joinAna)).toBeNull()
  })

  it('explica nome vazio, comprido demais e cor inexistente', () => {
    expect(explainRejectedEvent(lobby, { ...joinAna, name: '  ', color: 'black' })).toMatch(/Digite um nome/)
    expect(explainRejectedEvent(lobby, { ...joinAna, name: 'x'.repeat(21), color: 'black' })).toMatch(/no máximo 20/)
    expect(explainRejectedEvent(lobby, { ...joinAna, color: 'pink' as never })).toMatch(/6 cores/)
  })

  it('não deixa repetir cor nem passar de 6 jogadores', () => {
    expect(explainRejectedEvent(lobby, { ...joinAna, playerId: 'z' })).toBe('O Azul já foi escolhido por outro jogador.')
    const fullLobby: RoomState = { ...lobby, players: Array.from({ length: 6 }, (_, index) => ({ ...lobby.players[0], id: `p${index}` })) }
    expect(explainRejectedEvent(fullLobby, { ...joinAna, color: 'black' })).toMatch(/máximo/)
  })

  it('não deixa entrar depois do início', () => {
    expect(explainRejectedEvent(attackState, { ...joinAna, color: 'black' })).toBe('A partida já começou.')
  })

  it('exige 2 jogadores e uma ordem com todos eles', () => {
    expect(explainRejectedEvent(reduceRoomEvents([joinAna]), { ...start, turnOrder: ['ana'] })).toMatch(/pelo menos 2/)
    expect(explainRejectedEvent(reduceRoomEvents([joinAna, joinBia]), { ...start, turnOrder: ['bia', 'ana'] })).toBeNull()
    expect(explainRejectedEvent(lobby, { ...start, turnOrder: ['ana', 'ana', 'caio'] })).toMatch(/exatamente uma vez/)
  })
})

describe('validação durante a partida', () => {
  const beforeSetup = reduceRoomEvents([...lobbyEvents, start])
  const firstRound = reduceRoomEvents(firstRoundEvents)

  it('exige partida em andamento e um jogador de verdade', () => {
    expect(explainRejectedEvent(reduceRoomEvents(lobbyEvents), endTurn('ana'))).toBe('A partida ainda não começou.')
    const finished = reduceRoomEvents([...attackEvents, { id: 'w', type: 'game-won', playerId: 'ana', objectiveId: 'asia-africa' }])
    expect(explainRejectedEvent(finished, endTurn('ana'))).toBe('A partida já terminou.')
    expect(explainRejectedEvent(firstRound, endTurn('ninguem'))).toBe('Esse jogador não está na sala.')
    const withNeutral = reduceRoomEvents([joinAna, joinBia, { ...start, turnOrder: ['ana', 'bia'] }])
    expect(explainRejectedEvent(withNeutral, { id: 's', type: 'setup-completed', playerId: 'neutral' })).toBe('Esse jogador não está na sala.')
  })

  it('exige a preparação do tabuleiro uma única vez antes de jogar', () => {
    expect(explainRejectedEvent(beforeSetup, reinforce('ana'))).toBe('Antes, terminem a preparação do tabuleiro.')
    expect(explainRejectedEvent(beforeSetup, setup)).toBeNull()
    expect(explainRejectedEvent(firstRound, setup)).toBe('A preparação do tabuleiro já foi concluída.')
  })

  it('exige a vez do jogador', () => {
    expect(explainRejectedEvent(firstRound, reinforce('bia'))).toBe('Agora é a vez de Ana.')
  })

  it('segue as fases do turno', () => {
    expect(explainRejectedEvent(firstRound, endTurn('ana'))).toMatch(/reforços antes de passar/)
    expect(explainRejectedEvent(firstRound, battle('ana', 'bia'))).toMatch(/1ª rodada ninguém ataca/)
    const secondRound = reduceRoomEvents(secondRoundEvents)
    expect(explainRejectedEvent(secondRound, battle('ana', 'bia'))).toMatch(/Primeiro receba/)
    expect(explainRejectedEvent(attackState, reinforce('ana'))).toBe('Você já recebeu os reforços deste turno.')
    expect(explainRejectedEvent(attackState, { id: 'f', type: 'attacks-finished', playerId: 'ana' })).toBeNull()
    const regroup = reduceRoomEvents([...attackEvents, { id: 'f', type: 'attacks-finished', playerId: 'ana' }])
    expect(explainRejectedEvent(regroup, battle('ana', 'bia'))).toBe('Você já encerrou os ataques deste turno.')
    expect(explainRejectedEvent(regroup, endTurn('ana'))).toBeNull()
  })

  it('valida o reforço', () => {
    expect(explainRejectedEvent(firstRound, reinforce('ana', { territoryCount: 0 }))).toMatch(/pelo menos 1/)
    expect(explainRejectedEvent(firstRound, reinforce('ana', { continentIds: ['mars'] }))).toBe('Continente desconhecido.')
    expect(explainRejectedEvent(firstRound, reinforce('ana', { continentIds: ['oceania', 'oceania'] }))).toMatch(/uma vez/)
    expect(explainRejectedEvent(firstRound, reinforce('ana', { territoryCount: 5, continentIds: ['asia'] }))).toMatch(/somam 12 territórios/)
    expect(explainRejectedEvent(firstRound, reinforce('ana', { cardTrade: { ownedCardTerritories: 5 } }))).toMatch(/de 0 a 3/)
    expect(explainRejectedEvent(firstRound, reinforce('ana', { cardTrade: { ownedCardTerritories: 1 } }))).toBeNull()
    expect(explainRejectedEvent(firstRound, reinforce('ana'))).toBeNull()
  })

  it('valida o alvo de batalha e de eliminação', () => {
    expect(explainRejectedEvent(attackState, battle('ana', 'bia'))).toBeNull()
    expect(explainRejectedEvent(attackState, battle('ana', 'ninguem'))).toMatch(/não está na sala/)
    expect(explainRejectedEvent(attackState, battle('ana', 'ana'))).toMatch(/atacar a si mesmo/)
    const eliminate: RoomEvent = { id: 'x', type: 'player-eliminated', playerId: 'ana', eliminatedPlayerId: 'ana' }
    expect(explainRejectedEvent(attackState, eliminate)).toMatch(/eliminar a si mesmo/)
    expect(explainRejectedEvent(attackState, { ...eliminate, eliminatedPlayerId: 'bia' })).toBeNull()
    const afterElimination = reduceRoomEvents([...attackEvents, { ...eliminate, eliminatedPlayerId: 'bia' }])
    expect(explainRejectedEvent(afterElimination, battle('ana', 'bia'))).toBe('Bia já foi eliminado.')
  })

  it('deixa qualquer jogador vivo declarar vitória, mesmo fora da vez', () => {
    const won: RoomEvent = { id: 'w', type: 'game-won', playerId: 'caio', objectiveId: 'asia-africa' }
    expect(explainRejectedEvent(attackState, won)).toBeNull()
    const afterElimination = reduceRoomEvents([...attackEvents, { id: 'k', type: 'player-eliminated', playerId: 'ana', eliminatedPlayerId: 'caio' }])
    expect(explainRejectedEvent(afterElimination, won)).toMatch(/eliminado não pode/)
  })
})

describe('conferência da batalha enviada', () => {
  const baseOutcome = fightBattle(5, 3, 'single-roll', createDiceRandom([6, 5, 4, 3, 2, 1]))

  it('aceita uma batalha verdadeira', () => {
    expect(explainInvalidBattleOutcome(baseOutcome)).toBeNull()
  })

  it('recusa batalhas adulteradas', () => {
    const firstRound = baseOutcome.rounds[0]
    expect(explainInvalidBattleOutcome({ ...baseOutcome, attackerArmiesBefore: 1 })).toMatch(/pelo menos 2/)
    expect(explainInvalidBattleOutcome({ ...baseOutcome, rounds: [] })).toMatch(/pelo menos uma rolagem/)
    expect(explainInvalidBattleOutcome({ ...baseOutcome, rounds: [{ ...firstRound, attackerDice: [6, 5] }] })).toMatch(/ataque rola 3/)
    expect(explainInvalidBattleOutcome({ ...baseOutcome, rounds: [{ ...firstRound, defenderDice: [3] }] })).toMatch(/defesa rola 3/)
    expect(explainInvalidBattleOutcome({ ...baseOutcome, rounds: [{ ...firstRound, attackerDice: [7, 5, 4] }] })).toMatch(/1 a 6/)
    expect(explainInvalidBattleOutcome({ ...baseOutcome, rounds: [{ ...firstRound, attackerLosses: 3 }] })).toMatch(/perdas/)
    expect(explainInvalidBattleOutcome({ ...baseOutcome, attackerArmiesAfter: 9 })).toMatch(/restantes/)
    expect(explainInvalidBattleOutcome({ ...baseOutcome, conquered: false })).toMatch(/conquistado/)
  })

  it('recusa rolagens depois do fim da batalha', () => {
    expect(explainInvalidBattleOutcome({ ...conqueringBattle, rounds: [...conqueringBattle.rounds, ...conqueringBattle.rounds] })).toMatch(/já ter acabado/)
  })
})
