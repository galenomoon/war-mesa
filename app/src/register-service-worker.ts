import { registerSW } from 'virtual:pwa-register'
import { isNativeShell } from './utils/is-native-shell'

if (!isNativeShell()) registerSW({ immediate: true })
