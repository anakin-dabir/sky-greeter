import { useSegments, useGlobalSearchParams } from "expo-router";
import { useUpdateRTKCache, useAppSelector } from "../../hooks";
import { BASE_URL } from "@/constants";
import { useSocketInit } from "@ui/socket/hooks/useSocketInit";
import { useChatEventListeners } from "@ui/socket/listeners/chat.listner";

export const ChatManager = () => {
  const segments = useSegments();
  const params = useGlobalSearchParams();
  const { updateCache } = useUpdateRTKCache();

  const { accessToken, sessionValid } = useAppSelector(state => state.auth);
  useSocketInit(BASE_URL.SOCKET, accessToken, { skip: !sessionValid || !accessToken });

  const activeConversationId = params.conversationId;

  const onChatPage = segments.includes("chat");

  useChatEventListeners({
    activeConversationId: onChatPage ? activeConversationId : null,
    updateCacheFn: updateCache,
    onChatPage,
  });

  return null;
};
