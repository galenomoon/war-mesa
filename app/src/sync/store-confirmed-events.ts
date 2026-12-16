import { warMesaDatabase } from '../database/war-mesa-database'
import type { SequencedRoomEvent } from '../services/room-api'

export async function storeConfirmedEvents(roomCode: string, sequencedEvents: SequencedRoomEvent[]) {
  if (sequencedEvents.length === 0) return
  await warMesaDatabase.transaction('rw', warMesaDatabase.confirmedEvents, warMesaDatabase.pendingEvents, async () => {
    await warMesaDatabase.confirmedEvents.bulkPut(sequencedEvents.map(({ sequence, event }) => ({ roomCode, sequence, event })))
    await warMesaDatabase.pendingEvents.bulkDelete(sequencedEvents.map(({ event }) => event.id))
  })
}
