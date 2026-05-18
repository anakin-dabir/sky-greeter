import { webrtcService } from "..";
import { SOCKET_EVENTS } from "@config/events/socket.events";
import { socket } from "@ui/socket/hooks/useSocketInit";
import { generateId } from "@ui/utils/generateId";
import { CallStorage } from "@/call/store";

export const startCall = async (targetUser: any) => {
  const roomId = `call:${generateId()}`;
  CallStorage.create({ status: "OUTGOING", callerInfo: targetUser, roomId, isIdle: false });

  try {
    await webrtcService.startLocalStream();
    socket.emit(SOCKET_EVENTS.CALL_START, { targetUserId: targetUser._id, roomId });
  } catch (err) {
    console.error(err);
    CallStorage.clear();
  }
};

export const acceptCall = async (roomId: string, updateFn: (status: string) => void) => {
  try {
    CallStorage.updateStatus("CONNECTING");
    updateFn("CONNECTING");

    await new Promise(resolve => setTimeout(resolve, 300));

    await webrtcService.startLocalStream();
    await webrtcService.init(false);

    socket.emit(SOCKET_EVENTS.CALL_ACCEPT, { roomId });
  } catch (err) {
    console.error(err);
    CallStorage.clear();
    updateFn("FAILED");
  }
};

export const rejectCall = (roomId?: string | null) => {
  if (roomId) {
    socket.emit(SOCKET_EVENTS.CALL_REJECT, { roomId });
  }
  CallStorage.clear();
};

export const endCall = (payload: any = null, setStatusOnly: boolean = false) => {
  if (payload) {
    socket.emit(SOCKET_EVENTS.CALL_END, payload);
  }

  webrtcService.destroy();

  CallStorage.clear();
};

export const toggleMic = (onMicUpdate: (isMuted: boolean) => void) => {
  const isMuted = webrtcService.toggleMic();
  onMicUpdate(isMuted);
};

export const toggleSpeaker = (currentSpeakerState: boolean, onSpeakerUpdate: (isOn: boolean) => void) => {
  const newState = !currentSpeakerState;
  webrtcService.setSpeaker(newState);
  onSpeakerUpdate(newState);
};
