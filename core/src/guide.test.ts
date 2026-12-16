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
  it('no lobby pede para entrar e avisa quantos faltam', () => {
    expect(describeGuide(reduceRoomEvents([joins[0]]))).toMatchObject({ headline: 'Entrem pelo QR code', tip: 'Faltam 1 para começar.' })
    expect(describeGuide(reduceRoomEvents(joins)).tip).toBeNull()
  })

  it('explica a preparação, com o neutro quando são 2', () => {
    const guide = describeGuide(reduceRoomEvents([...joins, start]))
    expect(guide.headline).toBe('Preparação do tabuleiro')
    expect(guide.steps.join(' ')).toMatch(/Neutro/)
    expect(guide.steps[1]).toMatch(/exércitos amarelos/)
    const threePlayers = reduceRoomEvents([...joins, { id: 'j3', type: 'player-joined', playerId: 'caio', name: 'Caio', color: 'green' }, { ...start, turnOrder: ['ana', 'bia', 'caio'] }])
    expect(describeGuide(threePlayers).steps.join(' ')).not.toMatch(/Neutro/)
  })

  it('guia o reforço da 1ª rodada sem ataques', () => {
    const guide = describeGuide(reduceRoomEvents([...joins, start, setup]))
    expect(guide.headline).toBe('Ana: receba seus reforços')
    expect(guide.tip).toMatch(/1ª rodada ninguém ataca/)
    expect(describeGuide(reduceRoomEvents([...joins, start, setup, reinforce('r1', 'ana')])).headline).toBe('Ana: passe a vez')
  })

  it('guia reforço, ataque e remanejamento a partir da 2ª rodada', () => {
    expect(describeGuide(reduceRoomEvents(secondRound)).tip).toMatch(/5 cartas/)
    expect(describeGuide(reduceRoomEvents([...secondRound, reinforce('r3', 'ana')])).headline).toBe('Ana: hora de atacar (se quiser)')
    const finished: RoomEvent = { id: 'f', type: 'attacks-finished', playerId: 'ana' }
    const regroup = describeGuide(reduceRoomEvents([...secondRound, reinforce('r3', 'ana'), finished]))
    expect(regroup.steps.join(' ')).not.toMatch(/pegue 1 carta/)
    expect(regroup.tip).toMatch(/Só ganha carta/)
    const conquest: RoomEvent = {
      id: 'b',
      type: 'battle-fought',
      playerId: 'ana',
      defenderPlayerId: 'bia',
      outcome: { rounds: [{ attackerDice: [6], defenderDice: [1], attackerLosses: 0, defenderLosses: 1 }], attackerArmiesBefore: 2, defenderArmiesBefore: 1, attackerArmiesAfter: 2, defenderArmiesAfter: 0, conquered: true },
    }
    const regroupAfterConquest = describeGuide(reduceRoomEvents([...secondRound, reinforce('r3', 'ana'), conquest, finished]))
    expect(regroupAfterConquest.steps.join(' ')).toMatch(/pegue 1 carta/)
    expect(regroupAfterConquest.tip).toBeNull()
  })

  it('anuncia quem venceu e o objetivo', () => {
    const guide = describeGuide(reduceRoomEvents([...secondRound, { id: 'w', type: 'game-won', playerId: 'bia', objectiveId: 'asia-africa' }]))
    expect(guide.headline).toBe('Bia venceu!')
    expect(guide.steps[0]).toBe('Objetivo: Conquistar na totalidade Ásia e África.')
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
