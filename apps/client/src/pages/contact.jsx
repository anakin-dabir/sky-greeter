import { useTranslation } from "react-i18next";
import PageMeta from "../components/PageMeta";
import Hero2 from "../components/Hero2";
import ContactSupport from "../components/ContactSupport";

// assets
import ContactUsHero from "../assets/ContactUs.webp"

export default function Contact() {
  const { t } = useTranslation();
  const baseKey = "contact";

  return (
    <>
      <PageMeta title="Contact Us" description="Welcome to Worldwide Greeter" />
      <main>
        <Hero2 
          titleKey={`${baseKey}.hero.title`} 
          bgImage={ContactUsHero} 
        />
        <ContactSupport/>
      </main>
    </>
  );
}
