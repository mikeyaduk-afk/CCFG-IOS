import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);

// Initialize Capacitor plugins for native platforms
import { Capacitor } from '@capacitor/core';

if (Capacitor.isNativePlatform()) {
  const initNativePlugins = async () => {
    try {
      // Initialize Status Bar (iOS/Android) - Hide it for fullscreen
      const { StatusBar } = await import('@capacitor/status-bar');
      await StatusBar.setOverlaysWebView({ overlay: true }); // Overlay so content goes underneath
      await StatusBar.hide(); // Hide status bar completely for fullscreen
    } catch (e) {
      // Status bar plugin not available
    }

    try {
      // Hide splash screen
      const { SplashScreen } = await import('@capacitor/splash-screen');
      
      // Attempt immediate hide
      await SplashScreen.hide().catch(() => {});
      
      // Backup timer to ensure it's gone
      setTimeout(() => {
        SplashScreen.hide().catch(() => {});
      }, 3000);
    } catch (e) {
      // Splash screen plugin not found
    }
  };
  
  initNativePlugins();
}
