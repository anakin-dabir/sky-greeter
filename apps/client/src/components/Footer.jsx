import { useTranslation } from "react-i18next";
import { BsFillTelephoneXFill } from "react-icons/bs";
import { HiMail } from "react-icons/hi";
import { ImLocation2 } from "react-icons/im";
import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube } from "react-icons/fa";
import { FaLinkedin } from "react-icons/fa6";
import { NavLink } from "react-router";
import logo from "../assets/logoDark2.png";
import { links } from "../links";
import { SERVICE_TYPES } from "@config"

export default function Footer() {
  const socials = [
    { Icon: FaFacebookF, link: "https://www.facebook.com/share/1BdwDvZCrn/?mibextid=wwXIfr" },
    { Icon: FaLinkedin, link: "https://linkedin.com" },
    { Icon: FaTwitter, link: "https://twitter.com" },
    { Icon: FaYoutube, link: "https://youtube.com" },
    { Icon: FaInstagram, link: "https://www.instagram.com/worldwidegreeter?igsh=MWwxeXk0bjdpeW9oaQ%3D%3D" },
  ];

  const { t } = useTranslation();

  return (
    <footer className="relative   overflow-hidden">
      {/* Top Section: Logo + Contact + Links */}
      <div className="bg-secondary-dark text-gray-300 px-6 md:px-24 py-16">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr] gap-10 md:gap-20">

          {/* Column 1: Logo and Contact */}
          <div className="space-y-4 lg:pr-24">
            <div className="flex items-center mb-5">
              <img src={logo} alt="Worldwide Greeter" className="h-8 w-auto mr-2" />
            </div>
            <h4 className="text-white font-medium text-lg">{t("footer.contact")}</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-3">
                <span className="text-primary text-lg w-5 h-5 flex items-center justify-center">
                  <BsFillTelephoneXFill />
                </span>
                <a href="tel:+18007055518" className="whitespace-nowrap hover:text-white">
                  {t("footer.toll")}: 800 705 5518
                </a>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-primary text-lg w-5 h-5 flex items-center justify-center">
                  <BsFillTelephoneXFill />
                </span>
                <a href="tel:+12029782003" className="whitespace-nowrap hover:text-white">
                  {t("footer.assistance")}: 202 978 2003
                </a>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-primary text-lg w-5 h-5 flex items-center justify-center">
                  <HiMail />
                </span>
                <a href="mailto:Info@worldwidegreeter.com" className="whitespace-nowrap hover:text-white">
                  Info@worldwidegreeter.com
                </a>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary text-lg w-5 h-5 flex items-center justify-center">
                  <ImLocation2 />
                </span>
                <a
                  href="https://www.google.com/maps/@39.6248685,-104.896925,3a,75y,135.89h,90t/data=!3m7!1e1!3m5!1sR__YGSFK3Lr3-3LFR3cmjQ!2e0!6shttps:%2F%2Fstreetviewpixels-pa.googleapis.com%2Fv1%2Fthumbnail%3Fcb_client%3Dmaps_sv.tactile%26w%3D900%26h%3D600%26pitch%3D0%26panoid%3DR__YGSFK3Lr3-3LFR3cmjQ%26yaw%3D135.89!7i16384!8i8192"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="leading-snug lg:whitespace-nowrap hover:text-white"
                >
                  7887 E Belleview Ave, Suite 1100, Denver CO 80111
                </a>

              </li>
            </ul>
          </div>

          {/* Column 2: Company Links */}
          <div className="space-y-4">
            <h4 className="text-white font-medium mb-4">{t("footer.company")}</h4>
            <ul className="space-y-3 text-sm text-secondary-light-active pl-2">
              <li>
                <NavLink to="/about" className={({ isActive }) => (isActive ? "text-primary font-medium" : "hover:text-white")}>
                  {t("footer.aboutUs")}
                </NavLink>
              </li>

              <li>
                <NavLink to={links.booking} className={({ isActive }) => (isActive ? "text-primary font-medium" : "hover:text-white")}>
                  {t("footer.bookService")}
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/CarServicePartner"
                  className={({ isActive }) =>
                    isActive ? "text-primary font-medium" : "hover:text-white"
                  }
                >
                  {t("footer.CarServicePartners")}
                </NavLink>
              </li>

              {/* <li>
                <NavLink
                  to="/concierge-application"
                  className="hover:text-white"
                >
                  Register as Concierge
                </NavLink>
              </li> */}
            </ul>
          </div>


          {/* Column 3: Discover Services */}
          <div className="space-y-4">
            <h4 className="text-white font-medium mb-4">{t("footer.discoverServices")}</h4>
            <ul className="space-y-3 text-sm text-secondary-light-active pl-2">
              {Object.keys(SERVICE_TYPES).map((key, idx) => (
                <li key={idx}>
                  <NavLink to={`/services/${key}`} className={({ isActive }) => (isActive ? "text-primary font-medium" : "hover:text-white")}>
                    {t(`services.${key}`)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Help */}
          <div className="space-y-4">
            <h4 className="text-white font-medium mb-4">{t("footer.help")}</h4>
            <ul className="space-y-3 text-sm text-secondary-light-active pl-2">
              <li>
                <NavLink to={links.faqs} className={({ isActive }) => (isActive ? "text-primary font-medium" : "hover:text-white")}>
                  {t("footer.faqs")}
                </NavLink>
              </li>
              <li>
                <NavLink to="/contact" className={({ isActive }) => (isActive ? "text-primary font-medium" : "hover:text-white")}>
                  {t("footer.contactUs")}
                </NavLink>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Social, Terms, Rights */}
      <div className="bg-secondary-dark-2">
        <div className="max-w-7xl mx-auto px-6 md:px-28 py-6 w-full">
          {/* Desktop Layout */}
          <div className="hidden md:flex flex-row justify-between items-center text-sm text-gray-400">
            {/* Left: Text and Links */}
            <div className="flex flex-row items-center gap-8">
              <p>© 2026 Worldwide Greeter. {t("footer.rights")}</p>
              <div className="flex items-center gap-4 text-secondary-light-active">
                <NavLink to={links.terms} className={({ isActive }) => (isActive ? "text-primary font-medium" : "hover:text-white")}>
                  {t("footer.terms")}
                </NavLink>
                <span className="border-l border-gray-500 h-4"></span>
                <NavLink to="/PrivacyPolicy" className={({ isActive }) => (isActive ? "text-primary font-medium" : "hover:text-white")}>
                  {t("footer.privacy")}
                </NavLink>
              </div>
            </div>

            {/* Right: Social Icons */}
            <div className="flex gap-4">
              {socials.map(({ Icon, link }, idx) => (
                <a
                  key={idx}
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 flex items-center justify-center rounded-full border border-secondary text-secondary-light-active hover:text-white hover:border-white transition"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Mobile Layout */}
          <div className="flex flex-col md:hidden text-center text-sm text-gray-400 gap-4">
            {/* Social Icons First */}
            <div className="flex justify-center gap-4">
              {socials.map(({ Icon, link }, idx) => (
                <a
                  key={idx}
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 flex items-center justify-center rounded-full border border-secondary text-secondary-light-active hover:text-white hover:border-white transition"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
            {/* Terms / Privacy */}
            <div className="flex justify-center items-center gap-4 text-secondary-light-active">
              <NavLink to="/TermsAndConditions" className={({ isActive }) => (isActive ? "text-primary font-medium" : "hover:text-white")}>
                {t("footer.terms")}
              </NavLink>
              <span className="border-l border-gray-500 h-4"></span>
              <NavLink to="/PrivacyPolicy" className={({ isActive }) => (isActive ? "text-primary font-medium" : "hover:text-white")}>
                {t("footer.privacy")}
              </NavLink>
            </div>

            {/* Rights Reserved */}
            <p>© 2026 Worldwide Greeter. {t("footer.rights")}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
