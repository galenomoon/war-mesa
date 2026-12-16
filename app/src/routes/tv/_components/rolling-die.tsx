import { useEffect, useState } from 'react'
import { DieFace } from '../../../components/die-face'

const ROLL_DURATION_MS = 900
const FACE_SWAP_INTERVAL_MS = 80

type RollingDieProps = { value: number; side: 'attack' | 'defense'; lost: boolean; delayMs: number }

export function RollingDie({ value, side, lost, delayMs }: RollingDieProps) {
  const [shownValue, setShownValue] = useState(() => Math.ceil(Math.random() * 6))
  const [rolling, setRolling] = useState(true)

  useEffect(() => {
    const swapId = window.setInterval(() => setShownValue(Math.ceil(Math.random() * 6)), FACE_SWAP_INTERVAL_MS)
    const stopId = window.setTimeout(() => {
      window.clearInterval(swapId)
      setShownValue(value)
      setRolling(false)
    }, ROLL_DURATION_MS + delayMs)
    return () => {
      window.clearInterval(swapId)
      window.clearTimeout(stopId)
    }
  }, [value, delayMs])

  return (
    <div className={rolling ? 'animate-die-shake' : ''}>
      <DieFace value={shownValue} side={side} lost={!rolling && lost} className="size-[min(9vw,15vh)] drop-shadow-xl" />
    </div>
  )
}
