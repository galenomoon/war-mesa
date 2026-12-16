import { useLiveQuery } from 'dexie-react-hooks'
import { warMesaDatabase } from '../database/war-mesa-database'

export function useLatestRejection(roomCode: string) {
  return useLiveQuery(async () => (await warMesaDatabase.rejections.where('roomCode').equals(roomCode).last()) ?? null, [roomCode])
}
