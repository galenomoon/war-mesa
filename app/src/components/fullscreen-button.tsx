import { Maximize, Minimize } from 'lucide-react'
import { useFullscreen } from '../hooks/use-fullscreen'

export function FullscreenButton() {
  const { supported, fullscreen, toggleFullscreen } = useFullscreen()
  if (!supported) return null
  const Icon = fullscreen ? Minimize : Maximize
  return (
    <button
      type="button"
      aria-label={fullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
      onClick={toggleFullscreen}
      className="fixed top-[1.2vh] right-[1.2vw] z-50 grid size-[min(3vw,5vh)] place-items-center rounded-full bg-panel/70 text-ink-faint transition hover:text-ink"
    >
      <Icon className="size-1/2" />
    </button>
  )
}
