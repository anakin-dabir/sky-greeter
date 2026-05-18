import { useTranslation } from "react-i18next";
import PageMeta from "../components/PageMeta";
import Hero2 from "../components/Hero2";
import InfoSection from "../components/InfoSection";
import Steps from "../components/Steps";
import Testimonials from "../components/Testimonials";
import { links } from "../links";

//images
import aboutHero from "../assets/CurbsideCoordination/hero.webp";
import info11 from "@/assets/CurbsideCoordination/info11.webp";
import info12 from "@/assets/CurbsideCoordination/info12.webp";
import info21 from "@/assets/CurbsideCoordination/info21.webp";
import info22 from "@/assets/CurbsideCoordination/info22.webp";
import info31 from "@/assets/CurbsideCoordination/info31.webp";
import info32 from "@/assets/CurbsideCoordination/info32.webp";
import info41 from "@/assets/CurbsideCoordination/info41.webp";
import info42 from "@/assets/CurbsideCoordination/info42.webp";
import info51 from "@/assets/CurbsideCoordination/info51.webp";
import info52 from "@/assets/CurbsideCoordination/info52.webp";
import info61 from "@/assets/CurbsideCoordination/info61.webp";
import info62 from "@/assets/CurbsideCoordination/info62.webp";
import info71 from "@/assets/CurbsideCoordination/info71.webp";
import info72 from "@/assets/CurbsideCoordination/info72.webp";


//icons
import { PiCar } from "react-icons/pi";
import { GiAirplaneDeparture } from "react-icons/gi";
import { SlCalender } from "react-icons/sl";
import { SiTicktick } from "react-icons/si";
import { CheckCircle, XCircle } from "lucide-react";
import { asArray } from "@/utils/asArray";

export default function CurbsideCoordination() {
  const { t } = useTranslation();
  const baseKey = "CurbsideCoordination";
  const journeyPoints = asArray(t(`${baseKey}.journey.points`, { returnObjects: true }));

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

  return (
    <>
      <PageMeta title="Curbside Coordiantion" description="Welcome to Worldwide Greeter" />
      <main>
        <Hero2 titleKey={`${baseKey}.hero.title`} bgImage={aboutHero} />

        <InfoSection
          titleKey={`${baseKey}.info1.title`}
          descriptionKey={`${baseKey}.info1.description`}
          bgColor="white"
          imageMain={info11}
          imageSmall={info12}
          buttonKey={`${baseKey}.info1.button`}
          buttonLink={links.booking}
        />

        <InfoSection
          titleKey={`${baseKey}.info2.title`}
          descriptionKey={`${baseKey}.info2.description`}
          bgColor="bg-primary-light"
          imageMain={info21}
          imageSmall={info22}
          reverse={true}
          pointsInsertAfter={2}
          points={[
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.info2.point1` },
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.info2.point2` },
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.info2.point3` },
          ]}
        />

        <InfoSection
          titleKey={`${baseKey}.info3.title`}
          descriptionKey={`${baseKey}.info3.description`}
          bgColor="white"
          imageMain={info31}
          imageSmall={info32}
          buttonKey={`${baseKey}.info3.button`}
          buttonLink={links.booking}
        />

        <InfoSection
          titleKey={`${baseKey}.info4.title`}
          descriptionKey={`${baseKey}.info4.description`}
          bgColor="bg-primary-light"
          imageMain={info41}
          imageSmall={info42}
          reverse={true}
        />

        <InfoSection
          titleKey={`${baseKey}.info5.title`}
          descriptionKey={`${baseKey}.info5.description`}
          bgColor="bg-white"
          imageMain={info51}
          imageSmall={info52}
          pointsInsertAfter={2}
          points={[
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.info5.point1` },
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.info5.point2` },
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.info5.point3` },
          ]}
        />

        <InfoSection
          titleKey={`${baseKey}.info6.title`}
          descriptionKey={`${baseKey}.info6.description`}
          bgColor="bg-primary-light"
          imageMain={info61}
          imageSmall={info62}
          reverse={true}
        />

        <InfoSection
          titleKey={`${baseKey}.info7.title`}
          descriptionKey={`${baseKey}.info7.description`}
          bgColor="bg-white"
          imageMain={info71}
          imageSmall={info72}
          pointsInsertAfter={2}
          points={[
            { size: 20, icon: XCircle, textKey: `${baseKey}.info7.point1` },
            { size: 20, icon: XCircle, textKey: `${baseKey}.info7.point2` },
            { size: 20, icon: XCircle, textKey: `${baseKey}.info7.point3` },
            { size: 20, icon: XCircle, textKey: `${baseKey}.info7.point4` },
            { size: 20, icon: XCircle, textKey: `${baseKey}.info7.point5` },
            { size: 20, icon: XCircle, textKey: `${baseKey}.info7.point6` },
          ]}
        />

        <div className="bg-[#00090D] py-12 px-6 md:px-12 lg:px-20 w-full">
          <div className="max-w-4xl mx-auto flex flex-col gap-10 text-gray-300 text-center text-xl">
            <div className="text-2xl font-semibold text-white">{t(`${baseKey}.journey.title`)}</div>
            <div>{t(`${baseKey}.journey.description1`)}</div>
            <div className="flex max-sm:flex-col sm:flex-row items-center justify-center gap-4">
              {journeyPoints.map((point, idx) => {
                return (
                  <div key={idx} className="flex items-center gap-2">
                    <CheckCircle className="text-primary" />
                    <div>{point}</div>
                  </div>
                );
              })}
            </div>
            <div>{t(`${baseKey}.journey.description2`)}</div>
          </div>
        </div>

        {/* <Steps steps={stepsData} bgColor="white" />

        <Testimonials /> */}
      </main>
    </>
  );
}
