import { useEffect, useState } from 'react'
import { ROOM_SYNC_REQUEST_EVENT } from '../sync/request-room-sync'
import { syncRoom } from '../sync/sync-room'

export type RoomSyncStatus = 'connecting' | 'online' | 'offline'

export function useRoomSync(roomCode: string, intervalMs: number) {
  const [status, setStatus] = useState<RoomSyncStatus>('connecting')

  useEffect(() => {
    let running = false
    let rerunRequested = false
    let disposed = false

    async function runSync() {
      if (running) {
        rerunRequested = true
        return
      }
      running = true
      try {
        await syncRoom(roomCode)
        if (!disposed) setStatus('online')
      } catch {
        if (!disposed) setStatus('offline')
      } finally {
        running = false
      }
      if (!rerunRequested) return
      rerunRequested = false
      void runSync()
    }

    function runSyncWhenVisible() {
      if (document.visibilityState !== 'visible') return
      void runSync()
    }

    void runSync()
    const intervalId = window.setInterval(runSyncWhenVisible, intervalMs)
    window.addEventListener(ROOM_SYNC_REQUEST_EVENT, runSyncWhenVisible)
    window.addEventListener('online', runSyncWhenVisible)
    document.addEventListener('visibilitychange', runSyncWhenVisible)
    return () => {
      disposed = true
      window.clearInterval(intervalId)
      window.removeEventListener(ROOM_SYNC_REQUEST_EVENT, runSyncWhenVisible)
      window.removeEventListener('online', runSyncWhenVisible)
      document.removeEventListener('visibilitychange', runSyncWhenVisible)
    }
  }, [roomCode, intervalMs])

  return status
}
