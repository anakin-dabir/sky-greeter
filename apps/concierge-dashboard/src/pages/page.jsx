import { Outlet } from "react-router";
import { Briefcase, Wallet, ChartColumn, User, Bell, Settings, Home } from "lucide-react";
import { useDisclosure } from "@ui/hooks";
import { CallManager, Navbar, NotificationManager, Sidebar } from "@ui/components";
import { cn } from "@ui/utils";
import { RatingModal } from "@/components/RatingModal";
import { ChatManager } from "@ui/pages";

const links = [
  { name: "Overview", Icon: Home, href: "/", exact: true },
  { name: "Assignments", Icon: Briefcase, href: "/assignments" },
  { name: "Analytics", Icon: ChartColumn, href: "/analytics" },
  { name: "Payment", Icon: Wallet, href: "/payments" },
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
      <RatingModal />
      <Navbar isOpen={isOpen} onOpenChange={onOpenChange} />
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
