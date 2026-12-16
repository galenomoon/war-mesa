import { useEffect } from 'react'

export function useScreenWakeLock() {
  useEffect(() => {
    if (!('wakeLock' in navigator)) return
    let sentinel: WakeLockSentinel | null = null
    let active = true
    async function requestWakeLock() {
      if (document.visibilityState !== 'visible') return
      sentinel = await navigator.wakeLock.request('screen').catch(() => null)
      if (!active) void sentinel?.release()
    }
    void requestWakeLock()
    document.addEventListener('visibilitychange', requestWakeLock)
    return () => {
      active = false
      document.removeEventListener('visibilitychange', requestWakeLock)
      void sentinel?.release()
    }
  }, [])
}
