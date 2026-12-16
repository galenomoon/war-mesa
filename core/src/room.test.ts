import { describe, expect, it } from 'vitest'
import { explainInvalidBattleOutcome, explainRejectedEvent } from './explain-rejected-event'
import { fightBattle } from './fight-battle'
import { calculateNextCardTradeArmies, INITIAL_ROOM_STATE, reduceRoomEvents, type RoomState } from './reduce-room-events'
import { isPlayerSubmittedEvent, type RoomEvent } from './room-events'
import { createDiceRandom } from './test-random'

const joinAna: RoomEvent = { id: 'e1', type: 'player-joined', playerId: 'ana', name: 'Ana', color: 'blue' }
const joinBia: RoomEvent = { id: 'e2', type: 'player-joined', playerId: 'bia', name: 'Bia', color: 'red' }
const joinCaio: RoomEvent = { id: 'e3', type: 'player-joined', playerId: 'caio', name: 'Caio', color: 'green' }
const start: RoomEvent = { id: 'e4', type: 'game-started', turnOrder: ['ana', 'bia', 'caio'] }
const lobbyEvents = [joinAna, joinBia, joinCaio]
const playingState = reduceRoomEvents([...lobbyEvents, start])

const conqueringBattle = fightBattle(4, 1, 'single-roll', createDiceRandom([6, 6, 6, 1]))

function endTurn(playerId: string, id: string): RoomEvent {
  return { id, type: 'turn-ended', playerId }
}

