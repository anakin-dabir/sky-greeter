import { Outlet } from "react-router";
import "./index.css";
import { House, Calendar, Bell, Settings, User } from "lucide-react";
import { useDisclosure } from "@ui/hooks";
import { CallManager, Navbar, NotificationManager, Sidebar } from "@ui/components";
import dayjs from "../../lib/dayjs";
import { cn } from "@ui/utils";
import { RatingsModal } from "@/pages/dashboard/components/RatingsModal";
import { ChatManager } from "@ui/pages";

const links = [
  { name: "Overview", Icon: House, href: "/dashboard", exact: true },
  { name: "My Bookings", Icon: Calendar, href: "/dashboard/booking" },
  { name: "Profile", Icon: User, href: "/dashboard/profile" },
  { name: "Notifications", Icon: Bell, href: "/dashboard/notifications" },
  { name: "Settings", Icon: Settings, href: "/dashboard/settings" },
];

import { useState } from "react";

export function Dashboard() {
  const { isOpen, onOpenChange, onClose } = useDisclosure();
  const [isCollapsed, setIsCollapsed] = useState(() => localStorage.getItem("sidebar-collapsed") === "true");

  const toggleCollapse = () => {
    setIsCollapsed(prev => {
      const next = !prev;
      localStorage.setItem("sidebar-collapsed", String(next));
      return next;
    });
  };

  return (
    <>
      <ChatManager />
      <NotificationManager />
      <CallManager />

      <RatingsModal />
      <Navbar isOpen={isOpen} onOpenChange={onOpenChange} customer />
      <div className={cn("bg-white-background w-full min-h-screen overflow-x-hidden", isOpen && "h-screen overflow-hidden")}>
        <Sidebar isOpen={isOpen} onClose={onClose} links={links} isCollapsed={isCollapsed} onToggleCollapse={toggleCollapse} />
        <div className={cn(
          "mt-[100px] h-full px-4 xl:px-6 pb-4 pt-0 transition-all duration-300",
          isCollapsed ? "xl:ml-[140px] xl:w-[calc(100%-140px)]" : "xl:ml-[370px] xl:w-[calc(100%-370px)]"
        )}>
          <Outlet />
        </div>
      </div>
    </>
  );
}
