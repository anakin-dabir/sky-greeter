import Hero2 from "@/components/Hero2";
import PageMeta from "@/components/PageMeta";

import GroundTransportationHero from "@/assets/GroundTransportation/GroundTransportationHero.webp";
import PartnerCards from "./components/PartnerCards";

export default function OurPartners() {
  const baseKey = "GroundTransportationPartners";

  return (
    <>
      <PageMeta title="Our Ground Transportation Partners" description="Our Ground Transportation Service Partners" />
      <main>
        <Hero2 titleKey={`${baseKey}.hero.title`} bgImage={GroundTransportationHero} />
        <PartnerCards />
      </main>
    </>
  );
}
