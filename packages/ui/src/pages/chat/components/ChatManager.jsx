import { useLocation } from "react-router";
import { useChatEventListeners, useSocketInit } from "../../../socket";
import { useNotificationSound, useUpdateRTKCache } from "../../../hooks";
import { notify } from "../../../components";
import { SOCKET } from "../../../../../config";

export const ChatManager = () => {
  const { pathname } = useLocation();
  const { updateCache } = useUpdateRTKCache();
  const { playNotificationSound } = useNotificationSound();

  const getActiveId = () => {
    if (pathname.startsWith("/chat/")) {
      const parts = pathname.split("/");
      return parts[2] || null;
    }
    return null;
  };

  const onChatPage = pathname.startsWith("/chat");

  useSocketInit(SOCKET.BASE_URL);
  useChatEventListeners({
    activeConversationId: getActiveId(),
    updateCacheFn: updateCache,
    onChatPage,
    notify: newMessage => {
      notify.default("New Message", newMessage.content);
      playNotificationSound();
    },
  });

  return null;
};
