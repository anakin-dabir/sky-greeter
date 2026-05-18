import { useTranslation } from "react-i18next";
import PageMeta from "../components/PageMeta";
import Hero2 from "../components/Hero2";
import CareersSection from "@/components/Careers/careersSection";

//images
import careerHero from "../assets/about/aboutHero.webp";


export default function About() {
  const { t } = useTranslation();
  const baseKey = "careers";

  return (
    <>
      <PageMeta title="Careers" description="Careers at Worldwide Greeter" />
      <main>
        <Hero2 
          titleKey={`${baseKey}.hero.title`} 
          bgImage={careerHero} 
        />
      </main>

      <CareersSection/>
    </>
  );
}
