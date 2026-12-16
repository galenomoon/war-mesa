import type { PlayerColor, RoomEvent } from '@war-mesa/core'
import { requestApi } from './request-api'

export type SequencedRoomEvent = { sequence: number; event: RoomEvent }

export function createRoomOnServer() {
  return requestApi<{ code: string }>('/api/rooms', { method: 'POST' })
}

export function joinRoomOnServer(roomCode: string, name: string, color: PlayerColor) {
  return requestApi<{ playerId: string; playerToken: string; event: SequencedRoomEvent }>(`/api/rooms/${roomCode}/players`, {
    method: 'POST',
    body: { eventId: crypto.randomUUID(), name, color },
  })
}

export function startGameOnServer(roomCode: string, playerToken: string) {
  return requestApi<SequencedRoomEvent>(`/api/rooms/${roomCode}/start`, {
    method: 'POST',
    body: { eventId: crypto.randomUUID() },
    token: playerToken,
  })
}

export function submitRoomEvent(roomCode: string, event: RoomEvent, playerToken: string) {
  return requestApi<SequencedRoomEvent>(`/api/rooms/${roomCode}/events`, { method: 'POST', body: event, token: playerToken })
}

export function fetchRoomEventsAfter(roomCode: string, afterSequence: number) {
  return requestApi<{ events: SequencedRoomEvent[] }>(`/api/rooms/${roomCode}/events?after=${afterSequence}`)
}

export function fetchOwnObjective(roomCode: string, playerToken: string) {
  return requestApi<{ objectiveId: string }>(`/api/rooms/${roomCode}/objective`, { token: playerToken })
}
