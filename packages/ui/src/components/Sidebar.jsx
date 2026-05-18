import { useEffect, useState } from "react";
import { useSelector } from "../hooks";
import { NavLink } from "react-router";
import { Button, ShowChildren, UserAvatar } from "../components";
import { ChevronLeft, ChevronRight, X, Zap } from "lucide-react";
import { cn, callApi } from "../utils";
import { useUpdateProfileMutation } from "../api";
import { useDispatch } from "../hooks";
import { updateUserReducer } from "../store/slice/auth.slice";

export function Sidebar({ isOpen, onClose, links = [], isCollapsed, onToggleCollapse }) {
  const user = useSelector(state => state.auth.user);

  return (
    <>
      {/* Mobile Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/30 z-[999] xl:hidden transition-opacity duration-300 ${isOpen ? "opacity-100 visible" : "opacity-0 invisible"}`}
      />

      {/* SIDEBAR */}
      <div
        className={cn(
          "fixed max-xl:z-[1000] max-xl:top-0 max-xl:bottom-0",
          "xl:left-5 xl:top-[110px] xl:bottom-5",
          "bg-white rounded-tr-[32px] rounded-br-[32px] xl:rounded-[32px]",
          "border border-gray-100 py-6",
          "flex flex-col",
          "h-screen xl:!h-[calc(100vh-120px)]",
          "transition-all duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "max-xl:-translate-x-full",
          isCollapsed ? "xl:w-[100px] px-3" : "xl:w-[300px] px-5"
        )}
      >
        {/* Collapse Toggle (Desktop) */}
        <button
          onClick={onToggleCollapse}
          className="hidden xl:flex absolute -right-3 top-8 items-center justify-center size-6 bg-white border border-gray-100 rounded-full shadow-md text-gray-400 hover:text-blue-500 transition-all z-10"
        >
          {isCollapsed ? <ChevronRight size={14} strokeWidth={3} /> : <ChevronLeft size={14} strokeWidth={3} />}
        </button>

        {/* Close button (mobile) */}
        <ShowChildren ef={isOpen}>
          <Button onClick={onClose} isIconOnly fit variant="flat" color="default" size="md" className="absolute right-2 top-2 xl:hidden">
            <X size={20} />
          </Button>
        </ShowChildren>

        <div className="flex-1 overflow-y-auto custom-scroll overflow-x-hidden">
          <div className="flex flex-col gap-6">
            <UserAvatarAndName user={user} isCollapsed={isCollapsed} />

            <div className="flex flex-col gap-2 pb-6">
              {links.map((link, index) => (
                <Link key={index} {...link} onClick={onClose} isCollapsed={isCollapsed} />
              ))}
            </div>
          </div>
        </div>

      </div>
    </>
  );
}

function Link({ name, Icon, href, exact, onClick, isCollapsed }) {
  return (
    <NavLink
      to={href}
      end={exact}
      onClick={onClick}
      children={({ isActive }) => (
        <div
          title={isCollapsed ? name : ""}
          className={cn(
            "flex items-center transition-all rounded-[16px] cursor-pointer",
            isCollapsed ? "justify-center p-3 size-14 mx-auto" : "gap-4 p-3",
            isActive ? "bg-[#EEF7FE] font-bold text-[#001C34]" : "hover:bg-gray-50 text-[#6B7280] font-medium"
          )}
        >
          <Icon className={cn("flex-shrink-0", isActive ? "text-[#001C34]" : "text-[#6B7280]")} size={22} />
          {!isCollapsed && <div className="text-[16px] whitespace-nowrap overflow-hidden text-ellipsis">{name}</div>}
        </div>
      )}
    />
  );
}

