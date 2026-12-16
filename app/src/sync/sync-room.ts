import { warMesaDatabase } from '../database/war-mesa-database'
import { isRejectedByServer } from '../services/request-api'
import { fetchOwnObjective, fetchRoomEventsAfter, submitRoomEvent } from '../services/room-api'
import { storeConfirmedEvents } from './store-confirmed-events'

async function pushPendingEvents(roomCode: string) {
  const seat = await warMesaDatabase.seats.get(roomCode)
  if (!seat) return
  const pendingEvents = await warMesaDatabase.pendingEvents.where('roomCode').equals(roomCode).sortBy('queuedAt')
  for (const pending of pendingEvents) {
    try {
      await storeConfirmedEvents(roomCode, [await submitRoomEvent(roomCode, pending.event, seat.playerToken)])
    } catch (error) {
      if (!isRejectedByServer(error)) throw error
      await warMesaDatabase.pendingEvents.delete(pending.id)
      await warMesaDatabase.rejections.add({ roomCode, message: (error as Error).message, createdAt: Date.now() })
    }
  }
}

async function pullRoomEvents(roomCode: string) {
  const lastConfirmed = await warMesaDatabase.confirmedEvents.where('roomCode').equals(roomCode).last()
  const { events } = await fetchRoomEventsAfter(roomCode, lastConfirmed?.sequence ?? 0)
  await storeConfirmedEvents(roomCode, events)
}

async function cacheOwnObjective(roomCode: string) {
  const seat = await warMesaDatabase.seats.get(roomCode)
  if (!seat || (await warMesaDatabase.objectives.get(roomCode))) return
  const started = await warMesaDatabase.confirmedEvents
    .where('roomCode')
    .equals(roomCode)
    .filter((record) => record.event.type === 'game-started')
    .first()
  if (!started) return
  const { objectiveId } = await fetchOwnObjective(roomCode, seat.playerToken)
  await warMesaDatabase.objectives.put({ roomCode, objectiveId })
}

export async function syncRoom(roomCode: string) {
  await pushPendingEvents(roomCode)
  await pullRoomEvents(roomCode)
  await cacheOwnObjective(roomCode)
}
