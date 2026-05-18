import { useTranslation } from "react-i18next";
import { useState } from "react";
import { motion } from "framer-motion";
import { PiPaperPlaneTiltBold } from "react-icons/pi";
import { BsFillTelephoneXFill } from "react-icons/bs";
import { MdEmail } from "react-icons/md";
import { IoLocation } from "react-icons/io5";
import { FaClock } from "react-icons/fa6";
import SubHeading from "../components/SubHeading";

export default function ContactSupport() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    firstName: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const handleChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = e => {
    e.preventDefault();
    if (!formData.firstName || !formData.email || !formData.phone || !formData.subject || !formData.message) {
      alert("Please fill all required fields");
      return;
    }
    alert("Form submitted successfully!");
    setFormData({
      firstName: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    });
  };

  return (
    <section className="max-w-7xl mx-auto m-4 overflow-hidden px-6 lg:px-16 py-12   text-black-body">
      {/* Heading */}
      <div>
        <SubHeading className="text-2xl md:text-3xl font-bold text-black-main mb-2 ml-2">{t("contactSupport.title")}</SubHeading>
        <p className="text-paragraph mb-20 max-w-2xl">{t("contactSupport.subtitle")}</p>

        {/* Top Section */}
        <div className="grid md:grid-cols-2 gap-10 items-start">
          {/* Left Side */}
          <div className="flex flex-col space-y-8">
            {/* Quick Service */}
            <div className="border border-gray-200 rounded-2xl p-6 shadow-sm bg-white flex-1">
              <h3 className="text-lg font-semibold text-black-main mb-4">{t("contactSupport.quickService.title")}</h3>
              <div className="space-y-4">
                <div>
                  <p className="font-medium text-black-heading">{t("contactSupport.quickService.bookingIssues.title")}</p>
                  <p className="text-paragraph text-sm">{t("contactSupport.quickService.bookingIssues.desc")}</p>
                </div>
                <div>
                  <p className="font-medium text-black-heading">{t("contactSupport.quickService.serviceInquiries.title")}</p>
                  <p className="text-paragraph text-sm">{t("contactSupport.quickService.serviceInquiries.desc")}</p>
                </div>
                <div>
                  <p className="font-medium text-black-heading">{t("contactSupport.quickService.corporateAccount.title")}</p>
                  <p className="text-paragraph text-sm">{t("contactSupport.quickService.corporateAccount.desc")}</p>
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="border border-gray-200 rounded-2xl p-6 shadow-sm bg-white flex-1">
              <h3 className="text-lg font-semibold text-black-main mb-4">{t("contactSupport.emergency.title")}</h3>
              <p className="text-paragraph text-sm mb-3">{t("contactSupport.emergency.subtitle")}</p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center space-x-2">
                  <BsFillTelephoneXFill className="w-4 h-4 text-black-main" />
                  <a href="tel:+18007055518" className="hover:text-primary text-black-main">
                    {t("contactSupport.emergency.phone")}
                  </a>
                </li>
                <li className="flex items-center space-x-2">
                  <BsFillTelephoneXFill className="w-4 h-4 text-black-main" />
                  <a href="tel:+12029782003" className="hover:text-primary text-black-main">
                    {t("contactSupport.emergency.phone2")}
                  </a>
                </li>
                <li className="flex items-center space-x-2">
                  <MdEmail className="w-4 h-4 text-black-main" />
                  <a href="mailto:Info@worldwidegreeter.com" className="hover:text-primary text-black-main">
                    Info@worldwidegreeter.com
                  </a>
                </li>
              </ul>
              <p className="text-paragraph text-sm mt-3">{t("contactSupport.emergency.bottom")}</p>
            </div>
          </div>

          {/* Right Side - Form */}
          <div className="bg-transparent flex flex-col">
            <form className="space-y-6 flex-1" onSubmit={handleSubmit}>
              {/* First Name */}
              <div>
                <label className="block text-sm font-medium mb-1">{t("contactSupport.form.firstName")}</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder={t("contactSupport.form.firstName")}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm"
                  required
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium mb-1">{t("contactSupport.form.email")}</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t("contactSupport.form.email")}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm"
                  required
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium mb-1">{t("contactSupport.form.phone")}</label>
                <input
                  type="tel"
                  name="phone"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder={t("contactSupport.form.phone")}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm"
                  required
                />
              </div>

              {/* Subject */}
              <div>
                <label className="block text-sm font-medium mb-1">{t("contactSupport.form.subject")}</label>
                <select
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm appearance-none"
                  required
                >
                  <option value="">{t("contactSupport.form.subject")}</option>
                  <option value="booking">{t("contactSupport.form.subjects.booking")}</option>
                  <option value="service">{t("contactSupport.form.subjects.service")}</option>
                  <option value="corporate">{t("contactSupport.form.subjects.corporate")}</option>
                </select>
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-medium mb-1">{t("contactSupport.form.message")}</label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder={t("contactSupport.form.message")}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm h-32"
                  required
                ></textarea>
              </div>

              {/* Submit */}
              <div className="flex justify-end">
                <button type="submit" className="btn-secondary-dark rounded-full px-6 py-3 text-sm flex items-center space-x-2">
                  <span>{t("contactSupport.form.submit")}</span>
                  <PiPaperPlaneTiltBold className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Bottom Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-12">
          {[
            {
              icon: BsFillTelephoneXFill,
              title: "phone.title",
              subtitle: "+1-800-705-5518",
              isSubtitleTranslated: false,
              desc: "phone.desc",
              link: "tel:+18007055518",
              isDescTranslated: true,
            },
            {
              icon: MdEmail,
              title: "email.title",
              subtitle: "info@worldwidegreeter.com",
              isSubtitleTranslated: false,
              desc: "email.desc",
              link: "mailto:info@worldwidegreeter.com",
              isDescTranslated: true,
            },
            {
              icon: IoLocation,
              title: "headquarters.title",
              subtitle: "7887 E Belleview Ave Suite",
              isSubtitleTranslated: false,
              desc: "headquarters.desc",
              link: "https://www.google.com/maps/@39.6248685,-104.896925,3a,75y,135.89h,90t/data=!3m7!1e1!3m5!1sR__YGSFK3Lr3-3LFR3cmjQ!2e0!6shttps:%2F%2Fstreetviewpixels-pa.googleapis.com%2Fv1%2Fthumbnail%3Fcb_client%3Dmaps_sv.tactile%26w%3D900%26h%3D600%26pitch%3D0%26panoid%3DR__YGSFK3Lr3-3LFR3cmjQ%26yaw%3D135.89!7i16384!8i8192",
            },
            {
              icon: FaClock,
              title: "businessHours.title",
              subtitle: "businessHours.subtitle",
              isSubtitleTranslated: true,
              desc: "businessHours.desc",
              link: "",
              isDescTranslated: true,
            },
          ].map((card, idx) => {
            const Icon = card.icon;
            const subtitle = card.isSubtitleTranslated ? t(`contactSupport.cards.${card.subtitle}`) : card.subtitle;
            const desc = card.isDescTranslated ? t(`contactSupport.cards.${card.desc}`) : card.desc;

            const content = (
              <>
                {/* Icon with circular grey bg */}
                <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                {/* Title */}
                <p className="text-lg font-bold text-black-heading">{t(`contactSupport.cards.${card.title}`)}</p>
                {/* Subtitle */}
                <p className="text-sm font-medium text-black-main mt-1">{subtitle}</p>
                {/* Small description */}
                <p className="text-xs text-paragraph mt-2">{desc}</p>
              </>
            );

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.2 }}
                viewport={{ once: true }}
                className="border border-gray-200 rounded-2xl p-6 text-center shadow-sm bg-white hover:shadow-md transition"
              >
                {card.link ? (
                  <a href={card.link} target="_blank" rel="noopener noreferrer">
                    {content}
                  </a>
                ) : (
                  content
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
