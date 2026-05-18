import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown } from "lucide-react";
import SubHeading from "./SubHeading";
import { asArray } from "@/utils/asArray";

export default function FAQ({ faqs, titleKey, subtitleKey, translated = false }) {
  const { t, i18n } = useTranslation();
  const [openIndex, setOpenIndex] = useState(null);
  const contentRefs = useRef([]);

  const toggleFAQ = index => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const currentLang = String(i18n?.language || "en");
  const faqItems = asArray(faqs);

  return (
    <section className={`max-w-7xl mx-auto p-4 md:p-16 container ${currentLang === "ar" ? "arabic-font" : " "}`}>
      {titleKey && <SubHeading className="text-2xl md:text-3xl font-bold text-black-main mb-2 ml-2">{t(titleKey)}</SubHeading>}
      {subtitleKey && <p className="text-black-heading mb-6 max-w-3xl">{t(subtitleKey)}</p>}

      <div className="space-y-4">
        {faqItems.map((item, index) => (
          <div key={index} className="border border-gray-200 rounded-xl shadow-sm">
            {/* Question */}
            <button onClick={() => toggleFAQ(index)} className="w-full flex justify-between items-center p-4 text-left">
              <span className="text-black-main text-lg font-semibold">{translated ? item.q : t(item.q)}</span>
              <ChevronDown className={`w-5 h-5 text-primary transform transition-transform duration-300 ${openIndex === index ? "rotate-180" : "rotate-0"}`} />
            </button>

            {/* Answer */}
            <div
              ref={el => (contentRefs.current[index] = el)}
              style={{
                maxHeight: openIndex === index ? contentRefs.current[index]?.scrollHeight + "px" : "0px",
              }}
              className="overflow-hidden transition-max-height duration-500 ease-in-out px-4"
            >
              <div className="text-paragraph py-2">{translated ? item.a : t(item.a)}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
