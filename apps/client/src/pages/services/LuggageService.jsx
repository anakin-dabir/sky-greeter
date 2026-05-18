import { useTranslation } from "react-i18next";
import PageMeta from "../../components/PageMeta";
import Hero2 from "../../components/Hero2";
import InfoSection from "../../components/InfoSection";
import Steps from "../../components/Steps";
import Testimonials from "../../components/Testimonials";
import { links } from "../../links";

// assets
import LuggageServiceHero from "../../assets/LuggageService/LuggageHero.webp";
import LuggageService1 from "../../assets/LuggageService/Luggage1.webp";
import LuggageService2 from "../../assets/LuggageService/Luggage2.webp";

// icons
import { LuTicketsPlane } from "react-icons/lu";
import { SlLocationPin } from "react-icons/sl";
import { LiaLuggageCartSolid } from "react-icons/lia";
import { FiBriefcase } from "react-icons/fi";
import { GiAirplaneDeparture } from "react-icons/gi";

export default function LuggageService() {
  const { t } = useTranslation();
  const baseKey = "LuggageService";

  const stepsData = [
    { 
      id: "01", 
      icon: <GiAirplaneDeparture size={36} />, 
      title: t(`${baseKey}.steps.step1.title`), 
      description: t(`${baseKey}.steps.step1.description`) 
    },
    { 
      id: "02", 
      icon: <FiBriefcase size={36}/>, 
      title: t(`${baseKey}.steps.step2.title`), 
      description: t(`${baseKey}.steps.step2.description`) 
    },
    { 
      id: "03", 
      icon: <LiaLuggageCartSolid size={36} />, 
      title: t(`${baseKey}.steps.step3.title`), 
      description: t(`${baseKey}.steps.step3.description`) 
    },
  ];

  const points = [
    { icon: LuTicketsPlane, textKey: `${baseKey}.Info.point1` },
    { icon: SlLocationPin, textKey: `${baseKey}.Info.point2` },
    { icon: LiaLuggageCartSolid, textKey: `${baseKey}.Info.point3` },
  ];

  return (
    <>
      <PageMeta title="Luggage Service" description="Welcome to Worldwide Greeter" />
      <main>
        <Hero2 
          titleKey={`${baseKey}.hero.title`} 
          bgImage={LuggageServiceHero} 
        />
        <InfoSection
          titleKey={`${baseKey}.Info.title`}
          subtitleKey={`${baseKey}.Info.subtitle`}
          descriptionKey={`${baseKey}.Info.description`}
          bgColor="white"
          imageMain={LuggageService1}
          imageSmall={LuggageService2}
          points={points}
          buttonKey={`${baseKey}.Info.button`}
          buttonLink={links.booking}
        />
        <Steps steps={stepsData} bgColor="white" />
        {/* <Testimonials/> */}
      </main>
    </>
  );
}
