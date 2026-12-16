import { useLiveQuery } from 'dexie-react-hooks'
import { warMesaDatabase } from '../database/war-mesa-database'

export function useSeat(roomCode: string) {
  return useLiveQuery(async () => (await warMesaDatabase.seats.get(roomCode)) ?? null, [roomCode])
}
