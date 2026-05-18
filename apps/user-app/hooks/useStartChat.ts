import { router } from "expo-router";
import { useInitChatMutation } from "@/api/index";
import { callApi } from "@/utils/callApi";
import { useUpdateRTKCache } from "./useUpdateRTKCache";
import { useCallback, useState } from "react";

export function useStartChat() {
  const [initChat] = useInitChatMutation();
  const [loading, loadingSet] = useState(false);
  const { updateCache, seedCache } = useUpdateRTKCache();

  const goToChat = useCallback(
    ({ conversationId, data }) => {
      seedCache("getConversationById", { conversationId }, { data });
    },
    [seedCache]
  );

  const start = useCallback(
    async ({ targetUserId }) => {
      loadingSet(true);
      await callApi(initChat, { targetUserId }, {}, data => {
        const { _id, lastMessage } = data || {};
        if (!lastMessage) seedCache("getMessages", { conversation: _id, limit: 20, after: null }, { data: [] });
        goToChat({ conversationId: _id, data });

        setTimeout(() => {
          router.push({
            pathname: "/chat/details",
            params: { conversationId: _id },
          });
          loadingSet(false);
        }, 100);
      });
    },
    [initChat, updateCache, goToChat]
  );

  return { start, isChartStartLoading: loading, goToChat };
}
