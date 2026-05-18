import { useState } from "react";
import { useTranslation } from "react-i18next";
import PageMeta from "../components/PageMeta";
import Hero2 from "../components/Hero2";
import aboutHero from "../assets/PrivacyPolicy.webp";

export default function PrivacyPolicy() {
  const { t } = useTranslation();
  const [activeSection, setActiveSection] = useState("whatWeCollect");

  const handleClick = (section) => {
    setActiveSection(section);
    const element = document.getElementById(section);
    if (element) {
      const yOffset = -35;
      const yPosition =
        element.getBoundingClientRect().top + window.scrollY + yOffset;

      window.scrollTo({ top: yPosition, behavior: "smooth" });
    }
  };

  return (
    <div className="overflow-hidden">
      <PageMeta title="Privacy Policy" description="Privacy Policy" />
      <Hero2 
        titleKey={`privacyPolicy.title`}  
        bgImage={aboutHero} 
       />

      <div className="flex flex-col md:flex-row max-w-7xl mx-auto py-10 px-6">
        {/* Sidebar */}
        <aside className="w-full md:w-1/4 pr-8">
          <p className="font-bold text-black-main mb-4">
            {t("privacyPolicy.updatedAt")}
          </p>
          <ul className="space-y-4 text-sm">
            {[
              "whatWeCollect",
              "howWeUse",
              "doWeShare",
              "howWeProtect",
              "smsConsent",
              "thirdParty",
              "yourConsent",
              "changes",
            ].map((section) => (
              <li
                key={section}
                className={`cursor-pointer ${
                  activeSection === section
                    ? "underline font-semibold text-black-main"
                    : ""
                }`}
                onClick={() => handleClick(section)}
              >
                {t(`privacyPolicy.sections.${section}`)}
              </li>
            ))}
          </ul>
        </aside>

        {/* Content */}
        <main className="w-full md:w-3/4 mt-10">
          {/* Intro + What We Collect */}
          <div id="whatWeCollect" className="mb-8 scroll-mt-24">
            <p className="text-secondary mb-2">{t("privacyPolicy.intro")}</p>
            <h2 className="text-2xl font-bold text-black-main mb-2">
              {t("privacyPolicy.whatWeCollectTitle")}
            </h2>
            <p className="text-secondary mb-2">
              {t("privacyPolicy.whatWeCollectDescription")}
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>{t("privacyPolicy.personalInfo.name")}</li>
              <li>{t("privacyPolicy.personalInfo.phoneNumber")}</li>
              <li>{t("privacyPolicy.personalInfo.email")}</li>
              <li>{t("privacyPolicy.personalInfo.billingAddress")}</li>
              <li>{t("privacyPolicy.personalInfo.paymentInfo")}</li>
            </ul>
            <p className="text-secondary mt-4 mb-2">
              {t("privacyPolicy.mobileData.description")}
            </p>
            <ul className="list-disc pl-5 text-secondary space-y-1">
              <li>{t("privacyPolicy.mobileData.location")}</li>
            </ul>
          </div>

          {/* How We Use */}
          <div id="howWeUse" className="mb-8 scroll-mt-24">
            <h2 className="text-2xl font-bold text-black-main mb-2">
              {t("privacyPolicy.howWeUseTitle")}
            </h2>
            <p className="text-secondary mb-2">
              {t("privacyPolicy.howWeUseDescription")}
            </p>
            <ul className="list-disc pl-5 text-secondary space-y-1">
              <li>{t("privacyPolicy.howWeUse.personalize")}</li>
              <li>{t("privacyPolicy.howWeUse.improve")}</li>
              <li>{t("privacyPolicy.howWeUse.transactions")}</li>
              <li>{t("privacyPolicy.howWeUse.emails")}</li>
            </ul>
          </div>

          {/* Do We Share */}
          <div id="doWeShare" className="mb-8 scroll-mt-24">
            <h2 className="text-2xl font-bold text-black-main mb-2">
              {t("privacyPolicy.doWeShareTitle")}
            </h2>
            <p className="text-secondary">
              {t("privacyPolicy.doWeShareDescription")}
            </p>
          </div>

          {/* How We Protect */}
          <div id="howWeProtect" className="mb-8 scroll-mt-24">
            <h2 className="text-2xl font-bold text-black-main mb-2">
              {t("privacyPolicy.howWeProtectTitle")}
            </h2>
            <p className="text-secondary">
              {t("privacyPolicy.howWeProtectDescription")}
            </p>
          </div>

          {/* SMS Consent */}
          <div id="smsConsent" className="mb-8 scroll-mt-24">
            <h2 className="text-2xl font-bold text-black-main mb-2">
              {t("privacyPolicy.smsConsentTitle")}
            </h2>
            <p className="text-secondary">
              {t("privacyPolicy.smsConsentDescription")}
            </p>
          </div>

          {/* Third Party */}
          <div id="thirdParty" className="mb-8 scroll-mt-24">
            <h2 className="text-2xl font-bold text-black-main mb-2">
              {t("privacyPolicy.thirdPartyTitle")}
            </h2>
            <p className="text-secondary">
              {t("privacyPolicy.thirdPartyDescription")}
            </p>
          </div>

          {/* Your Consent */}
          <div id="yourConsent" className="mb-8 scroll-mt-24">
            <h2 className="text-2xl font-bold text-black-main mb-2">
              {t("privacyPolicy.yourConsentTitle")}
            </h2>
            <p className="text-secondary">
              {t("privacyPolicy.yourConsentDescription")}
            </p>
          </div>

          {/* Changes */}
          <div id="changes" className="mb-8 scroll-mt-24">
            <h2 className="text-2xl font-bold text-black-main mb-2">
              {t("privacyPolicy.changesTitle")}
            </h2>
            <p className="text-secondary mb-24">
              {t("privacyPolicy.changesDescription")}
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
