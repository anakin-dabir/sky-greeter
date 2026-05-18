import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import SubHeading from "./SubHeading";

// assets
import governance1 from "../assets/gov1.png";
import governance2 from "../assets/gov2.png";

export default function GovernanceAlignment() {
  const { t } = useTranslation();

  return (
    <section className="bg-white py-12 px-6 md:px-12 lg:px-20">
      <div className="max-w-7xl mx-auto flex flex-col-reverse md:flex-row items-center gap-14 lg:gap-20">
        {/* Left: Text */}
        <div className="flex-1 text-left">
          {/* small blue dash */}
          <div className="mb-4">
            <span
              className="inline-block rounded-full"
              style={{
                width: 44,
                height: 4,
                background: "var(--color-primary)",
              }}
            />
          </div>

          <SubHeading className="text-2xl lg:text-4xl font-bold text-black-main mb-4">
            {t("governance.title")}
          </SubHeading>

          <p className="text-black-body leading-snug text-lg mb-4 max-w-lg mt-4">
            {t("governance.p1")}
          </p>

          <p className="text-black-body leading-snug text-lg mb-4 max-w-lg mt-4">
            {t("governance.p2")}
          </p>

          <p className="text-black-body leading-snug text-lg mb-4 max-w-lg mt-4">
            {t("governance.p3")}
          </p>
        </div>

        {/* Right: Images */}
        <div className="flex-1 relative flex justify-center md:justify-end items-start pb-12 md:pb-0">
          {/* Main image */}
          <motion.div
            className="relative w-80 md:w-96 lg:w-md h-72 lg:h-80"
            initial={{ opacity: 0, y: 60, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            viewport={{ once: true, amount: 0.5 }}
          >
            <img
              src={governance2}
              alt="Governance and alignment"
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
                src={governance1}
                alt="Operational alignment"
                className="w-full object-cover rounded-xl h-40 md:h-44 lg:h-56 relative z-10"
              />

              {/* Borders */}
              <div className="absolute -top-2 -left-2 w-[98%] h-[18px] bg-secondary rounded-tr-2xl rounded-tl-2xl z-0"></div>
              <div className="absolute -top-2 -left-2 h-[98%] w-[18px] bg-secondary rounded-bl-2xl rounded-tl-2xl z-0"></div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
