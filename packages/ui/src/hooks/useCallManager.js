import { useEffect, useState } from "react";
import { SOCKET_EVENTS } from "../../../config";
import { useSocketListeners } from "../socket/hooks/useSocketListeners";
import { socket } from "../socket/hooks/useSocketInit";

export const useCallManager = ({
  peerService,
  toast,
  currentCallState, // { status, roomId, isIdle }
  onStatusUpdate, // (payload: { status, callerInfo?, roomId? }) => void
  onCallEnd = () => null, // Cleanup function
  onCallEndTimer = 1000,
}) => {
  const { status, roomId, isIdle } = currentCallState;
  const [remoteStream, setRemoteStream] = useState(null);

  const updateStatus = payload => {
    onStatusUpdate(payload);
  };

  const endCallWithStatus = newStatus => {
    setRemoteStream(null);
    updateStatus({ status: newStatus });
    if (onCallEnd) setTimeout(() => onCallEnd(), onCallEndTimer);
  };

  useSocketListeners({
    [SOCKET_EVENTS.CALL_INCOMING]: (_, { caller, roomId: incomingRoomId }) => {
      if (!isIdle) {
        socket.emit(SOCKET_EVENTS.CALL_BUSY, { roomId: incomingRoomId });
        return;
      }
      updateStatus({ status: "INCOMING", callerInfo: caller, roomId: incomingRoomId });
    },

    [SOCKET_EVENTS.CALL_ACCEPTED]: (_, { roomId: acceptedRoomId }) => {
      updateStatus({ status: "CONNECTING", roomId: acceptedRoomId });
      peerService.init(true);
    },

    [SOCKET_EVENTS.CALL_SIGNAL]: (_, { signalData }) => {
      peerService.signal(signalData);
    },

    [SOCKET_EVENTS.CALL_BUSY]: () => endCallWithStatus("BUSY"),
    [SOCKET_EVENTS.CALL_REJECTED]: () => endCallWithStatus("DECLINED"),
    [SOCKET_EVENTS.CALL_ENDED]: () => endCallWithStatus("ENDED"),
    [SOCKET_EVENTS.CALL_ANSWERED_ELSEWHERE]: () => endCallWithStatus("IDLE"),
    [SOCKET_EVENTS.CALL_ERROR]: (_, message) => {
      toast.error(message || "Call disconnected");
      endCallWithStatus("ENDED");
    },
  });

  useEffect(() => {
    const handleSignal = signalData => {
      if (roomId) socket.emit(SOCKET_EVENTS.CALL_SIGNAL, { roomId, signalData });
    };

    const handleConnectionSuccess = () => {
      if (status !== "CONNECTED") {
        updateStatus({ status: "CONNECTED" });
      }
    };

    const handleStream = stream => {
      setRemoteStream(stream);
      handleConnectionSuccess();
    };

    peerService.on("signal", handleSignal);
    peerService.on("connect", handleConnectionSuccess);
    peerService.on("stream", handleStream);
    peerService.on("error", err => console.error("Peer Error:", err));

    return () => {
      peerService.off("signal", handleSignal);
      peerService.off("connect", handleConnectionSuccess);
      peerService.off("stream", handleStream);
    };
  }, [roomId, peerService, status]);

  useEffect(() => {
    return () => {
      peerService.destroy();
    };
  }, []);

  return { remoteStream };
};
