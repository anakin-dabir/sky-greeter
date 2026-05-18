import { SOCKET_EVENTS } from "../../../../config/src/events/socket.events";
import { useSocketListeners } from "../../socket/hooks/useSocketListeners";

export function useCallListeners({ onIncomingCall, endCallWithStatus }) {
  useSocketListeners({
    [SOCKET_EVENTS.CALL_INCOMING]: (socket, { caller, roomId: incomingRoomId }) => {
      onIncomingCall({ socket, caller, roomId: incomingRoomId });
    },

    [SOCKET_EVENTS.CALL_BUSY]: () => endCallWithStatus("BUSY"),
    [SOCKET_EVENTS.CALL_REJECTED]: () => endCallWithStatus("DECLINED"),
    [SOCKET_EVENTS.CALL_ENDED]: () => endCallWithStatus("ENDED"),
    [SOCKET_EVENTS.CALL_ANSWERED_ELSEWHERE]: () => endCallWithStatus("IDLE"),
    [SOCKET_EVENTS.CALL_ERROR]: (_, message) => endCallWithStatus("ENDED"),
  });
}