describe('estado da sala', () => {
  it('começa vazia e no lobby', () => {
    expect(reduceRoomEvents([])).toEqual(INITIAL_ROOM_STATE)
  })

  it('a primeira da ordem começa a rodada 1', () => {
    expect(playingState.status).toBe('playing')
    expect(playingState.currentPlayerId).toBe('ana')
    expect(playingState.round).toBe(1)
    expect(playingState.feed).toEqual([{ eventId: 'e4', kind: 'turn', playerId: 'ana', round: 1 }])
  })

  it('passa a vez em ordem e abre nova rodada ao voltar ao início', () => {
    const state = reduceRoomEvents([...lobbyEvents, start, endTurn('ana', 't1'), endTurn('bia', 't2'), endTurn('caio', 't3')])
    expect(state.currentPlayerId).toBe('ana')
    expect(state.round).toBe(2)
  })

  it('pula quem foi eliminado', () => {
    const state = reduceRoomEvents([
      ...lobbyEvents,
      start,
      { id: 'x1', type: 'player-eliminated', playerId: 'ana', eliminatedPlayerId: 'bia' },
      endTurn('ana', 't1'),
    ])
    expect(state.currentPlayerId).toBe('caio')
    expect(state.players.find((player) => player.id === 'bia')!.eliminatedByPlayerId).toBe('ana')
  })

  it('continua com o mesmo jogador quando todos os outros saíram', () => {
    const state = reduceRoomEvents([
      ...lobbyEvents,
      start,
      { id: 'x1', type: 'player-eliminated', playerId: 'ana', eliminatedPlayerId: 'bia' },
      { id: 'x2', type: 'player-eliminated', playerId: 'ana', eliminatedPlayerId: 'caio' },
      endTurn('ana', 't1'),
    ])
    expect(state.currentPlayerId).toBe('ana')
    expect(state.round).toBe(2)
  })

  it('registra a batalha no histórico', () => {
    const state = reduceRoomEvents([...lobbyEvents, start, { id: 'b1', type: 'battle-fought', playerId: 'ana', defenderPlayerId: 'bia', outcome: conqueringBattle }])
    expect(state.feed.at(-1)).toEqual({ eventId: 'b1', kind: 'battle', attackerPlayerId: 'ana', defenderPlayerId: 'bia', outcome: conqueringBattle })
  })

  it('calcula o reforço com troca de cartas e avança o contador de trocas', () => {
    const state = reduceRoomEvents([
      ...lobbyEvents,
      start,
      { id: 'r1', type: 'reinforcements-announced', playerId: 'ana', territoryCount: 12, continentIds: ['oceania'], cardTrade: { ownedCardTerritories: 1 } },
      { id: 'r2', type: 'reinforcements-announced', playerId: 'ana', territoryCount: 12, continentIds: [], cardTrade: null },
    ])
    expect(state.cardTradeCount).toBe(1)
    expect(calculateNextCardTradeArmies(state)).toBe(6)
    expect(state.feed.at(-2)).toEqual({
      eventId: 'r1',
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
    expect(state.feed.at(-1)).toMatchObject({ breakdown: { cardTrade: null, totalArmies: 6 } })
  })

  it('separa os eventos que os jogadores podem enviar', () => {
    expect(isPlayerSubmittedEvent(joinAna)).toBe(false)
    expect(isPlayerSubmittedEvent(endTurn('ana', 't'))).toBe(true)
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
    expect(explainRejectedEvent(playingState, { ...joinAna, color: 'black' })).toBe('A partida já começou.')
  })

  it('exige 2 jogadores e uma ordem com todos eles', () => {
    expect(explainRejectedEvent(reduceRoomEvents([joinAna]), { ...start, turnOrder: ['ana'] })).toMatch(/pelo menos 2/)
    expect(explainRejectedEvent(reduceRoomEvents([joinAna, joinBia]), { ...start, turnOrder: ['bia', 'ana'] })).toBeNull()
    expect(explainRejectedEvent(lobby, { ...start, turnOrder: ['ana', 'ana', 'caio'] })).toMatch(/exatamente uma vez/)
    expect(explainRejectedEvent(lobby, start)).toBeNull()
  })
})

describe('validação durante a partida', () => {
  it('exige partida começada e a vez do jogador', () => {
    expect(explainRejectedEvent(reduceRoomEvents(lobbyEvents), endTurn('ana', 't'))).toBe('A partida ainda não começou.')
    expect(explainRejectedEvent(playingState, endTurn('bia', 't'))).toBe('Agora é a vez de Ana.')
    expect(explainRejectedEvent(playingState, endTurn('ana', 't'))).toBeNull()
  })

  it('valida o reforço', () => {
    const announce = (overrides: object): RoomEvent => ({
      id: 'r',
      type: 'reinforcements-announced',
      playerId: 'ana',
      territoryCount: 10,
      continentIds: [],
      cardTrade: null,
      ...overrides,
    })
    expect(explainRejectedEvent(playingState, announce({ territoryCount: 0 }))).toMatch(/pelo menos 1/)
    expect(explainRejectedEvent(playingState, announce({ continentIds: ['mars'] }))).toBe('Continente desconhecido.')
    expect(explainRejectedEvent(playingState, announce({ continentIds: ['oceania', 'oceania'] }))).toMatch(/uma vez/)
    expect(explainRejectedEvent(playingState, announce({ territoryCount: 5, continentIds: ['asia'] }))).toMatch(/somam 12 territórios/)
    expect(explainRejectedEvent(playingState, announce({ cardTrade: { ownedCardTerritories: 5 } }))).toMatch(/de 0 a 3/)
    expect(explainRejectedEvent(playingState, announce({ cardTrade: { ownedCardTerritories: 1 } }))).toBeNull()
    expect(explainRejectedEvent(playingState, announce({}))).toBeNull()
  })

  it('valida o alvo de batalha e de eliminação', () => {
    const battle: RoomEvent = { id: 'b', type: 'battle-fought', playerId: 'ana', defenderPlayerId: 'bia', outcome: conqueringBattle }
    expect(explainRejectedEvent(playingState, battle)).toBeNull()
    expect(explainRejectedEvent(playingState, { ...battle, defenderPlayerId: 'ninguem' })).toMatch(/não está na sala/)
    expect(explainRejectedEvent(playingState, { ...battle, defenderPlayerId: 'ana' })).toMatch(/atacar a si mesmo/)
    const eliminate: RoomEvent = { id: 'x', type: 'player-eliminated', playerId: 'ana', eliminatedPlayerId: 'ana' }
    expect(explainRejectedEvent(playingState, eliminate)).toMatch(/eliminar a si mesmo/)
    expect(explainRejectedEvent(playingState, { ...eliminate, eliminatedPlayerId: 'bia' })).toBeNull()
    const afterElimination = reduceRoomEvents([...lobbyEvents, start, { ...eliminate, eliminatedPlayerId: 'bia' }])
    expect(explainRejectedEvent(afterElimination, battle)).toBe('Bia já foi eliminado.')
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
    const finished = fightBattle(4, 1, 'single-roll', createDiceRandom([6, 6, 6, 1]))
    expect(explainInvalidBattleOutcome({ ...finished, rounds: [...finished.rounds, ...finished.rounds] })).toMatch(/já ter acabado/)
  })
})
