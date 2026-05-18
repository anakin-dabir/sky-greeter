import { SOCKET_EVENTS } from "@config/events/socket.events";
import { useCallListeners } from "@ui/hooks/call/useCallListeners";
import { launchCall } from "../native";
import { CallStorage } from "../store";
import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import { AppStateTracker } from "@/utils/appState";
import { clearNotification } from "../utils";

export const CallManager = () => {
  useCallListeners({
    onIncomingCall: ({ socket, caller, roomId }) => {
      if (typeof CallStorage.get()?.isIdle === "boolean" ? !CallStorage.get().isIdle : false) {
        socket.emit(SOCKET_EVENTS.CALL_BUSY, { roomId });
        return;
      }

      CallStorage.setIncoming({ roomId, caller });
      launchCall();
    },
    endCallWithStatus: () => {
      AppStateTracker.run(() => {
        CallStorage.updateStatus("MISSED");
        clearNotification(CallStorage.get()?.roomId);
      });
    },
  });

  const appState = useRef(AppState.currentState);
  useEffect(() => {
    const subscription = AppState.addEventListener("change", nextAppState => {
      if (appState.current.match(/inactive|background/) && nextAppState === "active") {
        const activeCall = CallStorage.get();
        if (activeCall && activeCall.status === "INCOMING" && !activeCall.isIdle) {
          launchCall();
        }
      }

      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return null;
};
