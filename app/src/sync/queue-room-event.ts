import type { RoomEventBody } from '@war-mesa/core'
import { warMesaDatabase } from '../database/war-mesa-database'
import { requestRoomSync } from './request-room-sync'

export async function queueRoomEvent(roomCode: string, body: RoomEventBody) {
  const event = { ...body, id: crypto.randomUUID() }
  await warMesaDatabase.pendingEvents.add({ id: event.id, roomCode, queuedAt: Date.now(), event })
  requestRoomSync()
  return event
}
