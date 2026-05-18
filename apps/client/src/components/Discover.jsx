import { useRef, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, useAnimation, useInView } from "framer-motion";

// assets
import united from "../assets/Discover/UnitedAirlines.svg";
import globalBlue from "../assets/Discover/GlobalBlue.svg";
import diners from "../assets/Discover/DinersClub.svg";
import travelzen from "../assets/Discover/Travelzen.svg";
import visa from "../assets/Discover/Visa.svg";
import DiscoverBg from "../assets/Discover/DiscoverHero.webp";
import DiscoverPlane from "../assets/Discover/DiscoverPlane.webp";
import DiscoverPlaneIcon from "../assets/Discover/DiscoverPlaneIcon.svg";
import { links } from "../links";

// Reusable componentss
import BookButton from "./BookButton";
import SubHeading from "./SubHeading";

export default function Discover() {
  const { t } = useTranslation();
  const controls = useAnimation();
  const planeRef = useRef(null);
  const inView = useInView(planeRef, { once: true, margin: "-100px" });

  const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth < 640);

  // Update screen size on resize
  useEffect(() => {
    const handleResize = () => setIsSmallScreen(window.innerWidth < 640);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (inView) {
      controls.start(async () => {
        // Fly-in animation
        await controls.start({
          x: isSmallScreen ? 20 : -80,
          y: isSmallScreen ? 20 : -25,
          opacity: 1,
          transition: { duration: 5, ease: "easeInOut" },
        });

        // Hovering animation
        controls.start({
          y: isSmallScreen ? [20, 25, 20] : [-25, -30, -25],
          transition: {
            y: {
              repeat: Infinity,
              repeatType: "mirror",
              duration: 3,
              ease: "easeInOut",
            },
          },
        });
      });
    }
  }, [controls, inView, isSmallScreen]);

  const partners = [
    { src: united, alt: "United Airlines", link: "#" },
    { src: globalBlue, alt: "Global Blue", link: "#" },
    { src: diners, alt: "Diners Club", link: "#" },
    { src: travelzen, alt: "Travelzen", link: "#" },
    { src: visa, alt: "Visa", link: "#" },
  ];

  const planeInitialX = 100;
  const planeInitialY =  50;

  return (
    <section className="w-full px-4 md:px-8 lg:px-12 -top-px pb-12">
      <div
        className="relative w-full max-w-6xl mx-auto rounded-2xl overflow-hidden bg-cover bg-center min-h-[700px] md:min-h-[500px]"
        style={{
          backgroundImage: `linear-gradient(
            360deg,
            rgba(0, 0, 0, 0.55) 61.59%, 
            rgba(100, 116, 139, 0.95) 150.92%
          ), url(${DiscoverBg})`,
          backgroundPosition: "50% 1%",
          backgroundSize: "cover",
        }}
      >
        {/* Content */}
        <div className="relative flex flex-col items-center justify-center text-center py-16 px-6 md:px-12 text-white">
          <p className="md:text-lg text-2xl uppercase font-bold tracking-wide mb-3 -mt-10 md:mt-0">
            {t("discover.tagline")}
          </p>

          <SubHeading className="text-5xl font-bold max-w-5xl"> 
            {t("discover.title")}
          </SubHeading>

          {/* dash and plane stuff*/}
          <div className="custom-dash mt-16 mb-6 flex items-center justify-center">
            {[...Array(12)].map((_, i) => (
              <span
                key={`left-${i}`}
                className={i === 0 ? "small bg-primary-light" : "middle bg-primary-light"}
              ></span>
            ))}

            <img
              src={DiscoverPlaneIcon}
              alt="Plane Icon"
              className="w-6 h-6 mx-2 inline-block"
            />

            {[...Array(12)].map((_, i) => (
              <span
                key={`right-${i}`}
                className={i === 9 ? "small bg-primary-light" : "middle bg-primary-light"}
              ></span>
            ))}
          </div>

          {/* CTA Button */}
          <BookButton
            text={t("discover.button")}
            to={links.booking}
            width="px-8"
            height="py-3"
            className="btn-primary rounded-full font-semibold flex items-center gap-2  "
          />

          {/* Plane image flying n hovering */}
          <motion.img
            ref={planeRef}
            src={DiscoverPlane}
            alt="Plane"
            className={`absolute w-40  md:w-56 lg:w-72 max-w-full ${isSmallScreen ? '-bottom-6  right-15' : 'bottom-6  right-0'}`}
            initial={{ x: planeInitialX, y: planeInitialY, opacity: 0 }}
            animate={controls}
          />
        </div>
      </div>

      {/* Partners */}
      <div className="w-full flex flex-wrap justify-center items-center gap-4 md:gap-6 -mt-[130px] md:-mt-[70px] relative z-20">
        {partners.map((partner, index) => (
          <motion.a
            key={index}
            href={partner.link}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white rounded-xl flex items-center justify-center px-4 py-3 md:w-[180px] md:h-[100px] w-[170px] h-[80px]"
            style={{ boxShadow: "0 6px 12px 0 #47B0F326", border: "1px solid #47B0F326" }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease: "easeOut", delay: index * 0.1 }}
            whileHover={{
              scale: 1.05,
              boxShadow: `0 0 10px var(--color-primary), 0 0 10px var(--color-primary)`,
              transition: { duration: 0.3, ease: "easeOut" },
            }}
          >
            <img
              src={partner.src}
              alt={partner.alt}
              className="max-h-10 object-contain"
            />
          </motion.a>
        ))}
      </div>
    </section>
  );
}
