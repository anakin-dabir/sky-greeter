import PageMeta from "../components/PageMeta";
import Hero2 from "../components/Hero2";
import InfoSection from "../components/InfoSection";
import { links } from "../links";
import { useTranslation } from "react-i18next";
import { CheckCircle, CircleX } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router";
import SubHeading from "../components/SubHeading";
import PlaneDash from "../components/PlaneDash";

import CorporateTravelHero from "../assets/CorporateTravel/hero.webp";
import AirportAssistance1 from "../assets/CorporateTravel/airportAssistance1.webp";
import AirportAssistance2 from "../assets/CorporateTravel/airportAssistance2.webp";
import procurementCompliance1 from "../assets/CorporateTravel/procurementCompliance1.webp";
import procurementCompliance2 from "../assets/CorporateTravel/procurementCompliance2.webp"
import travelManagement1 from "../assets/CorporateTravel/travelManagement1.webp";
import travelManagement2 from "../assets/CorporateTravel/travelManagement2.webp"
import executiveSupport1 from "../assets/CorporateTravel/executiveSupport1.webp";
import executiveSupport2 from "../assets/CorporateTravel/executiveSupport2.webp"
import executiveBusinessSupport1 from "../assets/CorporateTravel/executiveBusinessSupport1.webp";
import executiveBusinessSupport2 from "../assets/CorporateTravel/executiveBusinessSupport2.webp"
import technologyOversight1 from "../assets/CorporateTravel/technologyOversight1.webp";
import technologyOversight2 from "../assets/CorporateTravel/technologyOversight2.webp"
import governanceAlignment1 from "../assets/CorporateTravel/governanceAlignment1.webp";
import governanceAlignment2 from "../assets/CorporateTravel/governanceAlignment2.webp"
import { asArray } from "@/utils/asArray";


