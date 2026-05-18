import { useTranslation } from "react-i18next";
import HeroHeading from "./HeroHeading";

export default function Hero2({
  titleKey,       // required translation key for title
  subHeadingKey,  // optional translation key for subtitle
  bgImage,        // required background image
  children,       // optional extra content
}) {
  const { t } = useTranslation();

  if (!bgImage) {
    console.warn("Hero component: 'bgImage' is required!");
  }

  return (
    <section
      className="relative w-full flex items-center justify-center overflow-hidden mb-5 min-h-[40vh] sm:min-h-[70vh]"
      style={{
        backgroundImage: `var(--gradient-hero2), url(${bgImage})`,
        backgroundSize: "cover",
        backgroundPosition: "top center",
      }}
    >
      <div className="container mx-auto px-6 lg:px-16 2xl:px-32 flex flex-col items-center justify-center text-center">
        {/* Text Content */}
        <div className="max-w-7xl text-white mt-20  ">
          {titleKey && (
            <span className="text-3xl sm:text-4xl lg:text-6xl font-extrabold mb-6 lg:leading-[4rem]">
              <HeroHeading>{t(titleKey)}</HeroHeading>
            </span>
          )}

          {subHeadingKey && (
            <p className="text-base sm:text-xl text-gray-200 mb-8">
              {t(subHeadingKey)}
            </p>
          )}

          {/* Any extra content passed as children */}
          {children}
        </div>
      </div>
    </section>
  );
}
