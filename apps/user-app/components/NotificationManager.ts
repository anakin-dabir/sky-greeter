import { useAppSelector, useUpdateRTKCache } from "@/hooks";
import { useMemo } from "react";
import { toast } from "./Toast";
import { SOCKET_EVENTS } from "@config/events/socket.events";
import { useSocketListeners } from "@ui/socket/hooks/useSocketListeners";

export function NotificationManager() {
  const user = useAppSelector(state => state.auth.user);
  const lastReadAt = user?.notification?.lastReadAt;

  const queryArgs = useMemo(() => ({ lastReadAt, status: "unread", limit: 10 }), [lastReadAt]);
  const countQueryArgs = useMemo(() => ({ lastReadAt }), [lastReadAt]);

  const { updateCache } = useUpdateRTKCache();

  useSocketListeners({
    [SOCKET_EVENTS.NOTIFICATION]: (socket, notification) => {
      toast.success(notification?.message || "You've received a new notification", notification?.title || "New Notification");
      updateCache("getNotifications", queryArgs, { idempotentPrepend: notification });
      updateCache("getUnreadCount", countQueryArgs, draft => {
        if (draft?.data?.unreadCount > 0) draft.data.unreadCount += 1;
      });
    },
  });

  return null;
}
