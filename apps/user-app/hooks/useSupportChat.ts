import { router } from "expo-router";
import { useCallback, useState } from "react";
import { useInitSupportChatMutation } from "@/api";
import { callApi } from "@/utils/callApi";
import { useUpdateRTKCache } from "./useUpdateRTKCache";

export function useSupportChat() {
  const [initSupportChat] = useInitSupportChatMutation();
  const [loading, setLoading] = useState(false);
  const { seedCache } = useUpdateRTKCache();

  const startSupportChat = useCallback(async () => {
    if (loading) return;

    setLoading(true);

    await callApi(
      initSupportChat,
      undefined,
      { serverError: true },
      data => {
        const { _id, lastMessage } = data || {};
        if (!_id) return;

        seedCache("getConversationById", { conversationId: _id }, { data });
        if (!lastMessage) {
          seedCache("getMessages", { conversation: _id, limit: 20, after: null }, { data: [] });
        }

        router.push({
          pathname: "/chat/details",
          params: { conversationId: _id },
        });
      },
      () => setLoading(false)
    );
  }, [initSupportChat, loading, seedCache]);

  return { startSupportChat, isStartingSupportChat: loading };
}
