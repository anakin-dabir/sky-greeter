import { useTranslation } from "react-i18next";
import PageMeta from "@/components/PageMeta";
import Hero2 from "@/components/Hero2";
import InfoSection from "@/components/InfoSection";
import Steps from "@/components/Steps";
import Testimonials from "@/components/Testimonials";
import { motion } from "framer-motion";

//images
import aboutHero from "@/assets/about/aboutHero.webp";
import info11 from "@/assets/about/info11.webp";
import info12 from "@/assets/about/info12.webp";
import info21 from "@/assets/about/info21.webp";
import info22 from "@/assets/about/info22.webp";
import info31 from "@/assets/about/info31.jpeg";
import info32 from "@/assets/about/info32.webp";
import info41 from "@/assets/about/info41.webp";
import info42 from "@/assets/about/info42.webp";

//icons
import { PiCar } from "react-icons/pi";
import { GiAirplaneDeparture } from "react-icons/gi";
import { SlCalender } from "react-icons/sl";
import { SiTicktick } from "react-icons/si";
import planeglobePrimary from "@/assets/planeglobe-Primary.svg";
import planeIcon from "@/assets/plane.svg";
import { LuPlaneLanding } from "react-icons/lu";
import { PiPhoneCall } from "react-icons/pi";
import { LuBusFront } from "react-icons/lu";
import { CheckCircle } from "lucide-react";
import { BsPersonHeart } from "react-icons/bs";
import { FaClock, FaTruckPlane, FaUserShield } from "react-icons/fa6";
import { MdOutlineSecurity } from "react-icons/md";
import { BiSolidBadgeCheck } from "react-icons/bi";
import { asArray } from "@/utils/asArray";

