import { useMemo } from "react";
import { useSelector } from "react-redux";

const EMPTY_ARRAY = [];
export const useOptimisticMessages = (serverItems = [], conversationId) => {
  const localMessages = useSelector(state => state.chatQueue.outbox[conversationId] || EMPTY_ARRAY);
  const myUserId = useSelector(state => state.auth.user._id);

  const messages = useMemo(() => {
    const recentServerMessages = serverItems.slice(0, 6);

    const cleanLocalMessages = localMessages.filter(localMsg => {
      const hasArrived = recentServerMessages.some(serverMsg => {
        if (localMsg._id && serverMsg._id === localMsg._id) return true;

        const isContentMatch = serverMsg.content === localMsg.content;
        const isMe = (serverMsg.sender?._id || serverMsg.sender) === myUserId;

        const serverTime = new Date(serverMsg.createdAt).getTime();
        const localTime = new Date(localMsg.createdAt).getTime();
        const isTimeClose = Math.abs(serverTime - localTime) < 10000;

        return isContentMatch && isMe && isTimeClose;
      });

      return !hasArrived;
    });

    return [...cleanLocalMessages, ...serverItems].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [serverItems, localMessages, myUserId]);

  return messages;
};
