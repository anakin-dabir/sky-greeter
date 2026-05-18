import { useEffect, useRef, useState } from "react";
import { User, Settings, Sun, LogOut } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { RiArrowDropDownLine } from "react-icons/ri";
import { Link } from "react-router";
import { useLogout } from "@ui/hooks";
import { getImageUrl } from "@ui/utils";

const LINKS = [
  { name: "Dashboard", href: "/dashboard", icon: Sun },
  { name: "Profile", href: "/dashboard/profile", icon: User },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export default function ProfileDropdown({ user }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const menuRef = useRef(null);
  const { logout, isLoading } = useLogout();

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target) && menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", handleClickOutside);
    return () => document.removeEventListener("pointerdown", handleClickOutside);
  }, []);

  useEffect(() => {
    const keyHandler = e => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", keyHandler);
    return () => window.removeEventListener("keydown", keyHandler);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={wrapperRef}>
      <button onClick={() => setOpen(p => !p)} className="flex items-center gap-2 py-px rounded-full transition-colors text-white hover:text-primary">
        {user?.img_url ? (
          <img src={getImageUrl(user?.img_url)} alt="avatar" className="size-9 rounded-full object-cover border" />
        ) : (
          <div className="w-9 h-9 rounded-full flex items-center justify-center font-medium bg-gray-300 text-black">
            {user?.firstName?.[0]?.toUpperCase() ?? "?"}
          </div>
        )}

        <span className="font-medium max-w-36 truncate">{user?.firstName}</span>
        <span className={`transition-transform ${open ? "rotate-180" : "rotate-0"}`}>
          <RiArrowDropDownLine size={24} />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.15 }}
            className="text-white overflow-hidden z-50
            absolute right-0 mt-2 w-56 rounded-md
            bg-secondary"
          >
            {LINKS.map((link, index) => {
              return <DropdownItem key={index} label={link.name} href={link.href} Icon={link.icon} onClick={() => setOpen(false)} />;
            })}

            <div className="border-t my-1 border-gray-200 dark:border-gray-700"></div>

            <button onClick={logout} className="flex w-full items-center gap-3 px-4 py-3 text-red-300 bg-secondary-dark-hover">
              <LogOut size={18} />
              {isLoading ? "Logging Out..." : "Logout"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DropdownItem({ Icon, label, onClick, href }) {
  return (
    <Link
      to={href}
      onClick={onClick}
      className="
        flex w-full items-center gap-3 px-4 py-3
        bg-secondary-dark-hover transition-colors
      "
    >
      <Icon size={18} />
      <span>{label}</span>
    </Link>
  );
}
