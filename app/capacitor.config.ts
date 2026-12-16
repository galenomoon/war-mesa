import type { CapacitorConfig } from '@capacitor/cli'

const BACKGROUND_COLOR = '#0e1114'

const config: CapacitorConfig = {
  appId: 'com.guilhermegaleno.warmesa',
  appName: 'War Mesa',
  webDir: 'dist',
  backgroundColor: BACKGROUND_COLOR,
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
      backgroundColor: BACKGROUND_COLOR,
      showSpinner: false,
    },
  },
}

export default config
