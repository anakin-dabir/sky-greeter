import { useState } from "react";
import { Outlet, useLocation } from "react-router";
import { Calendar, Users, Wallet, ClipboardCheck, Award, House, LucideBriefcaseBusiness, ChartColumn } from "lucide-react";
import { useDisclosure } from "@ui/hooks";
import { CallManager, Navbar, NotificationManager, Sidebar } from "@ui/components";
import { cn } from "@ui/utils";
import { ChatManager } from "@ui/pages";
import { useTranslation } from "react-i18next";

const linkDefs = [
  { key: "sidebar.overview", Icon: House, href: "/", exact: true },
  { key: "sidebar.bookings", Icon: Calendar, href: "/bookings" },
  { key: "sidebar.assignConcierge", Icon: Users, href: "/assign-concierge" },
  { key: "sidebar.dispatch", Icon: ClipboardCheck, href: "/dispatch" },
  { key: "sidebar.customers", Icon: Users, href: "/customers" },
  { key: "sidebar.concierges", Icon: Users, href: "/concierges" },
  { key: "sidebar.payment", Icon: Wallet, href: "/payments" },
  { key: "sidebar.partnerApplications", Icon: Award, href: "/partner-applications" },
  { key: "sidebar.jobApplications", Icon: LucideBriefcaseBusiness, href: "/job-applications" },
  { key: "sidebar.analytics", Icon: ChartColumn, href: "/analytics" },
];

export function Dashboard() {
  const { isOpen, onOpenChange, onClose } = useDisclosure();
  const [isCollapsed, setIsCollapsed] = useState(() => localStorage.getItem("sidebar-collapsed") === "true");
  const { t } = useTranslation();
  const location = useLocation();
  const isDispatchPage = location.pathname.startsWith("/dispatch");
  const links = linkDefs.map(({ key, ...rest }) => ({ name: t(key), ...rest }));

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

      <Navbar isOpen={isOpen} onOpenChange={onOpenChange} />
      <div className={cn("bg-white-background w-full min-h-screen overflow-x-hidden", isOpen && "h-screen overflow-hidden")}>
        {!isDispatchPage && <Sidebar isOpen={isOpen} onClose={onClose} links={links} isCollapsed={isCollapsed} onToggleCollapse={toggleCollapse} />}
        <div 
          className={cn(
            "mt-[100px] h-full pb-4 pt-0 transition-all duration-300", 
            isDispatchPage ? "px-0" : "px-4 xl:px-6", 
            !isDispatchPage && (isCollapsed ? "xl:ml-[140px] xl:w-[calc(100%-140px)]" : "xl:ml-[370px] xl:w-[calc(100%-370px)]")
          )}
        >
          <Outlet />
        </div>
      </div>
    </>
  );
}
