import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router";
import { RiArrowDropDownLine } from "react-icons/ri";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import logo from "../../assets/logoDark2.png";
import { useSelector } from "@ui/hooks";
import { SERVICE_TYPES } from "@config";
import { UserProfileDropdown } from "./UserProfileDropdown";

const SERVICE_MENU_ITEMS = [
  { key: "Arrival", href: "/services/Arrival" },
  { key: "Departure", href: "/services/Departure" },
  { key: "FlightConnection", href: "/services/FlightConnection" },
  { key: "curbsideCoordination", href: "/services/curbsideCoordiantion" },
];

const CORPORATE_TRAVEL_MENU_ITEMS = [
  { key: "private", href: "/CarServicePartner" },
  { key: "corporate", href: "/corporateTravel" },
];

export default function Header() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [show, setShow] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [mobileCorporateOpen, setMobileCorporateOpen] = useState(false);
  const menuRef = useRef(null);

  // Click outside to close mobile menu
  const toggleButtonRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = e => {
      if (isOpen && menuRef.current && !menuRef.current.contains(e.target) && toggleButtonRef.current && !toggleButtonRef.current.contains(e.target)) {
        setIsOpen(false);
        setMobileServicesOpen(false);
        setMobileCorporateOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const location = useLocation();
  const { sessionValid = false, loading } = useSelector(state => state.auth);

  if (location.pathname.startsWith("/dashboard") && (sessionValid || loading)) return null;
  return (
    <header
      className={`fixed top-6 max-w-7xl 2xl:max-w-8xl w-full left-1/2 -translate-x-1/2  transition-transform duration-300 z-50
        ${show ? "translate-y-0" : "-translate-y-40"}`}
    >
      <nav className={`bg-black-overlay border border-secondary backdrop-blur-2xl rounded-[50px] py-4 flex justify-between items-center px-6 `}>
        {/* Logo */}
        <div className="flex items-center gap-2">
          <Link to="/">
            <img src={logo} alt="Worldwide Greeter" />
          </Link>
        </div>

        {/* Desktop Menu */}
        <ul className="hidden xl:flex gap-8 text-white">
          <li className={`transition ${location.pathname === "/" ? "text-primary" : "hover:text-primary"}`}>
            <Link to="/" className="text-sm 2xl:text-base">{t("header.home")}</Link>
          </li>

          <li className="relative group">
            <button className="flex items-center hover:text-primary transition leading-none">
              <span className="text-sm 2xl:text-base">{t("header.services")}</span>
              <RiArrowDropDownLine size={24} />
            </button>
            <ul
              className="absolute left-0 mt-2 w-52 bg-secondary rounded-xl shadow-lg
              opacity-0 invisible group-hover:opacity-100 group-hover:visible
              transition-all duration-200 overflow-hidden"
            >
              {SERVICE_MENU_ITEMS.map(({ key, href }, idx) => (
                <li key={idx} className="px-2 py-1 text-sm">
                  <Link to={href} className="block px-4 py-1 rounded-lg transition bg-secondary-dark-hover">
                    {t(`services.${key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </li>

          <li className={`transition ${location.pathname === "/services/GroundTransportation" ? "text-primary" : "hover:text-primary"}`}>
            <Link to="/services/GroundTransportation" className="text-sm 2xl:text-base">{SERVICE_TYPES.GroundTransportation}</Link>
          </li>

          <li className="relative group">
            <button className="flex items-center hover:text-primary transition leading-none">
              <span className="text-sm 2xl:text-base">{t("header.carservicepartner")}</span>
              <RiArrowDropDownLine size={24} />
            </button>
            <ul
              className="absolute left-0 mt-2 w-52 bg-secondary rounded-xl shadow-lg
              opacity-0 invisible group-hover:opacity-100 group-hover:visible
              transition-all duration-200 overflow-hidden"
            >
              {CORPORATE_TRAVEL_MENU_ITEMS.map(({ key, href }, idx) => (
                <li key={idx} className="px-2 py-1 text-sm">
                  {href ? (
                    <Link to={href} className="block px-4 py-1 rounded-lg transition bg-secondary-dark-hover">
                      {t(`header.${key}`)}
                    </Link>
                  ) : (
                    <span className="block px-4 py-1 rounded-lg text-white/40 cursor-not-allowed select-none">
                      {t(`header.${key}`)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </li>
          <li className={`transition ${location.pathname === "/about" ? "text-primary" : "hover:text-primary"}`}>
            <Link to="/about" className="text-sm 2xl:text-base">{t("header.aboutUs")}</Link>
          </li>
          {/* <li className={`transition ${location.pathname === "/contact" ? "text-primary" : "hover:text-primary"}`}>
            <Link to="/contact">{t("header.contactUs")}</Link>
          </li> */}
          <li className={`transition ${location.pathname === "/careers" ? "text-primary" : "hover:text-primary"}`}>
            <Link to="/careers" className="text-sm 2xl:text-base">{t("header.careers")}</Link>
          </li>

          <li className={`transition ${location.pathname === "/blog" ? "text-primary" : "hover:text-primary"}`}>
            <Link to="/blog" className="text-sm 2xl:text-base">{t("header.blog")}</Link>
          </li>
        </ul>

        {/* Desktop Buttons */}
        <UserProfileDropdown />

        {/* Mobile Hamburger */}
        <div className="md:hidden">
          <button
            ref={toggleButtonRef}
            onClick={() => setIsOpen(!isOpen)}
            className="relative group w-[50px] h-[50px] flex items-center justify-center transition-all duration-200"
          >
            <svg viewBox="0 0 32 32" className={`${isOpen ? "open" : ""} h-8 w-8`}>
              <path
                d="M27 10 13 10C10.8 10 9 8.2 9 6 9 3.5 10.8 2 13 2 15.2 2 17 3.8 17 6L17 26C17 28.2 18.8 30 21 30 23.2 30 25 28.2 25 26 25 23.8 23.2 22 21 22L7 22"
                className="line line-top-bottom stroke-white"
              />
              <path d="M7 16 27 16" className="line stroke-white" />
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={menuRef}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="md:hidden absolute top-full mt-2 w-full max-w-6xl bg-black-overlay rounded-2xl p-6 text-white backdrop-blur-xl border border-[#001A24] z-40"
          >
            <ul className="flex flex-col gap-2">
              <li>
                <Link to="/" onClick={() => setIsOpen(false)}>
                  {t("header.home")}
                </Link>
              </li>

              {/* Services Dropdown */}
              <li>
                <div className="flex flex-col -ml-3">
                  <div
                    className="flex justify-between items-center px-3 py-1 cursor-pointer hover:text-primary transition"
                    onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
                  >
                    {t("header.services")}
                    <RiArrowDropDownLine size={20} className={`${mobileServicesOpen ? "rotate-180" : ""} transition-transform`} />
                  </div>

                  {mobileServicesOpen && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="flex flex-col gap-1 pl-4 overflow-hidden"
                    >
                      {SERVICE_MENU_ITEMS.map(
                        ({ key, href }, idx) => (
                          <li key={idx}>
                            <Link
                              to={href}
                              onClick={() => {
                                setIsOpen(false);
                                setMobileServicesOpen(false);
                              }}
                              className="block px-3 py-1 rounded-md hover:bg-secondary-dark-hover transition"
                            >
                              {t(`services.${key}`)}
                            </Link>
                          </li>
                        )
                      )}
                    </motion.ul>
                  )}
                </div>
              </li>

              <li>
                <div className="flex flex-col -ml-3">
                  <div
                    className="flex justify-between items-center px-3 py-1 cursor-pointer hover:text-primary transition"
                    onClick={() => setMobileCorporateOpen(!mobileCorporateOpen)}
                  >
                    {t("header.carservicepartner")}
                    <RiArrowDropDownLine size={20} className={`${mobileCorporateOpen ? "rotate-180" : ""} transition-transform`} />
                  </div>

                  {mobileCorporateOpen && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="flex flex-col gap-1 pl-4 overflow-hidden"
                    >
                      {CORPORATE_TRAVEL_MENU_ITEMS.map(({ key, href }, idx) => (
                        <li key={idx}>
                          {href ? (
                            <Link
                              to={href}
                              onClick={() => {
                                setIsOpen(false);
                                setMobileCorporateOpen(false);
                              }}
                              className="block px-3 py-1 rounded-md hover:bg-secondary-dark-hover transition"
                            >
                              {t(`header.${key}`)}
                            </Link>
                          ) : (
                            <span className="block px-3 py-1 rounded-md text-white/40 cursor-not-allowed select-none">
                              {t(`header.${key}`)}
                            </span>
                          )}
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </div>
              </li>

              <li>
                <Link to="/services/GroundTransportation" onClick={() => setIsOpen(false)}>
                  {SERVICE_TYPES.GroundTransportation}
                </Link>
              </li>

              <li>
                <Link to="/about" onClick={() => setIsOpen(false)}>
                  {t("header.aboutUs")}
                </Link>
              </li>
              <li>
                <Link to="/blog" onClick={() => setIsOpen(false)}>
                  {t("header.blog")}
                </Link>
              </li>
              <li>
                <Link to="/contact" onClick={() => setIsOpen(false)}>
                  {t("header.contactUs")}
                </Link>
              </li>
              <li>
                <Link to="/careers" onClick={() => setIsOpen(false)}>
                  {t("header.careers")}
                </Link>
              </li>
            </ul>

            <div className="mt-4">
              <UserProfileDropdown sidebar />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
