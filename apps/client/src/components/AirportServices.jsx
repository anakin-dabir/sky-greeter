import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import SubHeading from "./SubHeading";
import PlaneDash from "./PlaneDash";
import { SiTicktick } from "react-icons/si";
import { Link } from "react-router";
import { asArray } from "@/utils/asArray";

// ✅ TEMP: reusing existing images so build doesn't break.
// Replace these with the real Figma images whenever you add them.
import ArrivalImg from "../assets/arrival.png";
import DepartureImg from "../assets/departure.png";
import ConnectionImg from "../assets/connection.png";
import CurbsideImg from "../assets/curbside.png";
import CoordinatedGroundImg from "../assets/transportation.png";

// OLD imports kept (optional) — if you want to fully remove them later, delete.
// import MeetAndAsssit from "../assets/about/QoS2.webp";
// import TravelAccessories from "../assets/TravelAccessories/TravelAccessoriesService.webp";
import VIPLounge from "../assets/VIPLounge/VIPLoungeService.webp";
import FastTrack from "../assets/FastTrack/FastTrackTime1.webp";
// import Luggage from "../assets/LuggageService/Luggage3.webp";
// import GroundTransport from "../assets/GroundTransportation/GroundTransportationService.webp";
// import FlightConnection from "../assets/FlightConnection/FlightConnectionService.webp";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

export default function AirportServices() {
  const { t } = useTranslation();

  const services = [
    // ✅ NEW (Figma)
    { key: "arrival", img: ArrivalImg, buttonHref: "/services/arrival" },
    { key: "departure", img: DepartureImg, buttonHref: "/services/departure" },
    { key: "connection", img: ConnectionImg, buttonHref: "/services/FlightConnection" },
    { key: "fast_track", img: FastTrack, buttonHref: "/services/FastTrack" },
    { key: "vip_lounge", img: VIPLounge, buttonHref: "/services/VIPLounge" },
    { key: "coordinated_ground_transportation", img: CoordinatedGroundImg, buttonHref: "/services/GroundTransportation" },
    { key: "curbside_assistance", img: CurbsideImg, buttonHref: "/services/curbsideCoordination" },

    // ❌ OLD (commented out)
    // { key: "meet_assist", img: MeetAndAsssit, buttonHref: "/services/MeetAndAssist" },
    // { key: "travel_accessories", img: TravelAccessories, buttonHref: "/services/TravelAccessories" },
    // { key: "luggage_services", img: Luggage, buttonHref: "/services/LuggageService" },
    // { key: "ground_transport", img: GroundTransport, buttonHref: "/services/GroundTransportation" },
    // { key: "flight_connections", img: FlightConnection, buttonHref: "/services/FlightConnection" },
  ];

  return (
    <section className="py-12 px-6 md:px-12 lg:px-20 mb-6">
      <div className="max-w-7xl mx-auto">
        <PlaneDash />

        <SubHeading className="text-2xl lg:text-4xl font-bold text-black-main">
          {t("airport_services.title")}
        </SubHeading>

        <h2 className="text-black-heading text-lg mt-3 -ml-3">
          {t("airport_services.subtitle")}
        </h2>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10"
        >
          {services.map(({ key, img, buttonHref }) => (
            <motion.div
              key={key}
              variants={cardVariants}
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="relative group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl
           h-[28rem] w-full mx-auto max-w-[26rem] sm:max-w-none"

            >
              <motion.img
                src={img}
                alt={t(`airport_services.${key}.title`)}
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
              />

              <div
                className="absolute inset-0"
                style={{ backgroundImage: "var(--gradient-card)" }}
              />

              <div className="absolute inset-0 flex flex-col justify-end p-4">
                <h3 className="text-white text-lg leading-snug font-semibold">
                  {t(`airport_services.${key}.title`)}
                </h3>

                <p className="text-primary-light text-sm mt-2 leading-snug">
                  {t(`airport_services.${key}.desc`)}
                </p>

                <div className="mt-4 flex justify-between items-end">
                  <ul className="text-primary-light text-sm space-y-2">
                    {asArray(t(`airport_services.${key}.features`, { returnObjects: true })).map(
                      (feature, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <SiTicktick className="w-4 h-4 warning-text" />
                          {feature}
                        </li>
                      )
                    )}
                  </ul>

                  <Link to={buttonHref}>
                    <button className="ml-4 px-4 py-2 text-sm font-medium rounded-full btn-primary shrink-0">
                      {t("airport_services.button")}
                    </button>
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
