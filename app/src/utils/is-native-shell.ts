import { Capacitor } from '@capacitor/core'

export function isNativeShell() {
  return Capacitor.isNativePlatform() || '__TAURI_INTERNALS__' in window
}
