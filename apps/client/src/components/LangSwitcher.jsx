// Temporary Language Switcher Component
import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { LiaLanguageSolid } from "react-icons/lia";
import { motion, AnimatePresence } from "framer-motion";
import { RiArrowDropDownLine } from "react-icons/ri";
import { LANGUAGES } from "@config";

const DISABLED_LANGUAGE_CODES = new Set(["am"]);
const AVAILABLE_LANGUAGES = LANGUAGES.filter(({ code }) => !DISABLED_LANGUAGE_CODES.has(code));

export default function LangSwitcher() {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const activeLang = String(i18n?.language || "en");
  const displayLang = AVAILABLE_LANGUAGES.some(({ code }) => code === activeLang) ? activeLang : "en";

  useEffect(() => {
    const handleClickOutside = e => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const currentLang = String(i18n?.language || "en");
    document.documentElement.setAttribute("lang", currentLang);
  }, [i18n?.language]);

  useEffect(() => {
    if (DISABLED_LANGUAGE_CODES.has(activeLang)) {
      i18n.changeLanguage("en");
    }
  }, [activeLang, i18n]);

  return (
    <div className="relative inline-block text-white" ref={ref}>
      <button onClick={() => setOpen(!open)} className="flex items-center gap-1 text-sm font-medium px-2 py-1 rounded-full hover:text-primary transition">
        <LiaLanguageSolid size={16} />
        {displayLang.toUpperCase()}
        <span className={`transition-transform ${open ? "rotate-180" : "rotate-0"}`}>
          <RiArrowDropDownLine size={24} />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.15 }}
            className="absolute right-3 mt-1 min-w-[4rem] rounded-md shadow-md text-black text-xs overflow-hidden z-50"
          >
            {AVAILABLE_LANGUAGES.map(lang => (
              <li key={lang.code}>
                <button
                  onClick={() => {
                    i18n.changeLanguage(lang.code); // i18next returns a promise or handles sync internally
                    setOpen(false);
                  }}
                  className="w-full text-left px-3 py-1 bg-secondary-dark-hover transition bg-secondary text-white"
                >
                  {lang.label}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
