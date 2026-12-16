import { Capacitor } from '@capacitor/core'
import { Haptics } from '@capacitor/haptics'

function sumVibrationMs(pattern: number | number[]) {
  if (typeof pattern === 'number') return pattern
  return pattern.filter((_, index) => index % 2 === 0).reduce((total, duration) => total + duration, 0)
}

export function vibrateBriefly(pattern: number | number[] = 15) {
  if (Capacitor.isNativePlatform()) {
    void Haptics.vibrate({ duration: sumVibrationMs(pattern) })
    return
  }
  if (!('vibrate' in navigator)) return
  navigator.vibrate(pattern)
}
