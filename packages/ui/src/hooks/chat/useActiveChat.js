import { useEffect, useState, useCallback, useRef } from "react";
import { useSelector } from "react-redux";
import { socket } from "../../socket/hooks/useSocketInit";
import { SOCKET_EVENTS } from "../../../../config";

export const useActiveChat = ({ conversationId, skip, otherUserId }) => {
  const myUserId = useSelector(state => state.auth.user._id);
  const [isTyping, setIsTyping] = useState(false);
  const [activeUserId, setActiveUserId] = useState(null);

  useEffect(() => {
    if (!conversationId || !socket || skip) return;

    socket.emit(SOCKET_EVENTS.JOIN_CHAT, { conversationId });

    const handlers = {
      [SOCKET_EVENTS.USER_JOINED_CHAT]: ({ userId }) => {
        if (userId !== myUserId) {
          setActiveUserId(userId);
        }
      },

      [SOCKET_EVENTS.USER_LEFT_CHAT]: ({ userId }) => {
        if (userId !== myUserId) {
          setActiveUserId(null);
        }
      },

      [SOCKET_EVENTS.CHAT_USER_IS_ACTIVE]: ({ userId, isActive }) => {
        if (userId !== myUserId && isActive) {
          setActiveUserId(userId);
        }
      },

      [SOCKET_EVENTS.CHAT_TYPING]: ({ userId, isTyping: status }) => {
        if (userId !== myUserId) {
          setIsTyping(status);
        }
      },
    };

    Object.keys(handlers).forEach(event => {
      socket.on(event, handlers[event]);
    });

    return () => {
      socket.emit(SOCKET_EVENTS.LEAVE_CHAT, { conversationId });
      Object.keys(handlers).forEach(event => {
        socket.off(event, handlers[event]);
      });
    };
  }, [conversationId, myUserId, skip]);

  const emitTyping = useCallback(
    isTypingStatus => {
      if (!socket || !conversationId || skip) return;

      socket.emit(SOCKET_EVENTS.CHAT_TYPING, {
        conversationId,
        isTyping: isTypingStatus,
      });
    },
    [conversationId, skip]
  );

  return {
    isOtherUserActive: activeUserId === otherUserId,
    activeUserId,
    isTyping,
    emitTyping,
  };
};
