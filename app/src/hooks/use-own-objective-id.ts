import { useLiveQuery } from 'dexie-react-hooks'
import { warMesaDatabase } from '../database/war-mesa-database'

export function useOwnObjectiveId(roomCode: string) {
  return useLiveQuery(async () => (await warMesaDatabase.objectives.get(roomCode))?.objectiveId ?? null, [roomCode])
}
