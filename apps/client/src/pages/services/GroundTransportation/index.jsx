import { useTranslation } from "react-i18next";
import PageMeta from "@/components/PageMeta";
import Hero2 from "@/components/Hero2";
import PartnerCards from "./components/PartnerCards";
import InfoSection from "@/components/InfoSection";
import Steps from "@/components/Steps";
import FAQ from "@/components/FAQ";
import Testimonials from "@/components/Testimonials";
import { links } from "@/links";

// assets
import GroundTransportationHero from "@/assets/GroundTransportation/GroundTransportationHero.webp";
import info11 from "@/assets/GroundTransportation/info11.webp";
import info12 from "@/assets/GroundTransportation/info12.webp";
import info21 from "@/assets/GroundTransportation/info21.webp";
import info22 from "@/assets/GroundTransportation/info22.webp";
import info31 from "@/assets/GroundTransportation/info31.webp";
import info32 from "@/assets/GroundTransportation/info32.webp";
import info41 from "@/assets/GroundTransportation/info41.webp";
import info42 from "@/assets/GroundTransportation/info42.webp";
import info51 from "@/assets/GroundTransportation/info51.webp";
import info52 from "@/assets/GroundTransportation/info52.webp";
import info61 from "@/assets/GroundTransportation/info61.webp";
import info62 from "@/assets/GroundTransportation/info62.webp";
import info71 from "@/assets/GroundTransportation/info71.webp";
import info72 from "@/assets/GroundTransportation/info72.webp";
import info81 from "@/assets/GroundTransportation/info81.webp";
import info82 from "@/assets/GroundTransportation/info82.webp";


// icons
import planeglobe from "@/assets/planeglobe.svg";
import planeglobePrimary from "@/assets/planeglobe-Primary.svg";
import { LuCarFront } from "react-icons/lu";
import { RiVipCrown2Line } from "react-icons/ri";
import { SlPlane } from "react-icons/sl";
import { PiPhoneCallLight } from "react-icons/pi";
import { LuPlaneLanding } from "react-icons/lu";
import { PiPhoneCall } from "react-icons/pi";
import { LuBusFront } from "react-icons/lu";
import { CheckCircle } from "lucide-react";
import { asArray } from "@/utils/asArray";

