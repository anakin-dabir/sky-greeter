import { Button, DropdownSection, DropdownItem, Badge, Tooltip } from "@heroui/react";
import { DropdownMenu } from "../Dropdown";
import { useSelector } from "react-redux";
import { ChevronDown, User2, Settings, Bell, LogOut, MessageCircleMore, Sun } from "lucide-react";
import { Link } from "react-router";
import { getFullName } from "../../utils";
import { useLogout } from "../../hooks";
import { UserAvatar } from "../UserAvatar";
import { useRef, useState, useEffect, useMemo } from "react";
import { NotificationsDropdown, MessagesDropdown } from "../Navbar";
import { useGetInboxQuery, useGetUnreadCountQuery } from "../../api";
import { useTranslation } from "react-i18next";

export function NavbarMenus({ customer }) {
  const { t } = useTranslation();
  const user = useSelector(state => state.auth.user);
  const { logout, isLoading } = useLogout();

  const DROPDOWN_ITEMS = [
    { label: t("nav.profile", { defaultValue: "Profile" }), href: customer ? "/dashboard/profile" : "/profile", icon: User2 },
    { label: t("nav.settings", { defaultValue: "Settings" }), href: customer ? "/dashboard/settings" : "/settings", icon: Settings },
    { label: t("nav.notifications", { defaultValue: "Notifications" }), href: customer ? "/dashboard/notifications" : "/notifications", icon: Bell },
  ];

  const [activeDropdown, setActiveDropdown] = useState(null);
  const dropdownRef = useRef(null);
  const toggleDropdown = name => {
    setActiveDropdown(prev => (prev === name ? null : name));
  };
  useEffect(() => {
    const handler = e => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target) && !e.target.closest(".dropdown-trigger")) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, []);

  const lastReadAt = user?.notification?.lastReadAt;
  const { data } = useGetUnreadCountQuery({ lastReadAt });
  const unreadCount = data?.data?.unreadCount || 0;

  const myUserId = user._id;
  const { data: inbox, isLoading: messagesLoading } = useGetInboxQuery({ limit: 10 });
  const inboxMessages = inbox?.data || [];
  const filteredInbox = inboxMessages.filter(c => c.participants?.find(p => (p._id || p) !== myUserId));
  const totalUnreadCount = useMemo(() => {
    return filteredInbox.reduce((acc, c) => acc + (c.unreadCounts?.[myUserId] || 0), 0);
  }, [filteredInbox, myUserId]);

  return (
    <>
      <div className="max-lg:hidden! flex items-center gap-4">
        <div className="flex items-center gap-4 relative">
          {/* Messages Icon */}
          <div className="relative">
            <Button
              isIconOnly
              radius="full"
              variant="light"
              disableRipple
              className="dropdown-trigger relative flex overflow-visible"
              onPress={() => toggleDropdown("messages")}
            >
              <Badge color="danger" className="bg-red-600 items-center" content={totalUnreadCount ? totalUnreadCount : ""} hidden={!totalUnreadCount}>
                <MessageCircleMore size={22} className="text-gray-600" />
              </Badge>
            </Button>

            {activeDropdown === "messages" && (
              <div ref={dropdownRef} className="absolute top-13 left-1/2 -translate-x-1/2">
                <MessagesDropdown
                  to={customer ? "/dashboard/chat" : "/chat"}
                  filteredInbox={filteredInbox}
                  isLoading={messagesLoading}
                  userDashboard={customer}
                  onClose={() => setActiveDropdown(null)}
                />
              </div>
            )}
          </div>

          {/* Notifications Icon */}
          <div className="relative">
            <Button
              isIconOnly
              radius="full"
              variant="light"
              className="dropdown-trigger relative flex overflow-visible"
              disableRipple
              onPress={() => toggleDropdown("notifications")}
            >
              <Badge color="danger" className="bg-red-600 items-center text-sm!" content={unreadCount ? unreadCount : ""} hidden={!unreadCount}>
                <Bell size={22} className="text-gray-600" />
              </Badge>
            </Button>

            {activeDropdown === "notifications" && (
              <div ref={dropdownRef} className="absolute top-13 left-1/2 -translate-x-1/2">
                <NotificationsDropdown to={customer ? "/dashboard/notifications" : "/notifications"} onClose={() => setActiveDropdown(null)} />
              </div>
            )}
          </div>
        </div>

        {/* Profile Dropdown */}
        <div className="relative">
          <button 
            onClick={() => toggleDropdown("profile")}
            className="flex items-center gap-2 px-2 dropdown-trigger"
          >
            <UserAvatar user={user} size="md" />
            <div className="max-lg:hidden">
                <div className="font-medium text-gray-700 max-w-20 truncate text-left">{user.firstName}</div>
                {/* <div className="text-xs text-gray-500 text-left">Admin</div> */}
            </div>
            <ChevronDown size={18} className={`transition-transform duration-200 ${activeDropdown === "profile" ? "rotate-180" : ""}`} />
          </button>

          {activeDropdown === "profile" && (
            <div ref={dropdownRef} className="absolute top-14 right-0 w-64 bg-white border border-gray-200 shadow-xl rounded-2xl overflow-hidden z-50 p-2 transform origin-top-right transition-all">
                {DROPDOWN_ITEMS.map((item, index) => (
                  <Link 
                    key={index} 
                    to={item.href}
                    onClick={() => setActiveDropdown(null)}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 rounded-xl transition-colors text-gray-700 font-medium"
                  >
                    <item.icon size={20} className="text-gray-500" />
                    {item.label}
                  </Link>
                ))}
                
                {/* Theme Toggle (Mock) */}
                <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 rounded-xl transition-colors text-gray-700 font-medium text-left">
                    <Sun size={20} className="text-gray-500" />
                    {t("nav.theme", { defaultValue: "Theme" })}
                </button>

                <div className="h-px bg-gray-100 my-1" />

                <button
                    onClick={logout}
                    disabled={isLoading}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-50 rounded-xl transition-colors text-red-600 font-medium text-left"
                >
                    <LogOut size={20} />
                    {isLoading ? t("nav.loggingOut", { defaultValue: "Logging Out..." }) : t("nav.logout", { defaultValue: "Logout" })}
                </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
