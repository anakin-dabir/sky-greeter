import { useNavigate } from "react-router";
import { useInitChatMutation } from "../../api";
import { callApi } from "../../utils/callApi";
import { useUpdateRTKCache } from "../useUpdateRTKCache";
import { useCallback } from "react";

export function useStartChat({ userDashboard = false } = {}) {
  const [initChat, { isLoading: isChartStartLoading }] = useInitChatMutation();
  const navigate = useNavigate();
  const { updateCache, seedCache } = useUpdateRTKCache();

  const goToChat = useCallback(
    ({ conversationId, data }) => {
      seedCache("getConversationById", { conversationId }, { data });
    },
    [seedCache]
  );

  const start = useCallback(
    async ({ targetUserId }) => {
      await callApi(initChat, { targetUserId }, { serverError: true }, data => {
        const { _id, lastMessage } = data || {};
        if (!lastMessage) seedCache("getMessages", { conversation: _id, limit: 20, after: null }, { data: [] });
        goToChat({ conversationId: _id, data });

        navigate((userDashboard ? "/dashboard" : "") + `/chat/${_id}`);
      });
    },
    [initChat, updateCache, goToChat]
  );

  return { start, isChartStartLoading, goToChat };
}
