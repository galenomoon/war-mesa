import { useEffect, useRef } from 'react'
import { vibrateBriefly } from '../../../utils/vibrate-briefly'

export function useVibrateWhenMyTurnStarts(isMyTurn: boolean) {
  const wasMyTurn = useRef(isMyTurn)

  useEffect(() => {
    if (isMyTurn && !wasMyTurn.current) vibrateBriefly([60, 80, 60])
    wasMyTurn.current = isMyTurn
  }, [isMyTurn])
}
