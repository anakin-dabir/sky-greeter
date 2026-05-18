import { useDispatch, useSelector } from "react-redux";
import { IncomingCallModal } from "./IncomingCallModal";
import { ActiveCallScreen } from "./ActiveCallScreen";
import { acceptCall, endCall, rejectCall, toggleMic, toggleSpeaker } from "../../peer/utils";

export const GlobalOverlay = () => {
  const { status, callerInfo, isMicMuted, isSpeakerOn, roomId } = useSelector(state => state.call);
  const dispatch = useDispatch();

  if (status === "IDLE") return null;

  return (
    <div className="fixed inset-0 z-[999] pointer-events-none flex items-center justify-center">
      {status === "INCOMING" && (
        <div className="pointer-events-auto absolute top-4 right-4 animate-slide-in">
          <IncomingCallModal caller={callerInfo} onAccept={() => acceptCall(dispatch, roomId)} onReject={() => rejectCall(dispatch, roomId)} />
        </div>
      )}

      {status !== "INCOMING" && status !== "IDLE" && (
        <div className="pointer-events-auto w-full h-full bg-black/95">
          <ActiveCallScreen
            status={status}
            caller={callerInfo}
            isMicMuted={isMicMuted}
            isSpeakerOn={isSpeakerOn}
            onToggleMic={() => toggleMic(dispatch)}
            onToggleSpeaker={() => toggleSpeaker(dispatch, isSpeakerOn)}
            onHangup={() => {
              endCall(dispatch, { roomId, targetUserId: status === "OUTGOING" && callerInfo?._id }, true);
              setTimeout(() => endCall(dispatch), 1000);
            }}
          />
        </div>
      )}
    </div>
  );
};
