import { useEffect, useRef, useState } from 'react'
import { useLatestRejection } from '../../../hooks/use-latest-rejection'

const TOAST_DURATION_MS = 6000

export function RejectionToast({ roomCode }: { roomCode: string }) {
  const rejection = useLatestRejection(roomCode)
  const seenRejectionId = useRef<number | null | undefined>(undefined)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    if (rejection === undefined) return
    const rejectionId = rejection?.id ?? null
    const firstLoad = seenRejectionId.current === undefined
    if (rejectionId === seenRejectionId.current) return
    seenRejectionId.current = rejectionId
    if (firstLoad || !rejection) return
    setMessage(rejection.message)
    const timeoutId = window.setTimeout(() => setMessage(null), TOAST_DURATION_MS)
    return () => window.clearTimeout(timeoutId)
  }, [rejection])

  if (!message) return null
  return (
    <div role="alert" className="animate-rise-in fixed inset-x-4 bottom-24 z-30 rounded-xl bg-alert px-4 py-3 text-sm text-white" onClick={() => setMessage(null)}>
      Jogada desfeita: {message}
    </div>
  )
}