export default function About() {
  const { t } = useTranslation();
  const baseKey = "about";

  const stepsData = [
    {
      id: "01",
      icon: <SlCalender size={32} />,
      title: t(`${baseKey}.steps.step1.title`),
      description: t(`${baseKey}.steps.step1.description`),
    },
    {
      id: "02",
      icon: <SiTicktick size={30} />,
      title: t(`${baseKey}.steps.step2.title`),
      description: t(`${baseKey}.steps.step2.description`),
    },
    {
      id: "03",
      icon: <PiCar size={36} />,
      title: t(`${baseKey}.steps.step3.title`),
      description: t(`${baseKey}.steps.step3.description`),
    },
    {
      id: "04",
      icon: <GiAirplaneDeparture size={32} />,
      title: t(`${baseKey}.steps.step4.title`),
      description: t(`${baseKey}.steps.step4.description`),
    },
  ];

  const cards = [
    {
      title: t(`${baseKey}.ourCulture.points.0.title`),
      desc: t(`${baseKey}.ourCulture.points.0.description`),
      icon: <MdOutlineSecurity size={24} className="text-black-main" />,
    },
    {
      title: t(`${baseKey}.ourCulture.points.1.title`),
      desc: t(`${baseKey}.ourCulture.points.1.description`),
      icon: <BsPersonHeart size={24} className="text-black-main" />,
    },
    {
      title: t(`${baseKey}.ourCulture.points.2.title`),
      desc: t(`${baseKey}.ourCulture.points.2.description`),
      icon: <FaClock size={24} className="text-black-main" />
    },
    {
      title: t(`${baseKey}.ourCulture.points.3.title`),
      desc: t(`${baseKey}.ourCulture.points.3.description`),
      icon: <img src={planeIcon} alt="Plane" className="w-6 h-6" />,
    },
    {
      title: t(`${baseKey}.ourCulture.points.4.title`),
      desc: t(`${baseKey}.ourCulture.points.4.description`),
      icon: <FaUserShield size={24} className="text-black-main" />,
    },
    {
      title: t(`${baseKey}.ourCulture.points.5.title`),
      desc: t(`${baseKey}.ourCulture.points.5.description`),
      icon: <BiSolidBadgeCheck size={24} className="text-black-main" />,
    },
    {
      title: t(`${baseKey}.ourCulture.points.6.title`),
      desc: t(`${baseKey}.ourCulture.points.6.description`),
      icon: <FaTruckPlane size={24} className="text-black-main" />,
    },
  ];
  const philosophyPoints = asArray(t(`${baseKey}.philosophy.points`, { returnObjects: true }));

  const PlaneGlobePrimaryIcon = () => <img src={planeglobePrimary} alt="Plane Globe" className="w-6 h-6" />;
  return (
    <>
      <PageMeta title="About" description="Welcome to Worldwide Greeter" />
      <main>
        <Hero2 titleKey={`${baseKey}.hero.title`} subHeadingKey={`${baseKey}.hero.subtitle`} bgImage={aboutHero} />

        {/* Worldwide Section */}
        <InfoSection
          titleKey={`${baseKey}.info1.title`}
          subtitleKey={`${baseKey}.info1.subtitle`}
          descriptionKey={`${baseKey}.info1.description`}
          bgColor="white"
          imageMain={info11}
          imageSmall={info12}
        />

        <InfoSection
          titleKey={`${baseKey}.info2.title`}
          descriptionKey={`${baseKey}.info2.description`}
          bgColor="bg-primary-light"
          reverse
          imageMain={info21}
          imageSmall={info22}
        />

        <InfoSection
          titleKey={`${baseKey}.info3.title`}
          descriptionKey={`${baseKey}.info3.description`}
          bgColor="white"
          imageMain={info31}
          imageSmall={info32}
          pointsInsertAfter={2}
          points={[
            { icon: PlaneGlobePrimaryIcon, textKey: `${baseKey}.info3.point1` },
            { icon: LuPlaneLanding, textKey: `${baseKey}.info3.point2` },
            { icon: PiPhoneCall, textKey: `${baseKey}.info3.point3` },
            { icon: LuBusFront, textKey: `${baseKey}.info3.point4` },
          ]}
        />

        <InfoSection
          titleKey={`${baseKey}.info4.title`}
          descriptionKey={`${baseKey}.info4.description`}
          bgColor="bg-primary-light"
          reverse
          imageMain={info41}
          imageSmall={info42}
        />

        <Steps steps={stepsData} bgColor="white" />

        <div className="bg-primary-light py-12 px-6 md:px-12 lg:px-20 w-full">
          <div className="max-w-7xl mx-auto flex flex-col gap-6 text-gray-600 text-center text-xl">
            <div className="text-3xl font-bold text-gray-700">{t(`${baseKey}.ourCulture.title`)}</div>
            <div>{t(`${baseKey}.ourCulture.description`)}</div>

            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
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
                  className="bg-transparent border border-gray-200 shadow-lg rounded-2xl p-4 sm:p-8 text-center cursor-default"
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                >
                  {/* Card Icon Animation */}
                  <motion.div
                    className="bg-white w-14 h-14 shadow-[0_0_20px_rgba(0,0,0,0.2)] rounded-full flex items-center justify-center mx-auto mb-4"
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
          </div>
        </div>

        <div className="bg-[#00090D] py-12 px-6 md:px-12 lg:px-20 w-full">
          <div className="max-w-4xl mx-auto flex flex-col gap-10 text-gray-300 text-center text-xl">
            <div className="text-2xl font-semibold text-white">{t(`${baseKey}.philosophy.title`)}</div>
            <div>{t(`${baseKey}.philosophy.description1`)}</div>
            <div className="flex flex-col items-center gap-4">
              {philosophyPoints.map((point, idx) => {
                return (
                  <div key={idx} className="flex flex-col sm:flex-row items-center gap-2">
                    <CheckCircle className="text-primary" />
                    <div>{point}</div>
                  </div>
                );
              })}
            </div>
            <div>{t(`${baseKey}.philosophy.description2`)}</div>
          </div>
        </div>

        <Testimonials />
      </main>
    </>
  );
}
