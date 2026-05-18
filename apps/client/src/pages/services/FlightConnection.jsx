import PageMeta from "../../components/PageMeta";
import Hero2 from "../../components/Hero2";
import InfoSection from "../../components/InfoSection";
import Testimonials from "../../components/Testimonials";
import { links } from "../../links";

// assets
import FlightConnectionHero from "../../assets/FlightConnection/FlightConnectionHero.webp";
import FlightConnection1 from "../../assets/FlightConnection/FlightConnection1.webp";
import FlightConnection2 from "../../assets/FlightConnection/FlightConnection2.webp";

// icons
import { LuPlaneLanding, LuPlaneTakeoff } from "react-icons/lu";
import { MdOutlineSecurity } from "react-icons/md";


export default function FlightConnection() {
  const baseKey = "FlightConnection";

  const points = [
    { icon: LuPlaneLanding, textKey: `${baseKey}.Info.point1` },
    { icon: MdOutlineSecurity, textKey: `${baseKey}.Info.point2` },
    { icon: LuPlaneTakeoff, textKey: `${baseKey}.Info.point3` },
  ];

  return (
    <>
      <PageMeta title="Flight Connection" description="Welcome to Worldwide Greeter" />
      <main>
        <Hero2 
          titleKey={`${baseKey}.hero.title`} 
          bgImage={FlightConnectionHero} 
        />
        <InfoSection
          titleKey={`${baseKey}.Info.title`}
          subtitleKey={`${baseKey}.Info.subtitle`}
          descriptionKey={`${baseKey}.Info.description`}
          bgColor="white"
          imageMain={FlightConnection1}
          imageSmall={FlightConnection2}
          points={points}
          buttonKey={`${baseKey}.Info.button`}
          buttonLink={links.booking}
        />
        {/* <Testimonials/> */}
      </main>
    </>
  );
}