export default function CorporateTravel() {
  const baseKey = "CorporateTravel";
  const { t } = useTranslation();
  const trustedPartnerPoints = asArray(t(`${baseKey}.trustedPartner.points`, { returnObjects: true }));

  return (
    <>
      <PageMeta title="Corporate Travel" description="Corporate & Business Travel - Worldwide Greeter" />
      <main>
        <Hero2 titleKey={`${baseKey}.hero.title`} bgImage={CorporateTravelHero} />

        <InfoSection
          titleKey={`${baseKey}.airportAssistance.title`}
          subtitleKey={`${baseKey}.airportAssistance.subtitle`}
          descriptionKey={`${baseKey}.airportAssistance.description`}
          bgColor="bg-white"
          imageMain={AirportAssistance1}
          imageSmall={AirportAssistance2}
          buttonKey={`${baseKey}.airportAssistance.button`}
          buttonLink={links.booking}
        />

        <InfoSection
          titleKey={`${baseKey}.procurementCompliance.title`}
          descriptionKey={`${baseKey}.procurementCompliance.description`}
          bgColor="bg-primary-light"
          reverse={true}
          imageMain={procurementCompliance1}
          imageSmall={procurementCompliance2}
          pointsInsertAfter={2}
          points={[
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.procurementCompliance.point1` },
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.procurementCompliance.point2` },
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.procurementCompliance.point3` },
          ]}
        />

        <InfoSection
          titleKey={`${baseKey}.travelManagement.title`}
          descriptionKey={`${baseKey}.travelManagement.description`}
          bgColor="bg-white"
          imageMain={travelManagement1}
          imageSmall={travelManagement2}
          pointsInsertAfter={2}
          points={[
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.travelManagement.point1` },
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.travelManagement.point2` },
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.travelManagement.point3` },
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.travelManagement.point4` },
          ]}
        />

        <InfoSection
          titleKey={`${baseKey}.executiveSupport.title`}
          descriptionKey={`${baseKey}.executiveSupport.description`}
          bgColor="bg-primary-light"
          reverse={true}
          imageMain={executiveSupport1}
          imageSmall={executiveSupport2}
          pointsInsertAfter={2}
          points={[
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.executiveSupport.point1` },
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.executiveSupport.point2` },
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.executiveSupport.point3` },
          ]}
        />

        <InfoSection
          titleKey={`${baseKey}.executiveBusinessSupport.title`}
          descriptionKey={`${baseKey}.executiveBusinessSupport.description`}
          bgColor="bg-white"
          imageMain={executiveBusinessSupport1}
          imageSmall={executiveBusinessSupport2}
          pointsInsertAfter={3}
          points={[
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.executiveBusinessSupport.point1` },
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.executiveBusinessSupport.point2` },
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.executiveBusinessSupport.point3` },
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.executiveBusinessSupport.point4` },
          ]}
        />

        <InfoSection
          titleKey={`${baseKey}.technologyOversight.title`}
          descriptionKey={`${baseKey}.technologyOversight.description`}
          bgColor="bg-primary-light"
          reverse={true}
          imageMain={technologyOversight1}
          imageSmall={technologyOversight2}
          pointsInsertAfter={2}
          points={[
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.technologyOversight.point1` },
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.technologyOversight.point2` },
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.technologyOversight.point3` },
            { size: 20, icon: CheckCircle, textKey: `${baseKey}.technologyOversight.point4` },
          ]}
        />

        <div className="bg-[#00090D] py-12 px-6 md:px-12 lg:px-20 w-full">
          <div className="max-w-4xl mx-auto flex flex-col gap-10 text-gray-300 text-center text-xl">
            <div className="text-2xl font-semibold text-white">{t(`${baseKey}.travelerProfiles.title`)}</div>
            <div>{t(`${baseKey}.travelerProfiles.description1`)}</div>
            <div>{t(`${baseKey}.travelerProfiles.description2`)}</div>
          </div>
        </div>

        {/* Custom Governance Alignment Section */}
        <section className="bg-white py-12 px-6 md:px-12 lg:px-20">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start gap-14 lg:gap-20">
            {/* Left: Images */}
            <div className="flex-1 relative flex justify-center md:justify-start items-start pb-12 md:pb-0">
              <motion.div
                className="relative w-80 md:w-96 lg:w-md h-72 lg:h-80"
                initial={{ opacity: 0, y: 60, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                viewport={{ once: true, amount: 0.5 }}
              >
                <img
                  src={governanceAlignment1}
                  alt="Governance Alignment"
                  className="w-full h-full object-cover rounded-xl relative z-10"
                />
                <div className="absolute -top-2 -left-2 w-[98%] h-[18px] bg-secondary rounded-tr-2xl rounded-tl-2xl z-0"></div>
                <div className="absolute -top-2 -left-2 h-[98%] w-[18px] bg-secondary rounded-bl-2xl rounded-tl-2xl z-0"></div>
              </motion.div>

              <motion.div
                className="absolute -bottom-10 -left-4 md:-left-10 w-52 md:w-60 lg:w-80 z-10"
                initial={{ opacity: 0, x: -40, rotate: -2 }}
                whileInView={{ opacity: 1, x: 0, rotate: 0 }}
                transition={{ duration: 0.85, ease: "easeOut", delay: 0.15 }}
                viewport={{ once: true, amount: 0.25 }}
              >
                <div className="relative">
                  <img
                    src={governanceAlignment2}
                    alt="Governance Alignment Detail"
                    className="w-full object-cover rounded-xl h-40 md:h-44 lg:h-56 relative z-10"
                  />
                  <div className="absolute -top-2 -left-2 w-[98%] h-[18px] bg-secondary rounded-tr-2xl rounded-tl-2xl z-0"></div>
                  <div className="absolute -top-2 -left-2 h-[98%] w-[18px] bg-secondary rounded-bl-2xl rounded-tl-2xl z-0"></div>
                </div>
              </motion.div>
            </div>

            {/* Right: Text Content */}
            <div className="flex-1 text-left xl:px-4">
              <SubHeading className="text-2xl lg:text-4xl font-bold text-[#001C34] mb-6">
                {t(`${baseKey}.governanceAlignment.title`)}
              </SubHeading>

              <div className="mb-4">
                <PlaneDash dashSizes={["small", "middle", "middle", "middle", "middle", "middle", "middle", "middle"]} />
              </div>

              <p className="text-[#4B5563] leading-relaxed text-lg mb-6">
                {t(`${baseKey}.governanceAlignment.p1`)}
              </p>

              <div className="mb-6">
                <h4 className="text-[#001C34] font-bold text-lg mb-4">
                  {t(`${baseKey}.governanceAlignment.p2`)}
                </h4>
                <ul className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CircleX className="text-primary w-5 h-5 mt-[3px] flex-shrink-0" />
                      <span className="text-[#4B5563] text-lg leading-snug">
                        {t(`${baseKey}.governanceAlignment.point${i}`)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-6 max-w-xl mb-10">
                <p className="text-[#4B5563] text-lg leading-relaxed">
                  {t(`${baseKey}.governanceAlignment.p3`)}
                </p>
                <p className="text-[#4B5563] text-lg leading-relaxed">
                  {t(`${baseKey}.governanceAlignment.p4`)}
                </p>
                <p className="text-[#4B5563] text-lg leading-relaxed">
                  {t("experience.wheelchair1")}
                </p>
                <p className="text-[#4B5563] text-lg leading-relaxed">
                  {t("experience.wheelchair2")}
                </p>

                <div>
                  <h4 className="text-[#001C34] font-bold text-lg mb-1">
                    {t("experience.wheelchairTitle")}
                  </h4>
                  <p className="text-[#4B5563] text-lg leading-relaxed">
                    {t("experience.wheelchair3")}
                  </p>
                </div>
              </div>

              <div>
                <Link
                  to="/services/AccessibleServices#wheelchair-assistance"
                  className="bg-[#001C34] text-white px-8 py-3.5 rounded-full inline-flex items-center gap-3 font-medium hover:bg-[#002C44] transition-colors group"
                >
                  <span className="text-sm">{t("experience.airlineBtn")}</span>
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    <line x1="7" y1="17" x2="17" y2="7"></line>
                    <polyline points="7 7 17 7 17 17"></polyline>
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <div className="bg-primary-light py-12 px-6 md:px-12 lg:px-20 w-full">
          <div className="max-w-4xl mx-auto flex flex-col gap-5 text-gray-600 text-center text-xl">
            <div className="text-2xl font-semibold text-gray-700">{t(`${baseKey}.trustedPartner.title`)}</div>
            <div>{t(`${baseKey}.trustedPartner.description1`)}</div>
            <div className="text-xl font-semibold text-gray-700">{t(`${baseKey}.trustedPartner.description2`)}</div>

            <div className="flex max-sm:flex-col sm:flex-row items-center justify-center gap-4">
              {trustedPartnerPoints.map((point, idx) => {
                return (
                  <div key={idx} className="flex items-center gap-2">
                    <CheckCircle className="text-primary" />
                    <div>{point}</div>
                  </div>
                );
              })}
            </div>

            <div>{t(`${baseKey}.trustedPartner.description3`)}</div>
          </div>
        </div>
      </main>
    </>
  );
}
