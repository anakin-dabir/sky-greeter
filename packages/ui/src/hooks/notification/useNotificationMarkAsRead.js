import { useSelector } from "react-redux";
import { useMemo } from "react";
import { callApi } from "../../utils";
import { useMarkOneReadMutation } from "../../api";
import { useUpdateRTKCache } from "../useUpdateRTKCache";

export function useNotificationMarkAsRead() {
  const user = useSelector(state => state.auth.user);
  const lastReadAt = user?.notification?.lastReadAt;

  const readQueryArgs = useMemo(() => ({ status: "read", lastReadAt }), [lastReadAt]);
  const unreadQueryArgs = useMemo(() => ({ status: "unread", lastReadAt }), [lastReadAt]);
  const queryArgs = useMemo(() => ({ lastReadAt }), [lastReadAt]);

  const [mark] = useMarkOneReadMutation();

  const { updateCache } = useUpdateRTKCache();
  const handleMarkRead = async (e, notification) => {
    if (e) e?.stopPropagation?.();
    if (notification?.read === true || (lastReadAt && new Date(notification?.createdAt) <= new Date(lastReadAt))) return;

    await callApi(mark, { notificationId: notification._id }, {}, () => {
      updateCache("getNotifications", readQueryArgs, { addAndSort: { sortField: "createdAt", item: notification } });
      updateCache("getNotifications", unreadQueryArgs, { remove: notification._id });
      updateCache("getUnreadCount", queryArgs, draft => {
        if (draft?.data?.unreadCount > 0) draft.data.unreadCount -= 1;
      });
    });
  };

  return { handleMarkRead };
}
