import { useState, useMemo, useCallback } from "react";
import { useSocketInit } from "@ui/socket/hooks/useSocketInit";
import { useCallManager } from "@ui/hooks/useCallManager";
import { webrtcService } from "@/services/webrtc";
import { CallStorage } from "../store";
import { closeCallScreen } from "../native";
import { CallUI } from "./CallUi";
import { BASE_URL } from "@/constants";
import { getSyncState } from "@/utils/mmkv";
import { toast } from "@/components/Toast";
import { toggleMic, toggleSpeaker } from "@/services/webrtc/utils";
import { SoundManager } from "@/components/SoundManager";
import { useClearNotification, useIncomingWatch } from "../hooks";

export function IncomingCallStandalone() {
  const initialData = useMemo(() => CallStorage.get(), []);
  const [localCall, localCallSet] = useState(initialData);
  const [callOptions, callOptionsSet] = useState<any>({ isSpeakerOn: false, isMicMuted: false });
  const syncToken = getSyncState<string>("auth", "accessToken");
  const isMissed = initialData?.status === "MISSED";
  const isAnswerPressed = initialData?.status === "CONNECTING";

  const { isIdle, roomId, status } = useMemo(
    () => ({
      status: localCall?.status || "IDLE",
      roomId: localCall?.roomId,
      isIdle: localCall?.isIdle ?? true,
    }),
    [localCall?.status, localCall?.roomId, localCall?.isIdle]
  );

  useSocketInit(BASE_URL.SOCKET, syncToken, {
    skip: !syncToken || isMissed || !localCall?.roomId,
    persist: true,
  });

  const handleStatusUpdate = useCallback((payload: any) => {
    localCallSet((prev: any) => {
      if (prev?.status === payload.status && prev?.roomId === payload.roomId) return prev;

      const nextState = { ...prev, ...payload };
      if (payload.status) CallStorage.updateStatus(payload.status);

      return nextState;
    });
  }, []);

  const handleCallEnd = useCallback(() => {
    CallStorage.clear();
    closeCallScreen();
  }, []);

  useClearNotification(roomId);
  useIncomingWatch({ status, roomId, handleStatusUpdate });
  useCallManager({ peerService: webrtcService, toast, currentCallState: { isIdle, roomId, status }, onStatusUpdate: handleStatusUpdate });

  return (
    <>
      <SoundManager status={status} />
      <CallUI
        isAnswerPressed={isAnswerPressed}
        updateStatus={status => localCallSet((p: any) => ({ ...p, status }))}
        localData={localCall}
        onBack={handleCallEnd}
        callOptions={callOptions}
        onMicToggle={() => {
          toggleMic(val => callOptionsSet((p: any) => ({ ...p, isMicMuted: val })));
        }}
        onSpeakerToggle={() => {
          toggleSpeaker(callOptions.isSpeakerOn, val => callOptionsSet((p: any) => ({ ...p, isSpeakerOn: val })));
        }}
      />
    </>
  );
}
