import { useEffect, useState } from 'react'

const FACE_SWAP_INTERVAL_MS = 90

function rollRandomFaces(count: number) {
  return Array.from({ length: count }, () => Math.ceil(Math.random() * 6))
}

export function useShufflingFaces(count: number, shuffling: boolean) {
  const [faces, setFaces] = useState(() => rollRandomFaces(count))

  useEffect(() => {
    if (!shuffling) return
    const intervalId = window.setInterval(() => setFaces(rollRandomFaces(count)), FACE_SWAP_INTERVAL_MS)
    return () => window.clearInterval(intervalId)
  }, [count, shuffling])

  return faces
}
