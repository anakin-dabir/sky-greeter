import { useTranslation } from "react-i18next";
import AppsStore from "../assets/AppStore.svg";
import PlayStore from "../assets/PlayStore.svg";
import mobileMockup from "../assets/mobileMockup.webp";

export default function DownloadApp() {
  const { t } = useTranslation();

  return (
    <section className="relative w-full bg-secondary-dark text-white max-w-sm md:max-w-6xl mx-auto rounded-3xl overflow-visible my-16">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between px-8 py-8 md:px-16 gap-0 lg:gap-10">
        
        {/* Left Side - Text */}
        <div className="lg:w-[350px] space-y-6 text-left z-10">
          <h2 className="text-3xl md:text-5xl font-bold leading-tight">
            {t("downloadTitle")}
          </h2>
          <p className="text-[#E2E8F0] text-base md:text-sm max-w-md">
            {t("downloadDesc")}
          </p>
          {/* Store Buttons */}
          <div className="flex flex-col md:flex-row gap-4">
            <a
              href="https://play.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-transform duration-300 hover:scale-105"
            >
              <img
                src={PlayStore}
                alt="Google Play"
                className="w-36 lg:w-40 h-auto drop-shadow-md hover:drop-shadow-xl"
              />
            </a>
            <a
              href="https://apps.apple.com"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-transform duration-300 hover:scale-105"
            >
              <img
                src={AppsStore}
                alt="App Store"
                className="w-36 h-auto drop-shadow-md hover:drop-shadow-xl"
              />
            </a>
          </div>
        </div>

        {/* Right Side - Phone Mockup */}
        <div className="relative flex justify-start lg:flex-1 lg:justify-end items-center w-full">
          <img
            src={mobileMockup}
            alt="App Preview"
            className="relative lg:absolute lg:-top-72 lg:-right-10 xl:-right-28 drop-shadow-2xl"
          />
        </div>
      </div>
    </section>
  );
}
