import PageMeta from "../../components/PageMeta";
import Hero2 from "../../components/Hero2";
import InfoSection from "../../components/InfoSection";
import Features from "../../components/Features";
import { links } from "../../links";

// assets
import MeetAndAssistHero from "../../assets/MeetAndAssist/MeetandAssistHero.webp";
import VIPWelcome1 from "../../assets/MeetAndAssist/VIPWelcome1.webp";
import VIPWelcome2 from "../../assets/MeetAndAssist/VIPWelcome2.webp";

import Departing1 from "../../assets/MeetAndAssist/Departing1.webp";
import Departing2 from "../../assets/MeetAndAssist/Departing2.webp";
import Arriving1 from "../../assets/MeetAndAssist/Arriving1.webp";
import Arriving2 from "../../assets/MeetAndAssist/Arriving2.webp";
import Connecting1 from "../../assets/MeetAndAssist/Connecting1.webp";
import Connecting2 from "../../assets/MeetAndAssist/Connecting2.webp";

// icons
import { SlCalender } from "react-icons/sl";
import { LuHandshake } from "react-icons/lu";
import { FaSuitcaseRolling } from "react-icons/fa";
import { User, Clock, Heart } from "lucide-react";

export default function MeetAndAssist() {
  const baseKey = "MeetAndAssist";

  const features = [
    { id: "personalized", icon: <User className="h-6 w-6 text-primary" /> },
    { id: "time", icon: <Clock className="h-6 w-6 text-primary" /> },
    { id: "comfort", icon: <Heart className="h-6 w-6 text-primary" /> },
  ].map(feature => ({
    ...feature,
    titleKey: `${baseKey}.features.${feature.id}.title`,
    descKey: `${baseKey}.features.${feature.id}.description`,
  }));

  const bottomSections = [
    { key: "departing", reverse: true, image1: Departing1, image2: Departing2 },
    { key: "arriving", image1: Arriving1, image2: Arriving2 },
    { key: "connecting", reverse: true, image1: Connecting1, image2: Connecting2 },
  ];

  return (
    <>
      <PageMeta title="Meet and Assist" description="Welcome to Worldwide Greeter" />
      <main>
        <Hero2 titleKey={`${baseKey}.hero.title`} bgImage={MeetAndAssistHero} />

        {/* VIP Section */}
        <InfoSection
          titleKey={`${baseKey}.VIPWelcome.title`}
          subtitleKey={`${baseKey}.VIPWelcome.subtitle`}
          descriptionKey={`${baseKey}.VIPWelcome.description`}
          bgColor="white"
          imageMain={VIPWelcome1}
          imageSmall={VIPWelcome2}
          points={[
            { icon: SlCalender, textKey: `${baseKey}.VIPWelcome.point1` },
            { icon: LuHandshake, textKey: `${baseKey}.VIPWelcome.point2` },
            { icon: FaSuitcaseRolling, textKey: `${baseKey}.VIPWelcome.point3` },
          ]}
          buttonKey={`${baseKey}.VIPWelcome.button`}
          buttonLink={links.booking}
        />
        <Features features={features} />
        {bottomSections.map((section, index) => {
          return (
            <InfoSection
              key={index}
              titleKey={`${baseKey}.${section.key}.title`}
              descriptionKey={`${baseKey}.${section.key}.description`}
              bgColor="white"
              reverse={section?.reverse}
              imageMain={section.image1}
              imageSmall={section.image2}
              buttonKey={`${baseKey}.${section.key}.button`}
              buttonLink="/booking"
            />
          );
        })}
      </main>
    </>
  );
}
