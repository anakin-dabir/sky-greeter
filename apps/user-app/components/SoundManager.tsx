import { useEffect } from "react";
import { AppState } from "react-native";
import InCallManager from "react-native-incall-manager";

export const SoundManager = ({ status }) => {
  useEffect(() => {
    InCallManager.stopRingtone();
    InCallManager.stopRingback();

    if (status === "INCOMING") {
      InCallManager.startRingtone("_DEFAULT_", [1000, 2000], "ringtone", 45);
    } else if (status === "OUTGOING") {
      if (AppState.currentState === "active") {
        InCallManager.startRingback("_DTMF_");
      }
    }

    return () => {
      InCallManager.stopRingtone();
      InCallManager.stopRingback();
    };
  }, [status]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", nextState => {
      if (status === "OUTGOING" && nextState !== "active") {
        InCallManager.stopRingback();
      } else if (status === "OUTGOING" && nextState === "active") {
        InCallManager.startRingback("_DTMF_");
      }
    });
    return () => sub.remove();
  }, [status]);

  return null;
};
