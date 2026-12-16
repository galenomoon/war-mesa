import { explainRejectedEvent, reduceRoomEvents, type RoomEvent, type RoomState } from '@war-mesa/core'
import type { Prisma } from '@/app/generated/prisma/client'
import { prisma } from './prisma'

export type SequencedRoomEvent = { sequence: number; event: RoomEvent }

type TransactionClient = Prisma.TransactionClient

export class RejectedRoomEventError extends Error {}

function toSequencedRoomEvent(row: { sequence: number; body: Prisma.JsonValue }): SequencedRoomEvent {
  return { sequence: row.sequence, event: row.body as RoomEvent }
}

export async function listRoomEventsAfter(roomCode: string, afterSequence: number) {
  const rows = await prisma.roomEvent.findMany({ where: { roomCode, sequence: { gt: afterSequence } }, orderBy: { sequence: 'asc' } })
  return rows.map(toSequencedRoomEvent)
}

export async function appendRoomEvent(
  roomCode: string,
  buildEvent: (state: RoomState, transaction: TransactionClient) => Promise<RoomEvent> | RoomEvent,
) {
  return prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT code FROM "Room" WHERE code = ${roomCode} FOR UPDATE`
    const rows = await transaction.roomEvent.findMany({ where: { roomCode }, orderBy: { sequence: 'asc' } })
    const state = reduceRoomEvents(rows.map((row) => row.body as RoomEvent))
    const event = await buildEvent(state, transaction)
    const existing = rows.find((row) => row.id === event.id)
    if (existing) return toSequencedRoomEvent(existing)
    const rejectedReason = explainRejectedEvent(state, event)
    if (rejectedReason) throw new RejectedRoomEventError(rejectedReason)
    const created = await transaction.roomEvent.create({ data: { id: event.id, roomCode, body: event as Prisma.InputJsonValue } })
    return toSequencedRoomEvent(created)
  })
}
