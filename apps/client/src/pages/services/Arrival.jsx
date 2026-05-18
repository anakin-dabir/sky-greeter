// src/pages/services/Arrival.jsx
import PageMeta from "../../components/PageMeta";
import Hero2 from "../../components/Hero2";
import InfoSection from "../../components/InfoSection";
import Features from "../../components/Features";
import { links } from "../../links";

// ✅ Arrival assets (add these when you export them)
import ArrivalHero from "../../assets/arrivalhero.png";
import ArrivalInfo1 from "../../assets/arrivalsupport1.png";
import ArrivalInfo2 from "../../assets/arrivalsupport2.png";
import Standards1 from "../../assets/arrivalstandard1.png";
import Standards2 from "../../assets/arrivalstandard2.png";

// Icons (Features + Stats)
import { User, Clock, Heart } from "lucide-react";
import { VscWorkspaceTrusted } from "react-icons/vsc";
import { FaClock, FaStar } from "react-icons/fa6";
import { IoPeople } from "react-icons/io5";
import { SlCalender } from "react-icons/sl";
import { LuHandshake } from "react-icons/lu";
import { FaSuitcaseRolling } from "react-icons/fa";
import { X } from "lucide-react";


// If you already have these sections, plug them back in:
// import DownloadOurApp from "../../components/DownloadOurApp";
// import StayUpdated from "../../components/StayUpdated";

export default function Arrival() {
    const baseKey = "Arrival";

    // Figma shows 3 small “feature” cards under the first info section.
    // Keep the same structure as MeetAndAssist so you can just drop translations in.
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
            <PageMeta title="Arrival" description="Arrival service - Worldwide Greeter" />
            <main>
                {/* Hero */}
                <Hero2 titleKey={`${baseKey}.hero.title`} bgImage={ArrivalHero} />

                {/* 1) Main Info (with stats row) */}
                <InfoSection
                    titleKey={`${baseKey}.intro.title`}
                    subtitleKey={`${baseKey}.intro.subtitle`}
                    descriptionKey={`${baseKey}.intro.description`}
                    bgColor="bg-white"
                    imageMain={ArrivalInfo1}
                    imageSmall={ArrivalInfo2}
                    points={[
                        { icon: SlCalender, textKey: `${baseKey}.VIPWelcome.point1` },
                        { icon: LuHandshake, textKey: `${baseKey}.VIPWelcome.point2` },
                        { icon: FaSuitcaseRolling, textKey: `${baseKey}.VIPWelcome.point3` },
                    ]}
                    //   stats={stats}
                    buttonKey={`${baseKey}.intro.button`}
                    buttonLink={links.booking}
                />

                {/* 2) Features row */}
                <Features features={features} />

                {/* 3) Service Standards (image LEFT, text RIGHT on desktop like Figma) */}
                <InfoSection
                    titleKey={`${baseKey}.standards.title`}
                    descriptionKey={`${baseKey}.standards.description`}
                    bgColor="bg-primary-light"
                    reverse={true}
                    imageMain={Standards1}
                    imageSmall={Standards2}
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