export default function GroundTransportation() {
  const { t } = useTranslation();
  const baseKey = "GroundTransportation";
  const faqItems = asArray(t(`${baseKey}.faqs.faqs`, { returnObjects: true }));
  const journeyPoints = asArray(t(`${baseKey}.journey.points`, { returnObjects: true }));

  const stepsData = [
    {
      id: "01",
      icon: <SlPlane size={36} />,
      title: t(`${baseKey}.steps.step1.title`),
      description: t(`${baseKey}.steps.step1.description`),
    },
    {
      id: "02",
      icon: <PiPhoneCallLight size={36} />,
      title: t(`${baseKey}.steps.step2.title`),
      description: t(`${baseKey}.steps.step2.description`),
    },
    {
      id: "03",
      icon: <LuCarFront size={36} />,
      title: t(`${baseKey}.steps.step3.title`),
      description: t(`${baseKey}.steps.step3.description`),
    },
    {
      id: "04",
      icon: <img src={planeglobe} alt="Plane Globe" className="w-10 h-10" />,
      title: t(`${baseKey}.steps.step4.title`),
      description: t(`${baseKey}.steps.step4.description`),
    },
  ];

  const PlaneGlobePrimaryIcon = () => <img src={planeglobePrimary} alt="Plane Globe" className="w-6 h-6" />;

  return (
    <>
      <PageMeta title="Ground Transportation" description="Welcome to Worldwide Greeter" />
      <main>
        <Hero2 titleKey={`${baseKey}.hero.title`} bgImage={GroundTransportationHero} />
        <InfoSection
          titleKey={`${baseKey}.Info.title`}
          subtitleKey={`${baseKey}.Info.subtitle`}
          descriptionKey={`${baseKey}.Info.description`}
          bgColor="white"
          imageMain={info11}
          imageSmall={info12}
          buttonKey={`${baseKey}.Info.button`}
          buttonLink={"/services/GroundTransportation/our-partners"}
          buttonIcon={RiVipCrown2Line}
          secondButtonKey={`${baseKey}.Info.button2`}
          secondButtonLink="/CarServicePartner"
          secondButtonIcon={LuCarFront}
        />
        <PartnerCards />
        <InfoSection
          titleKey={`${baseKey}.Info2.title`}
          subtitleKey={`${baseKey}.Info2.subtitle`}
          descriptionKey={`${baseKey}.Info2.description`}
          bgColor="bg-primary-light"
          imageMain={info21}
          imageSmall={info22}
          buttonKey={`${baseKey}.Info2.button`}
          buttonLink={links.booking}
          reverse={true}
        />
        <InfoSection
          titleKey={`${baseKey}.Info3.title`}
          descriptionKey={`${baseKey}.Info3.description`}
          bgColor="white"
          imageMain={info31}
          imageSmall={info32}
          pointsInsertAfter={2}
          points={[
            { icon: PlaneGlobePrimaryIcon, textKey: `${baseKey}.Info3.point1` },
            { icon: LuPlaneLanding, textKey: `${baseKey}.Info3.point2` },
            { icon: PiPhoneCall, textKey: `${baseKey}.Info3.point3` },
            { icon: LuBusFront, textKey: `${baseKey}.Info3.point4` },
          ]}
        />
        <Steps steps={stepsData} bgColor="white" />

        <InfoSection
          titleKey={`${baseKey}.Info4.title`}
          descriptionKey={`${baseKey}.Info4.description`}
          bgColor="bg-primary-light"
          imageMain={info41}
          imageSmall={info42}
          pointsInsertAfter={2}
          reverse={true}
          points={[
            { icon: PlaneGlobePrimaryIcon, textKey: `${baseKey}.Info4.point1` },
            { icon: LuPlaneLanding, textKey: `${baseKey}.Info4.point2` },
            { icon: PiPhoneCall, textKey: `${baseKey}.Info4.point3` },
            { icon: LuBusFront, textKey: `${baseKey}.Info4.point4` },
          ]}
          buttonKey={`${baseKey}.Info4.button`}
          buttonLink={links.booking}
        />

        <InfoSection
          titleKey={`${baseKey}.Info5.title`}
          descriptionKey={`${baseKey}.Info5.description`}
          bgColor="bg-white"
          imageMain={info51}
          imageSmall={info52}
          pointsInsertAfter={2}
          points={[
            { icon: PlaneGlobePrimaryIcon, textKey: `${baseKey}.Info5.point1` },
            { icon: LuPlaneLanding, textKey: `${baseKey}.Info5.point2` },
            { icon: PiPhoneCall, textKey: `${baseKey}.Info5.point3` },
          ]}
        />

        <InfoSection
          titleKey={`${baseKey}.Info6.title`}
          descriptionKey={`${baseKey}.Info6.description`}
          bgColor="bg-primary-light"
          imageMain={info61}
          imageSmall={info62}
          pointsInsertAfter={2}
          reverse={true}
          points={[
            { icon: PlaneGlobePrimaryIcon, textKey: `${baseKey}.Info6.point1` },
            { icon: LuPlaneLanding, textKey: `${baseKey}.Info6.point2` },
            { icon: PiPhoneCall, textKey: `${baseKey}.Info6.point3` },
            { icon: LuBusFront, textKey: `${baseKey}.Info6.point4` },
          ]}
        />

        <InfoSection
          titleKey={`${baseKey}.Info7.title`}
          descriptionKey={`${baseKey}.Info7.description`}
          bgColor="bg-white"
          imageMain={info31}
          imageSmall={info32}
          pointsInsertAfter={2}
          points={[
            { icon: PlaneGlobePrimaryIcon, textKey: `${baseKey}.Info7.point1` },
            { icon: LuPlaneLanding, textKey: `${baseKey}.Info7.point2` },
            { icon: PiPhoneCall, textKey: `${baseKey}.Info7.point3` },
          ]}
        />

        <InfoSection
          titleKey={`${baseKey}.Info8.title`}
          descriptionKey={`${baseKey}.Info8.description`}
          bgColor="bg-primary-light"
          imageMain={info71}
          imageSmall={info72}
          pointsInsertAfter={2}
          reverse={true}
          points={[
            { icon: PlaneGlobePrimaryIcon, textKey: `${baseKey}.Info8.point1` },
            { icon: LuPlaneLanding, textKey: `${baseKey}.Info8.point2` },
            { icon: PiPhoneCall, textKey: `${baseKey}.Info8.point3` },
          ]}
        />

        <FAQ translated faqs={faqItems} titleKey={`${baseKey}.faqs.title`} subtitleKey={`${baseKey}.faqs.subtitle`} />

        <InfoSection
          titleKey={`${baseKey}.Info9.title`}
          descriptionKey={`${baseKey}.Info9.description`}
          bgColor="bg-primary-light"
          imageMain={info81}
          imageSmall={info82}
          reverse={true}
          buttonKey={`${baseKey}.Info9.button`}
          buttonLink={links.booking}
        />

        <Testimonials />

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
      </main>
    </>
  );
}
