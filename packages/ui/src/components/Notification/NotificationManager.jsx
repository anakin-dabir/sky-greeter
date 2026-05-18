import { useMemo } from "react";
import { useSelector } from "react-redux";
import { SOCKET_EVENTS } from "../../../../config";
import { useSocketListeners } from "../../socket/hooks/useSocketListeners";
import { useNotificationSound, useUpdateRTKCache } from "../../hooks";
import { notify } from "../HeroUiToast";

export function NotificationManager() {
  const user = useSelector(state => state.auth.user);
  const lastReadAt = user?.notification?.lastReadAt;

  const queryArgs = useMemo(() => ({ lastReadAt, status: "unread", limit: 10 }), [lastReadAt]);
  const countQueryArgs = useMemo(() => ({ lastReadAt }), [lastReadAt]);

  const { updateCache } = useUpdateRTKCache();
  const { playNotificationSound } = useNotificationSound();

  useSocketListeners({
    [SOCKET_EVENTS.NOTIFICATION]: (socket, notification) => {
      playNotificationSound();
      notify.default(notification?.title || "New Notification", notification?.message || "You've received a new notification");
      updateCache("getNotifications", queryArgs, { idempotentPrepend: notification });
      updateCache("getUnreadCount", countQueryArgs, draft => {
        if (draft?.data?.unreadCount > 0) draft.data.unreadCount += 1;
      });
    },
  });

  return null;
}
