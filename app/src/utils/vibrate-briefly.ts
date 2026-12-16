export function vibrateBriefly(pattern: number | number[] = 15) {
  if (!('vibrate' in navigator)) return
  navigator.vibrate(pattern)
}
