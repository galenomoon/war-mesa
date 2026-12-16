import Dexie, { type EntityTable, type Table } from 'dexie'
import type { RoomEvent } from '@war-mesa/core'

export type ConfirmedEventRecord = { roomCode: string; sequence: number; event: RoomEvent }
export type PendingEventRecord = { id: string; roomCode: string; queuedAt: number; event: RoomEvent }
export type SeatRecord = { roomCode: string; playerId: string; playerToken: string }
export type ObjectiveRecord = { roomCode: string; objectiveId: string }
export type RejectionRecord = { id?: number; roomCode: string; message: string; createdAt: number }

export const warMesaDatabase = new Dexie('war-mesa') as Dexie & {
  confirmedEvents: Table<ConfirmedEventRecord, [string, number]>
  pendingEvents: EntityTable<PendingEventRecord, 'id'>
  seats: EntityTable<SeatRecord, 'roomCode'>
  objectives: EntityTable<ObjectiveRecord, 'roomCode'>
  rejections: EntityTable<RejectionRecord, 'id'>
}

warMesaDatabase.version(1).stores({
  confirmedEvents: '[roomCode+sequence], roomCode',
  pendingEvents: 'id, roomCode, queuedAt',
  seats: 'roomCode',
  objectives: 'roomCode',
  rejections: '++id, roomCode',
})
