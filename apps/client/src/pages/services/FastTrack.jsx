import { useTranslation } from "react-i18next";
import PageMeta from "../../components/PageMeta";
import Hero2 from "../../components/Hero2";
import InfoSection from "../../components/InfoSection";
import Features from "../../components/Features";
import FAQ from "../../components/FAQ";
import Testimonials from "../../components/Testimonials";
import { links } from "../../links";

// assets
import FastTrackHero from "../../assets/FastTrack/FastTrackHero.webp";
import FastTrackTime1 from "../../assets/FastTrack/FastTrackTime1.webp";
import FastTrackTime2 from "../../assets/FastTrack/FastTrackTime2.webp";

// icons
import { TbClockCheck } from "react-icons/tb";
import { BsPersonArmsUp } from "react-icons/bs";
import { MdOutlineSecurity } from "react-icons/md";
import { User, Clock, Heart } from "lucide-react";

export default function FastTrack() {
  const { t } = useTranslation();

  // Base key for all FastTrack translations
  const baseKey = "FastTrack";

  const features = [
    { id: "personalized", icon: <User className="h-6 w-6 text-primary" /> },
    { id: "time", icon: <Clock className="h-6 w-6 text-primary" /> },
    { id: "comfort", icon: <Heart className="h-6 w-6 text-primary" /> },
  ].map((feature) => ({
    ...feature,
    titleKey: `${baseKey}.features.${feature.id}.title`,
    descKey: `${baseKey}.features.${feature.id}.description`,
  }));
  const faqs = [1, 2, 3, 4, 5].map((num) => ({
    q: `faq.q${num}`,
    a: `faq.a${num}`,
  }));

  return (
    <>
      <PageMeta title="Fast Track" description="Welcome to Worldwide Greeter" />
      <main>
        <Hero2 
          titleKey={`${baseKey}.hero.title`} 
          bgImage={FastTrackHero} 
        />

        <InfoSection
          titleKey={`${baseKey}.Time.title`}
          subtitleKey={`${baseKey}.Time.subtitle`}
          descriptionKey={`${baseKey}.Time.description`}
          bgColor="white"
          imageMain={FastTrackTime1}
          imageSmall={FastTrackTime2}
          points={[
            { icon: TbClockCheck, textKey: `${baseKey}.Time.point1` },
            { icon: BsPersonArmsUp, textKey: `${baseKey}.Time.point2` },
            { icon: MdOutlineSecurity, textKey: `${baseKey}.Time.point3` },
          ]}
          buttonKey={`${baseKey}.Time.button`}
          buttonLink={links.booking}
        />

        <Features features={features} />
        <FAQ 
          faqs={faqs} 
          titleKey={`faq.title`} 
          subtitleKey={`faq.subtitle`} 
        />
        {/* <Testimonials /> */}
      </main>
    </>
  );
}
