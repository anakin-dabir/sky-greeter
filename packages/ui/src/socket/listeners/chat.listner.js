import { useSelector } from "react-redux";
import { useSocketListeners } from "../hooks/useSocketListeners";
import { SOCKET_EVENTS } from "../../../../config";

/**
 * * @param {Object} params
 * @param {string | null} params.activeConversationId
 * @param {Function} params.updateCacheFn
 */
export const useChatEventListeners = ({ activeConversationId, updateCacheFn, onChatPage, notify }) => {
  const myUserId = useSelector(state => state.auth.user._id);

  useSocketListeners({
    [SOCKET_EVENTS.CHAT_MESSAGE_NEW]: (socket, newMessage) => {
      const { conversation, sender } = newMessage;
      const isMe = (sender._id || sender) === myUserId;

      const isFirstMessage = typeof conversation === "object";
      const conversationId = isFirstMessage ? conversation._id : conversation;

      updateCacheFn("getInbox", {}, draft => {
        const target = draft?.data;

        if (!Array.isArray(target)) return;

        const chatIndex = target.findIndex(c => c._id === conversationId);
        if (chatIndex !== -1) {
          const chat = target[chatIndex];

          chat.lastMessage = newMessage;
          chat.updatedAt = newMessage.createdAt;

          if (!isMe && activeConversationId !== conversationId) {
            if (!chat.unreadCounts) chat.unreadCounts = {};

            const currentCount = chat.unreadCounts[myUserId] || 0;
            chat.unreadCounts[myUserId] = currentCount + 1;
          }

          if (chatIndex > 0) {
            target.splice(chatIndex, 1);
            target.unshift(chat);
          }
        } else {
          target.unshift(conversation);
        }
      });

      updateCacheFn("getMessages", { conversation: conversationId }, { idempotentPrepend: newMessage });
      updateCacheFn(
        "getConversationById",
        { conversationId },
        { update: { ...(isFirstMessage ? conversation : {}), _id: conversationId, unreadCounts: { [myUserId]: 1 } } }
      );

      if (!onChatPage && !isMe) {
        notify?.(newMessage);
      }
    },

    [SOCKET_EVENTS.CHAT_MARK_READ]: (socket, { conversationId }) => {
      const unreadCounts = { [myUserId]: 0 };
      updateCacheFn("getInbox", {}, { update: { _id: conversationId, unreadCounts } });
      updateCacheFn("getConversationById", { conversationId }, { update: { _id: conversationId, unreadCounts } });
    },
  });
};
