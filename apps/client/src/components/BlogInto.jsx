import { useTranslation } from "react-i18next";
import { IoMdCheckboxOutline } from "react-icons/io";
import { useState } from "react";

export default function BlogIntro() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setError(t("blog.intro.errorRequired"));
      setSubmitted(false);
      return;
    }

    setError("");
    setSubmitted(true);
    setEmail("");

    setTimeout(() => setSubmitted(false), 2000);
  };

  return (
    <section className="w-full px-4 py-16 bg-white">
      <div className="max-w-5xl mx-auto text-center">
        {/* Label (Inter) */}
        <p className="font-inter font-semibold text-primary text-md mb-3">
          {t("blog.intro.label")}
        </p>

        {/* Heading (DM Sans) */}
        <h2 className="
              text-black-main font-semibold 
            text-2xl leading-[32px]      /* mobile */
            sm:text-3xl sm:leading-[40px] /* small tablets */
            md:text-[36px] md:leading-[60px] /* desktop */
            tracking-[-0.02em] mb-4
            ">
            {t("blog.intro.heading")} 
       </h2>


        {/* Description (Inter) */}
        <p className="font-inter text-black-heading text-base md:text-[20px] leading-[145%] max-w-3xl mx-auto mb-8">
          {t("blog.intro.description")}
        </p>

        {/* Email Form */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center justify-center w-full max-w-xl mx-auto"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("blog.intro.placeholder")}
            className="font-inter flex-1 border border-gray-300 rounded-l-2xl px-4 py-3 text-base focus:outline-none min-w-0"
          />
          <button
            type="submit"
            className="  bg-secondary hover:bg-secondary-dark text-white flex items-center justify-center gap-2 px-6 py-3 font-semibold rounded-r-2xl transition-colors whitespace-nowrap"
          >
            <IoMdCheckboxOutline size={20} />
            {t("blog.intro.submit")}
          </button>
        </form>

        {/* Error or Success message */}
        {error && <p className="mt-2 text-red-500 text-sm font-inter">{error}</p>}
        {submitted && !error && (
          <p className="mt-2 text-green-600 text-sm font-inter">
            {t("blog.intro.success")}
          </p>
        )}

        {/* Privacy Note (Inter) */}
        <p className="mt-4 text-sm text-gray-500 font-inter">
          {t("blog.intro.privacyNote")}{" "}
          <a href="/privacyPolicy" className="underline text-[#001A24]">
            {t("blog.intro.privacyLink")}
          </a>
          .
        </p>
      </div>
    </section>
  );
}
