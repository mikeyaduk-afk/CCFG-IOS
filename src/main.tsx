import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);

// Failsafe to hide splash screen: 
// It will hide after React renders, or after 3 seconds max, whichever comes first.
import { Capacitor } from '@capacitor/core';

if (Capacitor.isNativePlatform()) {
  const hideSplash = async () => {
    try {
      // @ts-ignore
      const { SplashScreen } = await import('@capacitor/splash-screen');
      
      // Attempt immediate hide
      SplashScreen.hide().catch(() => {});
      
      // Backup timer to ensure it's gone
      setTimeout(() => {
        SplashScreen.hide().catch(() => {});
      }, 3000);
    } catch (e) {
      // Splash screen plugin not found
    }
  };
  hideSplash();
}
