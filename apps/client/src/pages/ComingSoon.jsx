import { useTranslation } from "react-i18next";
import HeroHeading from "../components/HeroHeading";
import { motion } from "framer-motion";
import { Link } from "react-router"; 
import heroBg from "../assets/comingSoon.webp";
import { BsFillTelephoneXFill, BsPhoneVibrate } from "react-icons/bs";
import { MdEmail } from "react-icons/md"
import PageMeta from "../components/PageMeta";

export default function ComingSoon() {
  const { t, i18n } = useTranslation(); 
  const currentLang = i18n.language; 

  return (
    <>
      <PageMeta title="Coming Soon" description="Welcome to Worldwide Greeter" />
    <div
      className={`overflow-hidden px-6 sm:px-12 min-h-screen flex flex-col items-center justify-center bg-black-main relative ${currentLang === "ar" ? "arabic-font" : " "}`}
      style={{
        backgroundImage: `linear-gradient(360deg, rgba(0, 26, 36, 0.7) 61.59%, rgba(0, 100, 138, 0.35) 110.92%), url(${heroBg})`, // gradient bg
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* text wrapper */}
      <motion.div
        className="relative z-10 text-center p-8 md:pt-36"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        {/* main title */}
        <span className="text-6xl sm:text-8xl 2xl:text-9xl font-bold text-white tracking-tight">
          <HeroHeading>{t("comingSoon.title")}</HeroHeading>
        </span>

        {/* subtitle */}
        {/* <motion.p
          className="mt-4 text-sm sm:text-lg 2xl:text-2xl text-primary-light max-w-2xl mx-auto"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
        >
          {t("comingSoon.subtitle")}
        </motion.p> */}
        <div className="border border-primary-light rounded-2xl p-6 shadow-md bg-black-main/80 max-w-md mx-auto mt-12">
          <h3 className="text-lg sm:text-xl font-bold text-primary-light mb-4">
            {t("comingSoon.noticeTitle")}
          </h3>
          <p className="text-white text-sm sm:text-base mb-3">
            {t("comingSoon.noticeSubtitle")}
          </p>
          <ul className="space-y-2 text-[15px] bg-white/20 rounded-lg p-1 text-white">
            <li className="flex items-center justify-center space-x-2">
              <BsFillTelephoneXFill className="w-4 h-4 " />
              <a
                href="tel:+18007055518"
                className="hover:text-black hover:font-bold transition-colors"
              >
                800 705 5518
              </a>
            </li>
            <li className="flex items-center justify-center space-x-2">
              <BsPhoneVibrate className="w-4 h-4 " />
              <a
                href="tel:+12029782003"
                className="hover:text-black hover:font-bold transition-colors"
              >
                202 978 2003
              </a>
            </li>
            <li className="flex items-center justify-center space-x-2">
              <MdEmail className="w-4 h-4" />
              <a
                href="mailto:Info@worldwidegreeter.com"
                className="hover:text-black hover:font-bold transition-colors"
              >
                Info@worldwidegreeter.com
              </a>
            </li>
          </ul>
          <p className="text-white text-xs mt-3">
            {t("comingSoon.noticeBottom")}
          </p>
        </div>
        {/* animated lines */}
        <motion.div
          className="flex justify-center mt-6 gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.6 }}
        >
          <motion.span
            className="block w-12 h-1 bg-primary rounded-full"
            animate={{ x: [0, 10, 0] }}
            transition={{
              repeat: Infinity,
              duration: 1.2,
              ease: "easeInOut",
            }}
          />
          <motion.span
            className="block w-8 h-1 bg-primary rounded-full"
            animate={{ x: [0, -10, 0] }}
            transition={{
              repeat: Infinity,
              duration: 1.5,
              ease: "easeInOut",
            }}
          />
          <motion.span
            className="block w-6 h-1 bg-primary rounded-full"
            animate={{ x: [0, 6, 0] }}
            transition={{
              repeat: Infinity,
              duration: 1.3,
              ease: "easeInOut",
            }}
          />
        </motion.div>
            
        {/* back home button */}
        <motion.div
          className="mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 1 }}
        >
          <Link
            to="/"
            className="btn-secondary px-6 py-3 rounded-xl font-medium inline-block"
          >
            {t("comingSoon.backHome")}
          </Link>
        </motion.div>
      </motion.div>
    </div>
    </>
  );
}
