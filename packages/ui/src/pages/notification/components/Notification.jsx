import { cn } from "@heroui/react";
import { Button } from "../../../components/Button";
import { CircleCheckBig, X } from "lucide-react";
import { useDayjs } from "../../../lib";
import { NOTIFICATION_EVENT_LOOKUP } from "../constants/iconConfig";
import { useMemo } from "react";
import { useNavigate } from "react-router";
import { useNotificationMarkAsRead } from "../../../hooks";

export function Notification({ notification, isReadMode }) {
  const { title, message, createdAt, event, read, data = {} } = notification || {};
  const navigate = useNavigate();
  const { smartFormat } = useDayjs();
  const iconConfig = NOTIFICATION_EVENT_LOOKUP[event] || NOTIFICATION_EVENT_LOOKUP.systemAlerts || {
    Icon: CircleCheckBig,
    iconBackgroundClassName: "bg-gray-100 text-[#374758]",
  };

  const isRead = useMemo(() => !!read, [read]);
  const { handleMarkRead } = useNotificationMarkAsRead();

  const handleCardClick = (e) => {
    if (e?.target?.closest?.("button")) return;
    if (data?.link) {
      navigate(data.link);
      handleMarkRead(undefined, notification);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className={cn(
        "relative rounded-[20px] border p-6 w-full text-left transition-all group mb-4 cursor-pointer",
        isRead ? "bg-white border-gray-100" : "bg-sky-50/30 border-sky-100 shadow-sm"
      )}
    >
      <div className="flex gap-4">
        <div className={cn("size-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5", iconConfig?.iconBackgroundClassName)}>
          {iconConfig?.Icon ? <iconConfig.Icon size={20} /> : <CircleCheckBig size={20} />}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start mb-1.5 h-6">
            <h4 className={cn("text-[15px] font-bold text-[#001C34] truncate pr-4", isRead && "font-semibold opacity-80")}>
              {title}
            </h4>

            <div className="flex items-center gap-4 shrink-0">
              <span className="text-[13px] font-medium text-gray-400">
                {smartFormat(createdAt)}
              </span>
              <button
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 -mr-1.5"
                onClick={(e) => {
                  e.stopPropagation();
                  // Dismiss logic placeholder
                }}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <p className={cn("text-[14px] text-[#6B7280] leading-relaxed mb-4 pr-8 line-clamp-2", isRead && "opacity-70")}>
            {message}
          </p>

          <div className="flex justify-between items-center mt-auto h-8">
            <span className="text-[12px] font-medium text-gray-400">
              {smartFormat(createdAt)}
            </span>

            {!isRead && !isReadMode && (
              <Button
                onPress={e => {
                  e.stopPropagation();
                  handleMarkRead(e, notification);
                }}
                className="w-fit bg-white border border-gray-200 text-[#374758] font-semibold h-8 px-4 rounded-full text-[12px] hover:bg-gray-50 shadow-sm"
              >
                Mark as Read
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
