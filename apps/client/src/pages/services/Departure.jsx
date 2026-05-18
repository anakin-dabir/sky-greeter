// src/pages/services/Departure.jsx
import { useTranslation } from "react-i18next";
import PageMeta from "../../components/PageMeta";
import Hero2 from "../../components/Hero2";
import InfoSection from "../../components/InfoSection";
import Features from "../../components/Features";
import { links } from "../../links";

// ✅ Export these from Figma and place them in /assets (update names if different)
import DepartureHero from "../../assets/departurehero.png";
import DepartureInfo1 from "../../assets/departuresupport1.png";
import DepartureInfo2 from "../../assets/departuresupport2.png";
import Dept1 from "../../assets/dept1.png";
import Dept2 from "../../assets/dept2.png";
// Icons (Info points)
import { SlCalender } from "react-icons/sl";
import { LuHandshake } from "react-icons/lu";
import { FaSuitcaseRolling } from "react-icons/fa";
import { X } from "lucide-react";

// Icons (Features cards)
import { User, Clock, Heart } from "lucide-react";

export default function Departure() {
    const { t } = useTranslation();

    const baseKey = "Departure";

    // ✅ 3 feature cards (same structure as Arrival)
    const features = [
        { id: "personalized", icon: <User className="h-6 w-6 text-primary" /> },
        { id: "time", icon: <Clock className="h-6 w-6 text-primary" /> },
        { id: "comfort", icon: <Heart className="h-6 w-6 text-primary" /> },
    ].map(f => ({
        ...f,
        titleKey: `${baseKey}.features.${f.id}.title`,
        descKey: `${baseKey}.features.${f.id}.description`,
    }));

    return (
        <>
            <PageMeta title="Departure" description="Departure service - Worldwide Greeter" />
            <main>
                {/* Hero */}
                <Hero2 titleKey={`${baseKey}.hero.title`} bgImage={DepartureHero} />

                {/* 1) Main InfoSection */}
                <InfoSection
                    titleKey={`${baseKey}.intro.title`}
                    subtitleKey={`${baseKey}.intro.subtitle`}
                    descriptionKey={`${baseKey}.intro.description`}
                    bgColor="bg-white"
                    imageMain={DepartureInfo2}
                    imageSmall={DepartureInfo1}
                    buttonKey={`${baseKey}.intro.button`}
                    buttonLink={links.booking}
                />

                {/* 2) Features row */}
                <Features features={features} />

            
                <div className="bg-[#00090D] py-14 px-6 md:px-12 lg:px-20 w-full">
                    <div className="max-w-5xl mx-auto text-center">
                        <p className="text-gray-200 text-lg md:text-xl leading-relaxed">
                            {t(`${baseKey}.travelIntro.p1`)}
                        </p>

                        <p
                            className="mt-8 text-gray-200 text-lg md:text-xl leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: t(`${baseKey}.travelIntro.p2`) }}
                        />
                    </div>
                </div>

                 <InfoSection
                                    titleKey={`${baseKey}.standards.title`}
                                    descriptionKey={`${baseKey}.standards.description`}
                                    bgColor="bg-light"
                                    reverse={true}
                                    imageMain={Dept2}
                                    imageSmall={Dept1}
                                    pointsInsertAfter={2}     // after: (1) intro line, (2) "We do not provide:"
                                    pointsVariant="circle"
                                    points={[
                                        { icon: X, textKey: `${baseKey}.standards.point1` },
                                        { icon: X, textKey: `${baseKey}.standards.point2` },
                                        { icon: X, textKey: `${baseKey}.standards.point3` },
                                        { icon: X, textKey: `${baseKey}.standards.point4` },
                                    ]}
                                    buttonKey={`${baseKey}.standards.button`}
                                    buttonLink={links.booking}
                                />
            </main>
        </>
    );
}
