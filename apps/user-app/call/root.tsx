import { useEffect } from "react";
import { useAppFonts } from "@/hooks/useAppFonts";
import { CallStorage } from "./store";
import { closeCallScreen } from "./native";
import { IncomingCallStandalone } from "./components/IncomingCallStandalone";
import notifiee from "@notifee/react-native";

export function IncomingCallRoot() {
  const fontsLoaded = useAppFonts();
  const callData = CallStorage.get();

  useEffect(() => {
    if (fontsLoaded && !callData) {
      notifiee.cancelAllNotifications();
      closeCallScreen();
    }
  }, [fontsLoaded, callData]);

  if (!fontsLoaded || !callData) return null;

  return <IncomingCallStandalone key={callData?.roomId} />;
}
