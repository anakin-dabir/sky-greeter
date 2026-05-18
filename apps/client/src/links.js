// ---------- ENVIRONMENT CHECK -------------
const isProduction = false;

// ---------- CENTRALIZED LINKS -------------
export const links = {
  login: isProduction ? "/comingSoon" : "/login",
  register: isProduction ? "/comingSoon" : "/register",
  booking: isProduction ? "/comingSoon" : "/booking",
  terms: isProduction ? "/comingSoon" : "/TermsAndConditions",
  faqs: isProduction ? "/comingSoon" : "/faqs",
  services: isProduction ? "/comingSoon" : "/services",
  testimonials: isProduction ? "/comingSoon" : "/Testimonials",
  howWorks: isProduction ? "/comingSoon" : "/howItWorks",
  about: isProduction ? "/comingSoon" : "/about",
};
// ------------------------------------------
