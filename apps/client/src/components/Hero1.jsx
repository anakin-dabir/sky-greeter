// Imports & setup
import { useTranslation } from "react-i18next";
import HeroHeading from "./HeroHeading";
import BookButton from "./BookButton";
import { motion, useMotionValue, useInView, animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { links } from "../links";


// Icons
import { MdKeyboardArrowRight } from "react-icons/md";
import { VscWorkspaceTrusted } from "react-icons/vsc";
import { FaClock } from "react-icons/fa6";
import { IoPeople } from "react-icons/io5";

// bgImage
import heroBg from "../assets/homepageHero.png";

// Animated number
function AnimatedNumber({ value }) {
  const motionVal = useMotionValue(0);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    // Animate numeric value
    if (!isNaN(parseFloat(value))) {
      const controls = animate(motionVal, parseFloat(value), {
        duration: 1.5,
        onUpdate: v => setDisplay(Math.floor(v)),
      });
      return () => controls.stop();
    } else {
      setDisplay(value);
    }
  }, [value]);

  return <p className="text-lg font-bold">{display}</p>;
}

// Hero section
export default function Hero() {
  const { t } = useTranslation();

  return (
    <section
      className="relative w-full flex items-center overflow-hidden mb-5 min-h-[100vh] lg:min-h-[100vh]"
      style={{
        backgroundImage: `linear-gradient(360deg, rgba(0, 26, 36, 0.8) 69.59%, rgba(0, 100, 138, 0.35) 110.92%), url(${heroBg})`,
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center center",
      }}
    >
      <div className="container mx-auto px-6 lg:px-16 2xl:px-32 mt-40 mb-36">
        {/* Text Content */}
        <div className="max-w-[38rem] 2xl:max-w-[38rem] text-white">
          <span className="text-3xl sm:text-4xl lg:text-6xl font-extrabold mb-7 sm:mb-8 leading-[1.15] sm:leading-[1.12] lg:leading-[4rem]">
            <HeroHeading>{t("hero1.title")}</HeroHeading>
          </span>
          <p className="text-base sm:text-xl text-gray-200 mb-10 sm:mb-12 leading-relaxed sm:leading-relaxed">
            {t("hero1.subtitle")}
          </p>
          {/* Buttons */}
          <div className="flex flex-wrap gap-4 sm:gap-5 mt-2 sm:mt-3">
            <BookButton
              text={t("hero1.bookNow")}
              to={links.booking}
              width="px-6 lg:px-14"
              height="py-3"
            />
            <Link to={links.about} className="btn-secondary font-medium px-6 py-3 rounded-full flex items-center gap-2" >
              {t("hero1.seeHow")} <MdKeyboardArrowRight size={20} />
            </Link>
          </div>
        </div>

        {/* Stats Section */}
        {/* <div style={{ backgroundColor: "rgba(0, 0, 0, 0.3)" }} className="mt-12 mb-20 max-w-[38rem] 2xl:max-w-[50rem] p-6 rounded-xl">
          <div className="flex gap-6">
            <Stat icon={<VscWorkspaceTrusted className="warning-text" />} value="500+" sub={t("hero1.trusted")} />
            <Stat icon={<FaClock className="warning-text" />} value="24/7" sub={t("hero1.available")} />
            <Stat icon={<IoPeople className="warning-text" />} value="50k+" sub={t("hero1.clients")} />
          </div>
        </div> */}
      </div>
    </section>
  );
}

// Single Stat
function Stat({ icon, value, sub }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const match = value.toString().match(/^([\d,]+)(.*)$/);
  const animatedValue = match ? match[1] : value; // Numeric part
  const staticSuffix = match ? match[2] : "";      // "+", "/7", "K+"

  return (
    <motion.div
      ref={ref}
      className="flex flex-col items-center text-white flex-1 min-w-0 text-center"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div className="text-2xl mb-1">{icon}</div>

      <div className="text-lg font-bold flex">
        {isInView && <AnimatedNumber value={animatedValue} />}
        <span>{staticSuffix}</span> {/* Static part */}
      </div>

      {sub && <p className="text-sm text-gray-300">{sub}</p>}
    </motion.div>
  );
}
