import { useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import Header from "./components/Header";
import CTA from "./components/CTA";
import PhilosophySection from "./components/PhilosophySection";
import DownloadApp from "./components/DownloadApp";
import Footer from "./components/Footer";
import { useEffect } from "react";
import { MainRouter } from "./routes";
import { TidioChatbot } from "@/components/TidioChatbot";

function PageTracker() {
  const location = useLocation();

  useEffect(() => {
    if (window.gtag) {
      window.gtag("event", "page_view", {
        page_path: location.pathname + location.search,
        page_location: window.location.href,
        page_title: document.title,
      });
    }
  }, [location]);

  return null;
}

function ScrollToTopOnRouteChange() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.replace("#", ""));
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function ShowCTA() {
  const { pathname } = useLocation();
  const hideOn = [
    "/reset-password",
    "/forgot-password",
    "/booking",
    "/PrivacyPolicy",
    "/TermsAndConditions",
    "/comingSoon",
    "/login",
    "/register",
    "/dashboard",
    "/concierge-application",
  ];

  const shouldShow = !hideOn.some(path => pathname.startsWith(path));

  return shouldShow ? (
    <>
      <DownloadApp /> 
      <CTA />
    </>
  ) : null;
}

function ShowFooter() {
  const { pathname } = useLocation();
  const hideOn = ["/dashboard"];

  const shouldShow = !hideOn.some(path => pathname.startsWith(path));

  return shouldShow ? <Footer /> : null;
}

function App() {
  const { i18n } = useTranslation();
  const currentLang = i18n.language;
  const { pathname } = useLocation(); 
  const showPhilosophy = pathname === "/services/AccessibleServices";
  const baseKey = "AccessibleServices"; 

  return (
    <>
      {/* PageTracker must be inside Router */}
      <PageTracker />

      <div className={`min-h-screen flex flex-col ${currentLang === "ar" ? "arabic-font" : ""}`}>
        <Header />
        <ScrollToTopOnRouteChange />
        <main className="flex-grow">
          <MainRouter />
        </main>
        <ShowCTA />
        {showPhilosophy && <PhilosophySection baseKey={baseKey} />}
        <TidioChatbot />
        <ShowFooter />
      </div>
    </>
  );
}

export default App;
