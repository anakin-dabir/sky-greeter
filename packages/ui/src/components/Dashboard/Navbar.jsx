import { Link } from "react-router";
import logo from "@ui/assets/logo/logo-light-bg-v2.svg";
import { useTranslation } from "react-i18next";
import { ThemeButton } from "@ui/components";
import { ShowChildren } from "../ShowChildren";
import { NavbarMenus } from "./NavbarMenus";
import "../../styles/header.css";
import { Search } from "lucide-react";
import { useDisclosure } from "@heroui/react";
import { SearchModal } from "./SearchModal";

export function Navbar({ isOpen, onOpenChange, customer = false }) {
  const { t } = useTranslation();
  const { isOpen: isSearchOpen, onOpenChange: onSearchOpenChange, onOpen: onSearchOpen, onClose: onSearchClose } = useDisclosure();

  return (
    <header className={`fixed top-0 w-full left-1/2 -translate-x-1/2  transition-transform duration-300 z-50 translate-y-0`}>
      <nav className={`${"bg-white shadow-sm py-3 sm:py-4 max-lg:rounded-[50px]"} flex justify-between items-center px-6 `}>
        {/* Logo */}
        <div className="flex items-center gap-2">
          <Link to="/">
            <img src={logo} alt="WorldwideGreeter" className="max-sm:w-40 sm:w-52" />
          </Link>
        </div>

        {/* Search Bar */}
        <div className="hidden md:flex flex-1 max-w-xl mx-6">
          <div 
            onClick={onSearchOpen}
            className="w-full flex items-center justify-between px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl cursor-pointer hover:border-gray-300 transition-colors group"
          >
            <span className="text-gray-400 text-sm">{t("nav.search", { defaultValue: "Search" })}</span>
            <Search size={18} className="text-gray-400 group-hover:text-gray-600 transition-colors" />
          </div>
          <SearchModal isOpen={isSearchOpen} onOpenChange={onSearchOpenChange} onClose={onSearchClose} />
        </div>

        {/* Desktop Buttons */}
        <div className="flex gap-2 items-center">
          <NavbarMenus customer={customer} />

          <ShowChildren ef={customer}>
            <ThemeButton fit as={Link} to="/booking" className="max-sm:hidden! h-12">
              Book a Service
            </ThemeButton>
          </ShowChildren>

          {/* Mobile Hamburger */}
          <div className="xl:hidden">
            <button onClick={onOpenChange} className="relative group w-[50px] h-[50px] flex items-center justify-center transition-all duration-200">
              <svg viewBox="0 0 32 32" className={`${isOpen ? "open" : ""} h-8 w-8`}>
                <path
                  d="M27 10 13 10C10.8 10 9 8.2 9 6 9 3.5 10.8 2 13 2 15.2 2 17 3.8 17 6L17 26C17 28.2 18.8 30 21 30 23.2 30 25 28.2 25 26 25 23.8 23.2 22 21 22L7 22"
                  className="line line-top-bottom stroke-primary"
                />
                <path d="M7 16 27 16" className="line stroke-primary" />
              </svg>
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
}
