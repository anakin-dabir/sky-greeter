import { ioInstance } from "../index.js";
import { SOCKET_EVENTS, SOCKET_ROOM } from "@worldwidegreeter/config";

export const emitNewMessage = (targetUserId, senderId, messageData, excludeSocketId) => {
  if (!ioInstance) return;

  ioInstance.to([SOCKET_ROOM(targetUserId), SOCKET_ROOM(senderId)]).emit(SOCKET_EVENTS.CHAT_MESSAGE_NEW, messageData);
};

export const emitMarkRead = (userId, conversationId) => {
  if (!ioInstance) return;

  ioInstance.to([SOCKET_ROOM(userId)]).emit(SOCKET_EVENTS.CHAT_MARK_READ, { conversationId, userId });
};
