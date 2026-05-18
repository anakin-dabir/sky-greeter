"use client";

import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.2,
      duration: 0.6,
      ease: "easeOut",
    },
  }),
};

export default function Features({ features }) {
  const { t } = useTranslation();

  return (
    <section className="container max-w-7xl p-12 mx-auto">
      {/* Center the grid */}
      <div className="mx-auto grid max-w-6xl 2xl:max-w-7xl gap-6 md:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, i) => (
          <motion.div
            key={feature.id}
            className={`bg-white rounded-2xl shadow-xl px-8 py-4 text-center flex flex-col items-center justify-start w-full
                ${i === 2 ? "md:col-span-2 md:justify-center lg:col-span-1" : ""}`}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={cardVariants}
            custom={i}
          >
            {/* Icon */}
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary-light">
              {feature.icon}
            </div>

            {/* Title */}
            <h3 className="text-lg font-bold text-black-main mb-2">
              {t(feature.titleKey)}
            </h3>

            {/* Description */}
            <p className="text-[13px] black-body-text leading-relaxed font-">
              {t(feature.descKey)}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
