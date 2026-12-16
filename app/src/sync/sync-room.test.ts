import { beforeEach, describe, expect, it, vi } from 'vitest'
import { warMesaDatabase } from '../database/war-mesa-database'
import { syncRoom } from './sync-room'

const ROOM_CODE = 'AB23'
const turnEnded = { id: 'e-turn', type: 'turn-ended' as const, playerId: 'ana' }

function respondWith(status: number, body: unknown) {
  return Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }))
}

beforeEach(async () => {
  await Promise.all(warMesaDatabase.tables.map((table) => table.clear()))
  await warMesaDatabase.seats.put({ roomCode: ROOM_CODE, playerId: 'ana', playerToken: 'token' })
  await warMesaDatabase.pendingEvents.add({ id: turnEnded.id, roomCode: ROOM_CODE, queuedAt: 1, event: turnEnded })
})

describe('sincronização da sala', () => {
  it('envia a jogada da fila, guarda como confirmada e puxa as novidades', async () => {
    const fetchMock = vi.fn((url: string, init?: RequestInit) => {
      if (init?.method === 'POST') return respondWith(201, { sequence: 7, event: turnEnded })
      if (url.includes('/events?after=7')) return respondWith(200, { events: [] })
      return respondWith(500, {})
    })
    vi.stubGlobal('fetch', fetchMock)
    await syncRoom(ROOM_CODE)
    expect(await warMesaDatabase.pendingEvents.count()).toBe(0)
    expect(await warMesaDatabase.confirmedEvents.get([ROOM_CODE, 7])).toMatchObject({ event: turnEnded })
  })

  it('desfaz a jogada recusada pelo servidor e guarda o motivo', async () => {
    vi.stubGlobal('fetch', vi.fn((_url: string, init?: RequestInit) => {
      if (init?.method === 'POST') return respondWith(409, { error: 'Agora é a vez de Bia.' })
      return respondWith(200, { events: [] })
    }))
    await syncRoom(ROOM_CODE)
    expect(await warMesaDatabase.pendingEvents.count()).toBe(0)
    expect((await warMesaDatabase.rejections.toArray())[0].message).toBe('Agora é a vez de Bia.')
  })

  it('mantém a jogada na fila quando está sem internet', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))))
    await expect(syncRoom(ROOM_CODE)).rejects.toThrow()
    expect(await warMesaDatabase.pendingEvents.count()).toBe(1)
  })
})
