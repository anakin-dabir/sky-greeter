import { useTranslation } from "react-i18next";
import { IoMdCheckboxOutline } from "react-icons/io";
import { FaCheck } from "react-icons/fa6";
import { useState } from "react";
import SubHeading from "../components/SubHeading";

export default function CTA() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setError(t("cta.errorRequired"));
      setSubmitted(false);
      return;
    }

    // Success
    setError("");
    setSubmitted(true);
    setEmail(""); 

    setTimeout(() => setSubmitted(false), 2000);
  };

  return (
    <section className="w-full px-4 py-12">
      <div className="max-w-5xl 2xl:max-w-6xl mx-auto bg-primary-light rounded-2xl p-8 md:p-12 text-center shadow-sm">
        {/* Offer text */}
        <p className="text-primary italic text-sm md:text-base font-medium mb-2">
          {t("cta.offer")}
        </p>

        {/* Main Heading */}
        <SubHeading className="text-black-main font-bold text-3xl md:text-4xl mb-4">
          {t("cta.heading")}
        </SubHeading>

        {/* Description */}
        <p className="text-black-heading leading-tight md:text-lg max-w-2xl mx-auto mb-8">
          {t("cta.description")}
        </p>

        {/* Email Form */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center justify-end sm:justify-center w-full max-w-xl mx-auto"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("cta.placeholder")}
            className="flex-1 border border-gray-300 rounded-l-2xl px-4 py-3 text-base focus:outline-none min-w-0"
          />
          <button
            type="submit"
            className="bg-secondary hover:bg-secondary-dark text-white flex items-center justify-center gap-2 px-6 py-3 font-medium rounded-r-2xl transition-colors whitespace-nowrap"
          >
            <IoMdCheckboxOutline size={20} />
            {t("cta.submit")}
          </button>
        </form>

        {/* Error or Success message */}
        {error && <p className="mt-2 text-red-500 text-sm">{error}</p>}
        {submitted && !error && (
          <p className="mt-2 text-green-600 text-sm">{t("cta.success")}</p>
        )}

        {/* Features */}
        <div className="flex flex-col items-start sm:flex-row sm:items-center sm:justify-center gap-4 mt-8 text-sm text-black-body font-medium">
          <Feature text={t("cta.feature1")} />
          <Feature text={t("cta.feature2")} />
          <Feature text={t("cta.feature3")} />
        </div>
      </div>
    </section>
  );
}

function Feature({ text }) {
  return (
    <div className="flex items-center gap-2">
      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-white">
        <FaCheck size={12} />
      </span>
      <span>{text}</span>
    </div>
  );
}
