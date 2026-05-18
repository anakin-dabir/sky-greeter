import toast from "react-hot-toast";
import { peerService } from "..";
import { SOCKET_EVENTS } from "../../../../config";
import { socket } from "../../socket";
import { resetCall, setCallStatus, setMicState, setSpeakerState } from "../../store/slice/call.slice";
import { v4 as uuidv4 } from "uuid";

export const startCall = async (dispatch, targetUser) => {
  const roomId = `call:${uuidv4()}`;
  dispatch(setCallStatus({ status: "OUTGOING", callerInfo: targetUser, roomId }));

  try {
    await peerService.startLocalStream();

    socket.emit(SOCKET_EVENTS.CALL_START, { targetUserId: targetUser._id, roomId });
  } catch (err) {
    toast.error("Call failed: Mic permissions are not enabled");
    endCall(dispatch);
  }
};

export const acceptCall = async (dispatch, roomId) => {
  dispatch(setCallStatus({ status: "CONNECTING" }));

  try {
    await peerService.startLocalStream();

    peerService.init(false);

    socket.emit(SOCKET_EVENTS.CALL_ACCEPT, { roomId });
  } catch (err) {
    toast.error("Call failed: Mic permissions are not enabled");
    endCall(dispatch);
  }
};

export const rejectCall = (dispatch, roomId) => {
  if (roomId) socket.emit(SOCKET_EVENTS.CALL_REJECT, { roomId });
  endCall(dispatch);
};

export const endCall = (dispatch, payload = null, setStatusOnly = false) => {
  if (payload) socket.emit(SOCKET_EVENTS.CALL_END, payload);

  peerService.destroy();
  if (setStatusOnly) {
    dispatch(setCallStatus({ status: "ENDED" }));
  } else {
    dispatch(resetCall());
  }
};

export const toggleMic = dispatch => {
  const isMuted = peerService.toggleMic();
  dispatch(setMicState(isMuted));
};

export const toggleSpeaker = (dispatch, currentSpeakerState) => {
  const newState = !currentSpeakerState;
  dispatch(setSpeakerState(newState));
  peerService.setSpeaker(newState);
};
