import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Link } from "react-router";
import SubHeading from "./SubHeading";

// assets (adjust extensions if needed)
import exp1 from "../assets/exp1.png";
import exp2 from "../assets/exp2.png";

import experienceIcon1 from "../assets/experience1.svg";
import experienceIcon2 from "../assets/experience2.png";
import experienceIcon3 from "../assets/experience3.svg";

export default function ComposedExperience() {
  const { t } = useTranslation();

  const bullets = [
    { icon: experienceIcon1, textKey: "experience.b1" },
    { icon: experienceIcon2, textKey: "experience.b2" },
    { icon: experienceIcon3, textKey: "experience.b3" },
  ];

  return (
    <section className="bg-primary-light py-12 px-6 md:px-12 lg:px-20">
      <div className="max-w-7xl mx-auto flex flex-col-reverse md:flex-row items-center gap-14 lg:gap-20">
        {/* Left: Images */}
        <div className="flex-1 relative flex justify-center md:justify-start items-start pb-12 md:pb-0">
          {/* Main (big) image */}
          <motion.div
            className="relative w-80 md:w-96 lg:w-md h-72 lg:h-80"
            initial={{ opacity: 0, y: 60, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            viewport={{ once: true, amount: 0.5 }}
          >
            <img
              src={exp1}
              alt="A composed experience"
              className="w-full h-full object-cover rounded-xl relative z-10"
            />

            {/* Borders */}
            <div className="absolute -top-2 -left-2 w-[98%] h-[18px] bg-secondary rounded-tr-2xl rounded-tl-2xl z-0"></div>
            <div className="absolute -top-2 -left-2 h-[98%] w-[18px] bg-secondary rounded-bl-2xl rounded-tl-2xl z-0"></div>
          </motion.div>

          {/* Small overlapping image */}
          <motion.div
            className="absolute -bottom-10 -left-4 md:-left-10 w-52 md:w-60 lg:w-80 z-10"
            initial={{ opacity: 0, x: -40, rotate: -2 }}
            whileInView={{ opacity: 1, x: 0, rotate: 0 }}
            transition={{ duration: 0.85, ease: "easeOut", delay: 0.15 }}
            viewport={{ once: true, amount: 0.25 }}
          >
            <div className="relative">
              <img
                src={exp2}
                alt="Composed experience detail"
                className="w-full object-cover rounded-xl h-40 md:h-44 lg:h-56 relative z-10"
              />

              {/* Borders */}
              <div className="absolute -top-2 -left-2 w-[98%] h-[18px] bg-secondary rounded-tr-2xl rounded-tl-2xl z-0"></div>
              <div className="absolute -top-2 -left-2 h-[98%] w-[18px] bg-secondary rounded-bl-2xl rounded-tl-2xl z-0"></div>
            </div>
          </motion.div>
        </div>

        {/* Right: Text + icon bullets */}
        <div className="flex-1 text-left xl:px-4">
          {/* small blue dash */}
          <div className="mb-4">
            <span
              className="inline-block rounded-full"
              style={{
                width: 44,
                height: 4,
                background: "#47B0F3",
              }}
            />
          </div>

          <SubHeading className="text-2xl lg:text-4xl font-bold text-[#001C34] mb-4">
            {t("experience.title")}
          </SubHeading>

          <p className="text-[#4B5563] leading-relaxed text-lg mb-6 max-w-xl">
            {t("experience.p1")}
          </p>

          <ul className="mb-8 space-y-4">
            {bullets.map((b, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <img
                  src={b.icon}
                  alt=""
                  className="w-5 h-5 mt-[3px] flex-shrink-0"
                />
                <span className="text-[#4B5563] text-lg leading-snug">
                  {t(b.textKey)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-6 max-w-xl">
             <p className="text-[#4B5563] text-lg leading-relaxed">
               {t("experience.wheelchair1")}
             </p>
             <p className="text-[#4B5563] text-lg leading-relaxed">
               {t("experience.wheelchair2")}
             </p>
             
             <div>
               <h4 className="text-[#001C34] font-bold text-lg mb-1">
                 {t("experience.wheelchairTitle")}
               </h4>
               <p className="text-[#4B5563] text-lg leading-relaxed">
                 {t("experience.wheelchair3")}
               </p>
             </div>
          </div>

          <div className="mt-10">
            <Link 
              to="/services/AccessibleServices#wheelchair-assistance"
              className="bg-[#001C34] text-white px-8 py-3.5 rounded-full inline-flex items-center gap-3 font-medium hover:bg-[#002C44] transition-colors group"
            >
              <span className="text-sm">{t("experience.airlineBtn")}</span>
              <svg 
                viewBox="0 0 24 24" 
                width="18" 
                height="18" 
                stroke="currentColor" 
                strokeWidth="2.5" 
                fill="none" 
                strokeLinecap="round" 
                strokeLinejoin="round"
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                <line x1="7" y1="17" x2="17" y2="7"></line>
                <polyline points="7 7 17 7 17 17"></polyline>
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
