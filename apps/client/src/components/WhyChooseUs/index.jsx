import React, { useRef, useState, useEffect } from "react";
import { motion, useMotionValue, animate, useInView } from "framer-motion";
import { useTranslation } from "react-i18next";

// Icons
import { BsPersonHeart } from "react-icons/bs";
import { FaTruckPlane, FaClock } from "react-icons/fa6";
import { MdOutlineSecurity } from "react-icons/md";
import { CheckCircle } from "lucide-react";
import planeIcon from "../../assets/plane.svg";
import SubHeading from "../SubHeading";
import { MapChart } from "./MapChart";

// Animated Number Component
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

  return <p className="text-xl font-bold">{display}</p>;
}

// Main Component
export default function WhyChooseUs() {
  const { t } = useTranslation();

  // Refs & InView
  const benefitsRef = useRef(null);
  const benefitsInView = useInView(benefitsRef, { once: false, margin: "-50px" });

  // Cards Data
  const cards = [
    { title: t("why_choose_us.cards.0.title"), desc: t("why_choose_us.cards.0.desc"), icon: <BsPersonHeart size={20} className="text-black-main" /> },
    { title: t("why_choose_us.cards.1.title"), desc: t("why_choose_us.cards.1.desc"), icon: <FaClock size={20} className="text-black-main" /> },
    { title: t("why_choose_us.cards.2.title"), desc: t("why_choose_us.cards.2.desc"), icon: <FaTruckPlane size={20} className="text-black-main" /> },
    { title: t("why_choose_us.cards.3.title"), desc: t("why_choose_us.cards.3.desc"), icon: <img src={planeIcon} alt="Plane" className="w-6 h-6" /> },
    { title: t("why_choose_us.cards.4.title"), desc: t("why_choose_us.cards.4.desc"), icon: <MdOutlineSecurity size={20} className="text-black-main" /> },
  ];

  // Benefits Data
  const benefitsRaw = t("why_choose_us.benefits", { returnObjects: true });
  const benefits = Array.isArray(benefitsRaw)
    ? benefitsRaw
    : benefitsRaw && typeof benefitsRaw === "object"
      ? Object.values(benefitsRaw)
      : [];

  return (
    <section className="w-full px-4 lg:px-20 py-12 lg:py-20 bg-white">
      {/* Left Column - Benefits List */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 items-center gap-8">
        <div>
          {/* Section Title */}
          <SubHeading className="text-2xl lg:text-4xl font-bold text-black-main mb-6">{t("why_choose_us.title")}</SubHeading>

          {/* Benefits Animation List */}
          <motion.ul
            ref={benefitsRef}
            className="space-y-4"
            initial="hidden"
            animate={benefitsInView ? "visible" : "hidden"}
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: 0.2 },
              },
            }}
          >
            {benefits.map((item, idx) => (
              <motion.li
                key={idx}
                className="flex items-start gap-3 text-black-body text-base"
                variants={{
                  hidden: { opacity: 0, x: -20 },
                  visible: { opacity: 1, x: 0 },
                }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                <CheckCircle className="text-primary w-5 h-5 shrink-0 mt-1" />
                <div className="flex flex-col">
                  <div className="font-bold text-gray-700">{typeof item === "object" && item !== null ? item.heading : String(item || "")}</div>
                  <div className="text-gray-600">{typeof item === "object" && item !== null ? item.description : ""}</div>
                </div>
              </motion.li>
            ))}
          </motion.ul>
        </div>

        {/* Right Column - Premium Experience Card */}
        <MapChart />
      </div>

      {/* Cards Section */}
      <motion.div
        className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.3 } },
        }}
      >
        {cards.map((card, idx) => (
          <motion.div
            key={idx}
            className="bg-white border border-primary-light shadow-sm rounded-2xl p-6 text-center cursor-default"
            variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            {/* Card Icon Animation */}
            <motion.div
              className="w-12 h-12 shadow-[0_0_20px_rgba(0,0,0,0.2)] rounded-full flex items-center justify-center mx-auto mb-4"
              animate={{ y: ["0%", "-6%", "0%"] }}
              transition={{ duration: 3, repeat: Infinity, repeatType: "loop", ease: "easeInOut" }}
            >
              {card.icon}
            </motion.div>

            {/* Card Title & Description */}
            <h4 className="text-md font-bold text-black-main mb-2 lg:whitespace-nowrap">{card.title}</h4>
            <p className="text-xs text-black-body">{card.desc}</p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

// Single Stat Component
function Stat({ icon, value, sub }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  const match = value.toString().match(/^([\d,]+)(.*)$/);
  const animatedValue = match ? match[1] : value;
  const staticSuffix = match ? match[2] : "";

  return (
    <motion.div
      ref={ref}
      className="flex flex-col items-center flex-1"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      {/* Animated Number */}
      <div className="text-xl font-bold text-black-heading flex">
        {isInView && <AnimatedNumber value={animatedValue} />}
        <span>{staticSuffix}</span>
      </div>

      {/* Subtitle */}
      {sub && <p className="text-sm text-black-body">{sub}</p>}
    </motion.div>
  );
}
