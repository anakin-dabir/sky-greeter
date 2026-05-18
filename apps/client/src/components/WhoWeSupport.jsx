import { useTranslation } from "react-i18next";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import SubHeading from "./SubHeading";
import PlaneDash from "./PlaneDash";

// assets
import support1 from "../assets/support1.png";
import support2 from "../assets/support2.png";

export default function WhoWeSupport() {
    const { t } = useTranslation();

    const dashRef = useRef(null);
    const isInView = useInView(dashRef, { once: false, margin: "-50px" });

    return (
        <section className="bg-primary-light py-12 px-6 md:px-12 lg:px-20">
            <div className="max-w-7xl mx-auto flex flex-col-reverse md:flex-row items-center gap-14 lg:gap-20">
                {/* Left: Images */}
                <div className="flex-1 relative flex justify-center md:justify-start items-start">
                    {/* Main (big) image */}
                    <motion.div
                        className="relative w-80 md:w-96 lg:w-md h-72 lg:h-80"
                        initial={{ opacity: 0, y: 60, scale: 0.98 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        viewport={{ once: true, amount: 0.5 }}
                    >
                        <img
                            src={support1}
                            alt="Who we support"
                            className="w-full h-full object-cover rounded-xl relative z-10"
                        />

                        {/* Borders (same look as InfoSection) */}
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
                                src={support2}
                                alt="Support audience"
                                className="w-full object-cover rounded-xl h-40 md:h-44 lg:h-56 relative z-10"
                            />

                            {/* Borders */}
                            <div className="absolute -top-2 -left-2 w-[98%] h-[18px] bg-secondary rounded-tr-2xl rounded-tl-2xl z-0"></div>
                            <div className="absolute -top-2 -left-2 h-[98%] w-[18px] bg-secondary rounded-bl-2xl rounded-tl-2xl z-0"></div>
                        </div>
                    </motion.div>
                </div>

                {/* Right: Text */}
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
                        {t("whoWeSupport.title")}
                    </SubHeading>

                    <p className="text-black-body leading-snug text-lg mb-4 max-w-lg mt-4">
                        {t("whoWeSupport.p1")}
                    </p>

                    <p className="text-black-body leading-snug text-lg mb-4 max-w-lg mt-4">
                        {t("whoWeSupport.p2")}
                    </p>
                </div>
            </div>
        </section>
    );
}
