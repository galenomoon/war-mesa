import { useEffect, useState } from 'react'

export function useFullscreen() {
  const [fullscreen, setFullscreen] = useState(() => document.fullscreenElement !== null)

  useEffect(() => {
    function syncFullscreen() {
      setFullscreen(document.fullscreenElement !== null)
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  function toggleFullscreen() {
    if (document.fullscreenElement) return void document.exitFullscreen()
    void document.documentElement.requestFullscreen().catch(() => null)
  }

  return { supported: document.fullscreenEnabled, fullscreen, toggleFullscreen }
}
