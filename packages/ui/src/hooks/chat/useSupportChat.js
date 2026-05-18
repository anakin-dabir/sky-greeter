import { useCallback } from "react";
import { useNavigate } from "react-router";
import { useInitSupportChatMutation } from "../../api";
import { callApi } from "../../utils/callApi";
import { useUpdateRTKCache } from "../useUpdateRTKCache";

export function useSupportChat({ userDashboard = false } = {}) {
  const [initSupportChat, { isLoading }] = useInitSupportChatMutation();
  const navigate = useNavigate();
  const { seedCache } = useUpdateRTKCache();

  const startSupportChat = useCallback(async () => {
    await callApi(initSupportChat, undefined, { serverError: true }, data => {
      const { _id, lastMessage } = data || {};
      if (!_id) return;

      seedCache("getConversationById", { conversationId: _id }, { data });
      if (!lastMessage) {
        seedCache("getMessages", { conversation: _id, limit: 20, after: null }, { data: [] });
      }

      navigate((userDashboard ? "/dashboard" : "") + `/chat/${_id}`);
    });
  }, [initSupportChat, navigate, seedCache, userDashboard]);

  return { startSupportChat, isStartingSupportChat: isLoading };
}