export function UserAvatarAndName({ user, isCollapsed }) {
  const dispatch = useDispatch();
  const [updateProfile] = useUpdateProfileMutation();
  const [status, setStatus] = useState(user?.profile?.status || user?.status || "AVAILABLE");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    setStatus(user?.profile?.status || user?.status || "AVAILABLE");
  }, [user?.profile?.status, user?.status]);

  const statuses = [
    { label: "AVAILABLE", color: "#1E8E3E", bg: "bg-[#E7F6EC]", description: "Available for work" },
    { label: "OFF-DUTY", color: "#94A3B8", bg: "bg-[#F8FAFC]", description: "Not available for any work" },
    { label: "ON BREAK", color: "#F59E0B", bg: "bg-[#FFF9EA]", description: "Available but currently on break" },
  ];

  const handleStatusUpdate = async (newStatus) => {
    const previous = status;
    setStatus(newStatus);
    setIsDropdownOpen(false);
    
    const updatedUser = await callApi(
      updateProfile,
      { profile: { status: newStatus } },
      { success: `Status updated to ${newStatus}` },
      (updatedUser) => {
        if (updatedUser) {
          dispatch(updateUserReducer(updatedUser));
        }
      }
    );

    if (!updatedUser) {
      setStatus(previous);
    } else {
      setStatus(updatedUser?.profile?.status || updatedUser?.status || newStatus);
    }
  };

  const currentStatus = statuses.find((s) => s.label === status) || statuses[0];

  const isConcierge = user?.role === "CONCIERGE";
  const isCustomer = user?.role === "CUSTOMER";

  return (
    <div className={cn("pt-4 flex flex-col items-center mb-6 transition-all", isCollapsed ? "gap-2" : "gap-4")}>
      <div className="relative">
        <div className={cn("rounded-full p-1 border-2 border-gray-100 shadow-sm transition-all", isCollapsed ? "size-14" : "size-24")}>
          <UserAvatar user={user} className="rounded-full size-full text-lg xl:text-2xl" />
        </div>
      </div>

      {!isCollapsed && (
        <div className="flex flex-col items-center text-center">
          <div className="text-[20px] font-black text-[#001C34] leading-tight mb-4">
            {user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : "Sarah Johnson"}
          </div>
          
          {isCustomer ? (
            <div className="bg-[#409EDB] text-white px-5 py-2.5 rounded-full mb-4 flex items-center gap-2 shadow-sm">
              <Zap size={18} className="fill-white" />
              <span className="text-[13px] font-bold tracking-tight">{user?.role?.replace("_", " ")}</span>
            </div>
          ) : (
            <div className={cn(
              "text-[12px] font-bold px-4 py-1.5 rounded-full mb-3 tracking-tight uppercase",
              isConcierge ? "text-[#409EDB] bg-[#EDF7FE]" : "text-[#64748B] border border-gray-100"
            )}>
              {user?.role?.replace("_", " ")}
            </div>
          )}
          
          {isConcierge && (
            <>
              <div className="text-[12px] font-[400] text-[#6B7280] mb-4">
                ID: WGCCG - {String(user?._id || "").slice(-8).toUpperCase() || "N/A"}
              </div>

              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 px-6 py-2 bg-white border border-[#E2E8F0] rounded-full text-[12px] font-medium text-[#64748B] hover:bg-gray-50 transition-all"
                >
                  <div className="size-2.5 rounded-full" style={{ backgroundColor: currentStatus.color }} />
                  {currentStatus.label}
                  <svg width="10" height="6" viewBox="0 0 10 6" fill="none" className={cn("ml-1 opacity-60 transition-transform", isDropdownOpen && "rotate-180")}>
                    <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

              {isDropdownOpen && (
                <div className="absolute top-full mt-3 left-1/2 -translate-x-1/2 w-[240px] bg-white border border-[#E2E8F0] rounded-[24px] shadow-2xl z-50 p-2 animate-fade-in">
                  <div className="px-5 py-2 text-[#999999] text-[14px] font-[400] text-left">Update your status</div>
                  <div className="border-t border-dashed border-[#E2E8F0] mx-4 mb-2" />
                  <div className="flex flex-col gap-1">
                    {statuses.map((s) => (
                      <div
                        key={s.label}
                        onClick={() => handleStatusUpdate(s.label)}
                        className={cn(
                          "flex items-center justify-between px-4 py-3 rounded-full cursor-pointer transition-colors text-[12px] font-semibold",
                          status === s.label ? "bg-[#F1F7FF] text-[#3B96D7]" : "hover:bg-gray-50 text-[#64748B]"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <div className="size-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                          {s.label}
                        </div>
                        <svg width="10" height="6" viewBox="0 0 10 6" fill="none" className="opacity-40">
                          <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    )}
  </div>
  );
}
