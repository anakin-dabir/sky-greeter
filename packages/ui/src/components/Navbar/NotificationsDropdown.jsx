import { useNavigate } from "react-router";
import { useGetNotificationsQuery } from "../../api";
import { useDispatch, useSelector } from "react-redux";
import { useNotificationMarkAsRead, useUpdateRTKCache } from "../../hooks";
import { updateUserReducer } from "../../store";
import { useDayjs } from "../../lib";
import { Bell, Settings, MessageSquare, CreditCard, AlertTriangle, CheckCircle2, MoreHorizontal } from "lucide-react";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/react";
import { useMarkAllReadMutation } from "../../api";
import { useEffect, useState } from "react";

export function NotificationsDropdown({ to = "/notifications", onClose }) {
  const navigate = useNavigate();
  const user = useSelector(s => s.auth.user);
  const lastReadAt = user?.notification?.lastReadAt;

  const { data, isLoading } = useGetNotificationsQuery({ lastReadAt, status: "unread", limit: 10 });
  const recent = data?.data || [];
  const [optimisticCleared, optimisticClearedSet] = useState(false);
  const displayed = optimisticCleared ? [] : recent;

  const dispatch = useDispatch();
  const { updateCache } = useUpdateRTKCache();
  const { handleMarkRead } = useNotificationMarkAsRead();
  const { smartFormat } = useDayjs();
  const [markAllRead] = useMarkAllReadMutation();

  useEffect(() => {
    optimisticClearedSet(false);
  }, [lastReadAt]);

  const handleCardClick = notification => {
    onClose();
    handleMarkRead(undefined, notification);
    if (notification?.data?.link) navigate(notification.data.link);
  };

  const getIcon = (type) => {
    switch (type) {
      case 'alert': return <AlertTriangle size={20} />;
      case 'settings': return <Settings size={20} />;
      case 'feedback': return <MessageSquare size={20} />;
      case 'payment': return <CreditCard size={20} />;
      case 'booking': return <Bell size={20} />;
      default: return <Bell size={20} />;
    }
  };

  const getIconBg = (type) => {
    switch (type) {
      case 'alert': return 'bg-red-50 text-red-500';
      case 'settings': return 'bg-gray-100 text-gray-600';
      case 'feedback': return 'bg-blue-50 text-blue-500';
      case 'payment': return 'bg-emerald-50 text-emerald-500';
      case 'booking': return 'bg-amber-50 text-amber-500';
      default: return 'bg-gray-50 text-gray-500';
    }
  };

  return (
    <div className="dropdown-panel w-[400px] bg-white border border-gray-200 shadow-xl rounded-3xl p-6 z-[60]">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-bold text-xl text-gray-900">Notifications</h3>
        <Dropdown placement="bottom-end">
          <DropdownTrigger>
            <button className="text-gray-400 hover:text-gray-600 outline-none transition-colors">
              <MoreHorizontal size={24} />
            </button>
          </DropdownTrigger>
          <DropdownMenu
            aria-label="Notification actions"
            onAction={async (key) => {
              if (key !== 'mark_read') return;
              try {
                optimisticClearedSet(true);
                await markAllRead().unwrap();
                const now = new Date().toISOString();
                dispatch(updateUserReducer({ notification: { ...user?.notification, lastReadAt: now } }));
                updateCache("getNotifications", { lastReadAt, status: "unread", limit: 10 }, { replace: [] });
                updateCache("getUnreadCount", { lastReadAt: now }, draft => {
                  if (draft?.data) draft.data.unreadCount = 0;
                });
              } catch {}
            }}
          >
            <DropdownItem key="mark_read">Mark all as read</DropdownItem>
          </DropdownMenu>
        </Dropdown>
      </div>

      <div className="max-h-[400px] overflow-y-auto custom-scroll flex flex-col gap-0">
        {isLoading ? (
          <div className="text-sm text-gray-400 text-center py-4">Loading...</div>
        ) : displayed.length ? (
          displayed.map((n, i) => (
            <button
              key={n._id || i}
              onClick={() => handleCardClick(n)}
              className="w-full text-left flex items-start gap-4 py-4 border-b border-gray-100 last:border-none hover:bg-gray-50/80 rounded-2xl transition-all px-3 group"
            >
              <div className={`w-12 h-12 flex items-center justify-center rounded-2xl shrink-0 transition-transform group-hover:scale-110 ${getIconBg(n.type)}`}>
                {getIcon(n.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-bold text-gray-900 truncate pr-2 text-[15px]">{n.title || n.event}</h4>
                  <span className="text-[11px] font-medium text-gray-400 shrink-0 mt-1 uppercase tracking-wider">{smartFormat(n.createdAt, "h:mm A")}</span>
                </div>
                <div className="flex justify-between items-start gap-2">
                  <p className="text-[13px] text-gray-500 line-clamp-2 leading-relaxed">{n.message || n.data?.message}</p>
                  <div className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${!n.read ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]' : 'bg-transparent'}`} />
                </div>
              </div>
            </button>
          ))
        ) : (
          <div className="text-sm text-gray-500 text-center py-8">No notifications</div>
        )}
      </div>

      <div className="w-full block mt-6">
        <button
          onClick={() => {
            if (typeof onClose === "function") onClose();
            navigate(to);
          }}
          className="w-full py-4 bg-[#0A1629] text-white rounded-2xl font-semibold hover:bg-[#0A1629]/90 active:scale-[0.98] transition-all shadow-lg shadow-[#0A1629]/20 text-[15px]"
        >
          View All Notifications
        </button>
      </div>
    </div>
  );
}
