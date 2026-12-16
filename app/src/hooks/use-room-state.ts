import { reduceRoomEvents } from '@war-mesa/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { warMesaDatabase } from '../database/war-mesa-database'

async function loadRoomSnapshot(roomCode: string) {
  const [confirmed, pending] = await Promise.all([
    warMesaDatabase.confirmedEvents.where('roomCode').equals(roomCode).sortBy('sequence'),
    warMesaDatabase.pendingEvents.where('roomCode').equals(roomCode).sortBy('queuedAt'),
  ])
  const confirmedIds = new Set(confirmed.map((record) => record.event.id))
  const unconfirmedPending = pending.filter((record) => !confirmedIds.has(record.id))
  return {
    state: reduceRoomEvents([...confirmed.map((record) => record.event), ...unconfirmedPending.map((record) => record.event)]),
    pendingCount: unconfirmedPending.length,
  }
}

export function useRoomState(roomCode: string) {
  return useLiveQuery(() => loadRoomSnapshot(roomCode), [roomCode])
}
