// componnets
import { useTranslation } from "react-i18next";
import PageMeta from "../components/PageMeta";
import Hero1 from "../components/Hero1";
import WhyChooseUs from "../components/WhyChooseUs";
import InfoSection from "../components/InfoSection";
import AirportServices from "../components/AirportServices";
import Discover from "../components/Discover";
import Steps from "../components/Steps"
import PlaneDash from "../components/PlaneDash";
import TechnologyOversight from "../components/TechnologyOversight";
import WhoWeSupport from "../components/WhoWeSupport";
import GovernanceAlignment from "../components/GovernanceAlignment";
import ComposedExperience from "../components/ComposedExperience";
import Testimonials from "../components/Testimonials";
import { links } from "../links";

// assets
import airport_concierge1 from "../assets/defined1.png";
import airport_concierge2 from "../assets/defined2.png";
import HowWorksPlane from "../assets/HowWorks/HowWorksRoute.svg";
import HowWorksDate from "../assets/HowWorks/HowWorksDate.svg";
import { FaCheckSquare } from "react-icons/fa";
import { BsPersonFill } from "react-icons/bs";
import techVideo from "../assets/tech.mp4"
import { VscWorkspaceTrusted } from "react-icons/vsc";
import { FaClock, FaStar } from "react-icons/fa6";
import { IoPeople } from "react-icons/io5";




export default function Home() {
  const { t } = useTranslation();
  const stepsData = [
    {
      id: "01",
      icon: <img src={HowWorksPlane} alt="plane" />,
      title: t("howWorks.step1.title"),
      description: t("howWorks.step1.description")
    },
    {
      id: "02",
      icon: <img src={HowWorksDate} alt="calendar" />,
      title: t("howWorks.step2.title"),
      description: t("howWorks.step2.description")
    },
    {
      id: "03",
      icon: <BsPersonFill size={36} />,
      title: t("howWorks.step3.title"),
      description: t("howWorks.step3.description")
    },
    {
      id: "04",
      icon: <FaCheckSquare size={32} />,
      title: t("howWorks.step4.title"),
      description: t("howWorks.step4.description")
    },
  ];

  return (
    <>
      <PageMeta title="Home" description="Welcome to Worldwide Greeter" />
      <main>
        <Hero1 />
        <WhyChooseUs />
        <InfoSection
          titleKey="airport_concierge.title"
          subtitleKey="airport_concierge.subtitle"
          descriptionKey="airport_concierge.description"
          buttonKey="airport_concierge.button"
          buttonLink={links.services}
          imageMain={airport_concierge1}
          imageSmall={airport_concierge2}
          stats={[
            { icon: <VscWorkspaceTrusted />, value: "500+", labelKey: "airport_concierge.stats.airports" },
            { icon: <FaClock />, value: "24/7", labelKey: "airport_concierge.stats.available" },
            { icon: <IoPeople />, value: "50K+", labelKey: "airport_concierge.stats.clients" },
            { icon: <FaStar />, value: "4.9/5", labelKey: "airport_concierge.stats.rating" },
          ]}
        />
        <AirportServices />
        <Discover />
        <Steps
          steps={stepsData}
          heading={t("howWorks.title")}
          subtitle={t("howWorks.subtitle")}
          showDash={true}
          DashComponent={PlaneDash}
        />
        <TechnologyOversight
          videoSrc={techVideo}
          ctaHref={links.booking}
        />
        <WhoWeSupport />
        <GovernanceAlignment />
        <ComposedExperience />

        <Testimonials />
      </main>
    </>
  );
}
