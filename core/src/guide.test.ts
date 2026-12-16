import { describe, expect, it } from 'vitest'
import { describeGuide } from './describe-guide'
import { countUnpairedDice, explainDiceDuel, pairBattleDice } from './explain-battle-round'
import { reduceRoomEvents } from './reduce-room-events'
import type { RoomEvent } from './room-events'

const joins: RoomEvent[] = [
  { id: 'j1', type: 'player-joined', playerId: 'ana', name: 'Ana', color: 'blue' },
  { id: 'j2', type: 'player-joined', playerId: 'bia', name: 'Bia', color: 'red' },
]
const start: RoomEvent = { id: 's', type: 'game-started', turnOrder: ['ana', 'bia'] }
const setup: RoomEvent = { id: 'p', type: 'setup-completed', playerId: 'ana' }
const reinforce = (id: string, playerId: string): RoomEvent => ({
  id,
  type: 'reinforcements-announced',
  playerId,
  territoryCount: 10,
  continentIds: [],
  cardTrade: null,
})
const endTurn = (id: string, playerId: string): RoomEvent => ({ id, type: 'turn-ended', playerId })
const secondRound = [...joins, start, setup, reinforce('r1', 'ana'), endTurn('t1', 'ana'), reinforce('r2', 'bia'), endTurn('t2', 'bia')]

describe('guia da partida', () => {
  it('no lobby pede o QR code', () => {
    expect(describeGuide(reduceRoomEvents(joins)).headline).toBe('Escaneiem o QR code')
  })

  it('lista a montagem do tabuleiro, com o neutro quando são 2', () => {
    const guide = describeGuide(reduceRoomEvents([...joins, start]))
    expect(guide.headline).toBe('Montem o tabuleiro')
    expect(guide.hint).toBe('O Neutro joga com os exércitos amarelos e nunca ataca.')
    expect(guide.steps[0]).toMatch(/o Neutro também recebe/)
    const threePlayers = reduceRoomEvents([...joins, { id: 'j3', type: 'player-joined', playerId: 'caio', name: 'Caio', color: 'green' }, { ...start, turnOrder: ['ana', 'bia', 'caio'] }])
    expect(describeGuide(threePlayers).hint).toBeNull()
    expect(describeGuide(threePlayers).steps[0]).not.toMatch(/Neutro/)
  })

  it('na 1ª rodada só reforça e posiciona', () => {
    expect(describeGuide(reduceRoomEvents([...joins, start, setup]))).toEqual({ headline: 'Ana recebe reforços', hint: '1ª rodada: ninguém ataca', steps: [] })
    expect(describeGuide(reduceRoomEvents([...joins, start, setup, reinforce('r1', 'ana')])).headline).toBe('Ana posiciona os exércitos')
  })

  it('a partir da 2ª rodada: reforça, ataca e remaneja', () => {
    expect(describeGuide(reduceRoomEvents(secondRound)).hint).toBe('Troca de cartas vale 4')
    expect(describeGuide(reduceRoomEvents([...secondRound, reinforce('r3', 'ana')])).headline).toBe('Ana ataca')
    const finished: RoomEvent = { id: 'f', type: 'attacks-finished', playerId: 'ana' }
    expect(describeGuide(reduceRoomEvents([...secondRound, reinforce('r3', 'ana'), finished]))).toEqual({ headline: 'Ana remaneja', hint: 'Só entre vizinhos, cada exército 1 vez', steps: [] })
    const conquest: RoomEvent = {
      id: 'b',
      type: 'battle-fought',
      playerId: 'ana',
      defenderPlayerId: 'bia',
      outcome: { rounds: [{ attackerDice: [6], defenderDice: [1], attackerLosses: 0, defenderLosses: 1 }], attackerArmiesBefore: 2, defenderArmiesBefore: 1, attackerArmiesAfter: 2, defenderArmiesAfter: 0, conquered: true },
    }
    expect(describeGuide(reduceRoomEvents([...secondRound, reinforce('r3', 'ana'), conquest, finished])).hint).toBe('Conquistou: pega 1 carta')
  })

  it('anuncia quem venceu e o objetivo', () => {
    const guide = describeGuide(reduceRoomEvents([...secondRound, { id: 'w', type: 'game-won', playerId: 'bia', objectiveId: 'asia-africa' }]))
    expect(guide).toEqual({ headline: 'Bia venceu!', hint: 'Conquistar na totalidade Ásia e África.', steps: [] })
  })
})

describe('explicação dos dados', () => {
  const round = { attackerDice: [6, 4, 2], defenderDice: [5, 4], attackerLosses: 1, defenderLosses: 1 }

  it('forma os pares do maior para o menor', () => {
    expect(pairBattleDice(round)).toEqual([
      { attackerDie: 6, defenderDie: 5, winner: 'attacker' },
      { attackerDie: 4, defenderDie: 4, winner: 'defender' },
    ])
    expect(countUnpairedDice(round)).toBe(1)
  })

  it('explica cada duelo em palavras', () => {
    expect(explainDiceDuel({ attackerDie: 6, defenderDie: 5, winner: 'attacker' })).toBe('6 contra 5: ataque vence')
    expect(explainDiceDuel({ attackerDie: 4, defenderDie: 4, winner: 'defender' })).toBe('4 contra 4: empate fica com a defesa')
    expect(explainDiceDuel({ attackerDie: 2, defenderDie: 5, winner: 'defender' })).toBe('2 contra 5: defesa vence')
  })
})
