import { SOCKET_EVENTS, SOCKET_ROOM } from "@worldwidegreeter/config";
import { getUsersNotificationPerfs } from "../../modules/profile/profile.services.js";
import { generateId } from "../../utils/generators.js";
import { dispatchCallNotification } from "../../modules/notification/notification.utils.js";

const ROOM_PREFIX = "call:";
const getUserRoom = userId => SOCKET_ROOM(userId);
const getCallRoom = roomId => `${ROOM_PREFIX}${roomId}`;

export const registerCallHandlers = (io, socket) => {
  socket.on(SOCKET_EVENTS.CALL_START, async ({ targetUserId, isVideo = false, roomId }) => {
    const targetSockets = await io.in(getUserRoom(targetUserId)).fetchSockets();
    const isTargetBusy = targetSockets.some(s => Array.from(s.rooms).some(r => r?.startsWith(ROOM_PREFIX)));

    if (isTargetBusy) {
      socket.emit(SOCKET_EVENTS.CALL_BUSY);
      return;
    }

    socket.join(roomId);

    const [caller, targetUser] = await getUsersNotificationPerfs(
      [socket.user._id, targetUserId],
      "_id firstName lastName img_url role notificationPreferences notificationSubscriptions"
    );
    if (caller) socket.to(getUserRoom(targetUserId)).emit(SOCKET_EVENTS.CALL_INCOMING, { isVideo, caller, roomId });
    if (caller && targetUser) await dispatchCallNotification(caller, targetUser, roomId);
  });

  socket.on(SOCKET_EVENTS.CALL_ACCEPT, ({ roomId }) => {
    const room = io.sockets.adapter.rooms.get(roomId);

    if (!room || room.size === 0 || room.size === 2) {
      socket.emit(SOCKET_EVENTS.CALL_ERROR, "Call timed out or caller hung up.");
      return;
    }

    socket.join(roomId);
    socket.to(roomId).emit(SOCKET_EVENTS.CALL_ACCEPTED, {
      acceptorId: socket.user._id,
      roomId,
    });

    socket.to(getUserRoom(socket.user._id)).emit(SOCKET_EVENTS.CALL_ANSWERED_ELSEWHERE);
  });

  socket.on(SOCKET_EVENTS.CALL_REJECT, ({ callerId, roomId }) => {
    socket.to(roomId).emit(SOCKET_EVENTS.CALL_REJECTED);
    socket.to(getUserRoom(socket.user._id)).emit(SOCKET_EVENTS.CALL_ANSWERED_ELSEWHERE);
    io.in(roomId).socketsLeave(roomId);
  });

  socket.on(SOCKET_EVENTS.CALL_SIGNAL, ({ roomId, signalData }) => {
    socket.to(roomId).emit(SOCKET_EVENTS.CALL_SIGNAL, {
      signalData,
    });
  });

  socket.on(SOCKET_EVENTS.CALL_BUSY, ({ roomId }) => {
    socket.to(roomId).emit(SOCKET_EVENTS.CALL_BUSY);
    socket.to(getUserRoom(socket.user._id)).emit(SOCKET_EVENTS.CALL_ANSWERED_ELSEWHERE);
  });

  socket.on(SOCKET_EVENTS.CALL_END, ({ targetUserId, roomId }) => {
    if (roomId) {
      socket.to(roomId).emit(SOCKET_EVENTS.CALL_ENDED);
      io.in(roomId).socketsLeave(roomId);
    }

    if (targetUserId) {
      socket.to(getUserRoom(targetUserId)).emit(SOCKET_EVENTS.CALL_ENDED);
    }
  });

  socket.on(SOCKET_EVENTS.CALL_ROOM_JOIN, ({ roomId }) => {
    socket.join(roomId);
  });

  socket.on(SOCKET_EVENTS.DISCONNECTING, () => {
    for (const room of socket.rooms) {
      if (room?.startsWith(ROOM_PREFIX)) {
        socket.to(room).emit(SOCKET_EVENTS.CALL_ENDED);
      }
    }
  });
};
