import PageMeta from "../../components/PageMeta";
import Hero2 from "../../components/Hero2";
import InfoSection from "../../components/InfoSection";
import Testimonials from "../../components/Testimonials";
import { links } from "../../links";

// assets
import VIPLoungeHero from "../../assets/VIPLounge/VIPLoungeHero.webp";
import VIPLounge1 from "../../assets/VIPLounge/VIPLounge1.webp";
import VIPLounge2 from "../../assets/VIPLounge/VIPLounge2.webp";
import LoungeExperience1 from "../../assets/VIPLounge/LoungeExperience1.webp";
import LoungeExperience2 from "../../assets/VIPLounge/LoungeExperience2.webp";
import LoungeAmenities1 from "../../assets/VIPLounge/LoungeAmenities1.webp";
import LoungeAmenities2 from "../../assets/VIPLounge/LoungeAmenities2.webp";
import LoungeBookingSteps1 from "../../assets/VIPLounge/LoungeBookingSteps1.webp";
import LoungeBookingSteps2 from "../../assets/VIPLounge/LoungeBookingSteps2.webp";

import { CircleDashed } from "lucide-react";

export default function VIPLounge() {
  const baseKey = "VIPLounge";

  const sections = [
    { key: `${baseKey}.Info`, image1: VIPLounge2, image2: VIPLounge1, description: true, points: false },
    { key: `${baseKey}.LoungeExperience`, image1: LoungeExperience1, image2: LoungeExperience2, reverse: true, points: true, totalNoOfPoints: 3 },
    { key: `${baseKey}.LoungeAmenities`, image1: LoungeAmenities1, image2: LoungeAmenities2, points: true, totalNoOfPoints: 5 },
    { key: `${baseKey}.LoungeBookingSteps`, image1: LoungeBookingSteps1, image2: LoungeBookingSteps2, reverse: true, points: true, totalNoOfPoints: 3 },
  ];

  return (
    <>
      <PageMeta title="VIP Lounge Access" description="Welcome to Worldwide Greeter" />
      <main>
        <Hero2 titleKey={`${baseKey}.hero.title`} bgImage={VIPLoungeHero} />
        {sections.map((section, index) => {
          return (
            <InfoSection
              key={index}
              titleKey={`${section.key}.title`}
              subtitleKey={`${section.key}.subtitle`}
              descriptionKey={section.description ? `${section.key}.description` : undefined}
              totalNoOfPoints={section.totalNoOfPoints}
              points={
                section.points
                  ? [
                      {
                        icon: CircleDashed,
                        size: 18,
                        textKey: `${section.key}.point1.text`,
                        descriptionKey: `${section.key}.point1.description`,
                      },
                      {
                        icon: CircleDashed,
                        size: 18,
                        textKey: `${section.key}.point2.text`,
                        descriptionKey: `${section.key}.point2.description`,
                      },
                      {
                        icon: CircleDashed,
                        size: 18,
                        textKey: `${section.key}.point3.text`,
                        descriptionKey: `${section.key}.point3.description`,
                      },
                      {
                        icon: CircleDashed,
                        size: 18,
                        textKey: `${section.key}.point4.text`,
                        descriptionKey: `${section.key}.point4.description`,
                      },
                      {
                        icon: CircleDashed,
                        size: 18,
                        textKey: `${section.key}.point5.text`,
                        descriptionKey: `${section.key}.point5.description`,
                      },
                    ]
                  : undefined
              }
              bgColor="white"
              imageMain={section.image1}
              imageSmall={section.image2}
              buttonKey={`${section.key}.button`}
              buttonLink={links.booking}
              reverse={section.reverse}
            />
          );
        })}

        {/* <Testimonials /> */}
      </main>
    </>
  );
}
