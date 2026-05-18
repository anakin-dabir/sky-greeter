import { SOCKET_EVENTS } from "@worldwidegreeter/config";
const ROOM_PREFIX = "conversation:";

const getChatRoom = conversationId => `${ROOM_PREFIX}${conversationId}`;

/**
 * @param {import("socket.io").Server} io
 * @param {import("socket.io").Socket} socket
 */
export const registerChatHandlers = (io, socket) => {
  socket.on(SOCKET_EVENTS.JOIN_CHAT, async ({ conversationId }) => {
    const CHAT_ID = getChatRoom(conversationId);
    socket.join(CHAT_ID);

    const socketsInRoom = await io.in(CHAT_ID).fetchSockets();
    const myOtherSockets = socketsInRoom.filter(s => s.user._id === socket.user._id && s.id !== socket.id);

    if (myOtherSockets.length === 0) {
      socket.to(CHAT_ID).emit(SOCKET_EVENTS.USER_JOINED_CHAT, {
        userId: socket.user._id,
      });
    }

    const otherUsers = socketsInRoom.map(s => s.user._id).filter(id => id !== socket.user._id);
    if (otherUsers.length > 0) {
      socket.emit(SOCKET_EVENTS.CHAT_USER_IS_ACTIVE, {
        userId: otherUsers[0],
        isActive: true,
      });
    }
  });

  socket.on(SOCKET_EVENTS.LEAVE_CHAT, async ({ conversationId }) => {
    const CHAT_ID = getChatRoom(conversationId);

    const socketsInRoom = await io.in(CHAT_ID).fetchSockets();
    const isLastDevice = !socketsInRoom.some(s => s.user._id === socket.user._id && s.id !== socket.id);

    if (isLastDevice) {
      socket.to(CHAT_ID).emit(SOCKET_EVENTS.USER_LEFT_CHAT, {
        userId: socket.user._id,
      });
    }

    socket.leave(CHAT_ID);
  });

  socket.on(SOCKET_EVENTS.CHAT_TYPING, ({ conversationId, isTyping }) => {
    socket.to(getChatRoom(conversationId)).emit(SOCKET_EVENTS.CHAT_TYPING, {
      userId: socket.user._id,
      isTyping: isTyping,
    });
  });

  socket.on(SOCKET_EVENTS.DISCONNECTING, async () => {
    for (const room of socket.rooms) {
      if (room?.startsWith(ROOM_PREFIX)) {
        const socketsInRoom = await io.in(room).fetchSockets();
        const isLastDevice = !socketsInRoom.some(s => s.user._id === socket.user._id && s.id !== socket.id);

        if (isLastDevice) {
          socket.to(room).emit(SOCKET_EVENTS.USER_LEFT_CHAT, {
            userId: socket.user._id,
          });
        }
      }
    }
  });
};
