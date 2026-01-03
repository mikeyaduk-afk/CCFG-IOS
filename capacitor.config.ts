import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gingerbreadlamb.cardycardyflipgame',
  appName: 'Cardy Cardy Flip Game',
  webDir: 'dist',
  server: {
    iosScheme: 'https',
    androidScheme: 'https',
  },
  ios: {
    contentInset: 'never', // Disable safe area insets for fullscreen
    scrollEnabled: true,
    backgroundColor: '#1a0f0a',
  },
  android: {
    backgroundColor: '#1a0f0a',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: false, // Don't hide until we are ready
      backgroundColor: "#1a0f0a", // Dark brown matching game theme
      androidScaleType: "CENTER",
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
      iosSpinnerStyle: 'small',
      iosImage: 'Splash', // References the image set in Assets.xcassets
      androidImage: 'assets/splash.png',
    },
    StatusBar: {
      style: 'dark',
      backgroundColor: '#1a0f0a',
      overlaysWebView: true, // Overlay status bar so content goes underneath
    },
  },
};

export default config;
