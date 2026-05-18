import { useTranslation } from "react-i18next";
import PageMeta from "../../components/PageMeta";
import Hero2 from "../../components/Hero2";
import InfoSection from "../../components/InfoSection";
import Features from "../../components/Features";
import Testimonials from "../../components/Testimonials";
import { links } from "../../links";

// assets
import MeetAndAssistHero from "../../assets/TravelAccessories/TravelAccessoriesHero.webp";
import Rental1 from "../../assets/TravelAccessories/TravelAccessories1.webp";
import Rental2 from "../../assets/TravelAccessories/TravelAccessories2.webp";

import DedicatedTravelAssistant1 from "../../assets/TravelAccessories/DedicatedTravelAssistant1.webp";
import DedicatedTravelAssistant2 from "../../assets/TravelAccessories/DedicatedTravelAssistant2.webp";

// icons
import { User, Clock, Heart, PlaneLanding, ChevronsUp, BusFront, PlaneTakeoff, BadgeCheck, UserPlus, BaggageClaim } from "lucide-react";
import { BsPassport } from "react-icons/bs";
import { MdConnectingAirports } from "react-icons/md";

export default function TravelAccessories() {
  const { t } = useTranslation();

  const baseKey = "TravelAccessories";

  const features = [
    { id: "personalized", icon: <User className="h-6 w-6 text-primary" /> },
    { id: "time", icon: <Clock className="h-6 w-6 text-primary" /> },
    { id: "comfort", icon: <Heart className="h-6 w-6 text-primary" /> },
  ].map(feature => ({
    ...feature,
    titleKey: `${baseKey}.features.${feature.id}.title`,
    descKey: `${baseKey}.features.${feature.id}.description`,
  }));

  return (
    <>
      <PageMeta title="Travel Accessories" description="Welcome to Worldwide Greeter" />
      <main>
        <Hero2 titleKey={`${baseKey}.hero.title`} bgImage={MeetAndAssistHero} />

        {/* Rental Section */}
        <InfoSection
          titleKey={`${baseKey}.Rental.title`}
          subtitleKey={`${baseKey}.Rental.subtitle`}
          descriptionKey={`${baseKey}.Rental.description`}
          bgColor="white"
          imageMain={Rental1}
          imageSmall={Rental2}
          buttonKey={`${baseKey}.Rental.button`}
          buttonLink={links.booking}
        />
        <Features features={features} />

        <div className="bg-[#00090D] py-12 px-6 md:px-12 lg:px-20 w-full">
          <div className="max-w-4xl mx-auto flex flex-col gap-10 text-gray-300 text-center text-xl">
            <div>{t(`${baseKey}.travel_intro_1`)}</div>
            <div dangerouslySetInnerHTML={{ __html: t(`${baseKey}.travel_intro_2`) }} />
          </div>
        </div>

        <InfoSection
          containerClassName="md:items-start"
          titleKey={`${baseKey}.DedicatedTravelAssistant.title`}
          subtitleKey={`${baseKey}.DedicatedTravelAssistant.subtitle`}
          bgColor="white"
          imageMain={DedicatedTravelAssistant1}
          imageMainClassName="object-top"
          imageSmall={DedicatedTravelAssistant2}
          reverse
          footerKey={`${baseKey}.DedicatedTravelAssistant.footer`}
          points={[
            {
              icon: PlaneLanding,
              textKey: `${baseKey}.DedicatedTravelAssistant.point1.text`,
              descriptionKey: `${baseKey}.DedicatedTravelAssistant.point1.description`,
            },
            {
              icon: ChevronsUp,
              textKey: `${baseKey}.DedicatedTravelAssistant.point2.text`,
              descriptionKey: `${baseKey}.DedicatedTravelAssistant.point2.description`,
            },
            {
              icon: BusFront,
              textKey: `${baseKey}.DedicatedTravelAssistant.point3.text`,
              descriptionKey: `${baseKey}.DedicatedTravelAssistant.point3.description`,
            },
            {
              icon: BsPassport,
              textKey: `${baseKey}.DedicatedTravelAssistant.point4.text`,
              descriptionKey: `${baseKey}.DedicatedTravelAssistant.point4.description`,
              size: 24
            },
            {
              icon: PlaneTakeoff,
              textKey: `${baseKey}.DedicatedTravelAssistant.point5.text`,
              descriptionKey: `${baseKey}.DedicatedTravelAssistant.point5.description`,
            },
            {
              icon: BadgeCheck,
              textKey: `${baseKey}.DedicatedTravelAssistant.point6.text`,
              descriptionKey: `${baseKey}.DedicatedTravelAssistant.point6.description`,
            },
            {
              icon: MdConnectingAirports,
              textKey: `${baseKey}.DedicatedTravelAssistant.point7.text`,
              descriptionKey: `${baseKey}.DedicatedTravelAssistant.point7.description`,
              size: 26
            },
            {
              icon: UserPlus,
              textKey: `${baseKey}.DedicatedTravelAssistant.point8.text`,
              descriptionKey: `${baseKey}.DedicatedTravelAssistant.point8.description`,
            },
            {
              icon: BaggageClaim,
              textKey: `${baseKey}.DedicatedTravelAssistant.point9.text`,
              descriptionKey: `${baseKey}.DedicatedTravelAssistant.point9.description`,
            },
          ]}
          buttonKey={`${baseKey}.DedicatedTravelAssistant.button`}
          buttonLink={links.booking}
        />

        <Testimonials />
      </main>
    </>
  );
}
