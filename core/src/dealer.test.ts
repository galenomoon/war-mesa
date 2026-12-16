import { describe, expect, it } from 'vitest'
import { describeGuide } from './describe-guide'
import { reduceRoomEvents } from './reduce-room-events'
import { findDealerPlayerId, rollForDealer } from './roll-for-dealer'
import type { RoomEvent } from './room-events'
import { createDiceRandom } from './test-random'

describe('sorteio do distribuidor', () => {
  it('quem tira o maior dado distribui', () => {
    const rounds = rollForDealer(['ana', 'bia', 'caio'], createDiceRandom([2, 6, 4]))
    expect(rounds).toEqual([[{ playerId: 'ana', value: 2 }, { playerId: 'bia', value: 6 }, { playerId: 'caio', value: 4 }]])
    expect(findDealerPlayerId(rounds)).toBe('bia')
  })

  it('empate no maior dado: só os empatados rolam de novo', () => {
    const rounds = rollForDealer(['ana', 'bia', 'caio'], createDiceRandom([5, 5, 1, 3, 4]))
    expect(rounds[1]).toEqual([{ playerId: 'ana', value: 3 }, { playerId: 'bia', value: 4 }])
    expect(findDealerPlayerId(rounds)).toBe('bia')
  })

  it('sem rolagens não há distribuidor', () => {
    expect(findDealerPlayerId(rollForDealer(['ana'], Math.random))).toBeNull()
  })

  it('o guia da preparação diz quem distribui', () => {
    const events: RoomEvent[] = [
      { id: 'j1', type: 'player-joined', playerId: 'ana', name: 'Ana', color: 'red' },
      { id: 'j2', type: 'player-joined', playerId: 'bia', name: 'Bia', color: 'blue' },
      { id: 'j3', type: 'player-joined', playerId: 'caio', name: 'Caio', color: 'green' },
      { id: 's', type: 'game-started', turnOrder: ['ana', 'bia', 'caio'], dealerRolls: [[{ playerId: 'ana', value: 1 }, { playerId: 'bia', value: 2 }, { playerId: 'caio', value: 6 }]] },
    ]
    const state = reduceRoomEvents(events)
    expect(state.dealerPlayerId).toBe('caio')
    expect(describeGuide(state).steps[0]).toMatch(/^Caio embaralha/)
  })
})
