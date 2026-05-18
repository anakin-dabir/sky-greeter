import { useEffect, useRef } from "react";
import { AppState, AppStateStatus } from "react-native";
import InCallManager from "react-native-incall-manager";

let isSoundLogicActive = false;

export const useCallSounds = (status: string) => {
  const statusRef = useRef(status);
  const isOwnerRef = useRef(false);

  useEffect(() => {
    if (!isSoundLogicActive) {
      isSoundLogicActive = true;
      isOwnerRef.current = true;
    }

    return () => {
      if (isOwnerRef.current) {
        isSoundLogicActive = false;
        isOwnerRef.current = false;
        InCallManager.stopRingtone();
        InCallManager.stopRingback();
      }
    };
  }, []);

  const handleSoundLogic = (currentStatus: string, appState: AppStateStatus) => {
    if (!isOwnerRef.current) return;

    if (appState !== "active" && currentStatus !== "INCOMING") {
      InCallManager.stopRingtone();
      InCallManager.stopRingback();
      return;
    }

    InCallManager.stopRingtone();
    InCallManager.stopRingback();

    switch (currentStatus) {
      case "INCOMING":
        InCallManager.startRingtone("_DEFAULT_", [1000, 2000], "ringtone", 120);
        break;
      case "OUTGOING":
        InCallManager.startRingback("_DTMF_");
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    statusRef.current = status;
    handleSoundLogic(status, AppState.currentState);
  }, [status]);

  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      handleSoundLogic(statusRef.current, nextAppState);
    };
    const subscription = AppState.addEventListener("change", handleAppStateChange);
    return () => subscription.remove();
  }, []);
};
