import PageMeta from "../../components/PageMeta";
import Hero2 from "../../components/Hero2";
import InfoSection from "../../components/InfoSection";
import AccessibleWheelchair from "@/components/AccessibleWheelchair";
import Testimonials from "@/components/Testimonials";
import AssistanceHero from "../../assets/assistanceHero.png";
import AssistanceInfo1 from "../../assets/arrivalsupport1.png";
import AssistanceInfo2 from "../../assets/arrivalsupport2.png";


export default function AccessibleServices() {
    const baseKey = "AccessibleServices";
    return (
        <>
            <PageMeta title="Arrival" description="Arrival service - Worldwide Greeter" />
            <main>
                {/* Hero */}
                <Hero2 titleKey={`${baseKey}.hero.title`} subHeadingKey={`${baseKey}.hero.subtitle`} bgImage={AssistanceHero} />

                {/* Info*/}
                <InfoSection
                    titleKey={`${baseKey}.intro.title`}
                    subtitleKey={`${baseKey}.intro.subtitle`}
                    descriptionKey={`${baseKey}.intro.description`}
                    bgColor="bg-white"
                    imageMain={AssistanceInfo1}
                    imageSmall={AssistanceInfo2}
                    enableSecondParaBold = {true}
                    enableTopParaBorder= {true}
                />
                <AccessibleWheelchair
                    titleKey="AccessibleServices.request.title"
                    subtitleKey="AccessibleServices.request.subtitle"
                    descriptionKey="AccessibleServices.request.description"
                    miniTitleKey="AccessibleServices.request.miniTitle"
                    miniSubtitleKey="AccessibleServices.request.miniSubtitle"
                />
                <Testimonials/>
            </main>
        </>
    );
}
