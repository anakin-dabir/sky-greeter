import { useTranslation } from "react-i18next";
import SubHeading from "./SubHeading";
import PlaneDash from "./PlaneDash";
import { useInView } from "framer-motion";
import { useRef } from "react";

const airlineData = [
  { name: "Aer Lingus", phone: "(800) 474-7424", baggage: [{ num: "(855) 567-8224" }, { label: "or", num: "(310) 881-3405" }], url: "https://www.aerlingus.com" },
  { name: "Aeromexico", phone: "(800) 247-6639", baggage: [{ num: "(720) 965-5481" }], url: "https://www.aeromexico.com" },
  { name: "Air Canada", phone: "(800) 247-2262", baggage: [{ num: "(888) 689-2247" }], url: "https://www.aircanada.com" },
  { name: "Air France", phone: "(800) 237-2747", baggage: [{ num: "(800) 237-2747" }], url: "https://www.airfrance.com" },
  { name: "Alaska Airlines", phone: "(800) 252-7522", baggage: [{ num: "(877) 815-8253" }, { label: "DEN:", num: "(303) 957-3613" }], url: "https://www.alaskaair.com" },
  { name: "Allegiant", phone: "(702) 505-8888", baggage: [{ num: "(702) 505-8888" }], url: "https://www.allegiantair.com" },
  { name: "American Airlines", phone: "(800) 433-7300", baggage: [{ num: "(800) 433-7300" }], url: "https://www.aa.com" },
  { name: "Breeze Airways", phone: "(501) 273-3931", baggage: [{ num: "(877) 628-7020" }, { label: "Text:", num: "(501) 273-3931" }], url: "https://www.flybreeze.com" },
  { name: "British Airways", phone: "(800) AIRWAYS", baggage: [{ num: "(800) 828-8144" }], url: "https://www.britishairways.com" },
  { name: "Cayman Airways", phone: "(800) 422-9626", baggage: [{ num: "(800) 422-9626" }, { label: "Customer Service:", num: "(305) 266-4141" }], url: "https://www.caymanairways.com" },
  { name: "Contour Airlines", phone: "(888) 332-6686", baggage: [{ num: "(888) 332-6686" }], url: "https://www.contourairlines.com" },
  { name: "Copa Airlines", phone: "(800) 359-2672", baggage: [{ num: "(786) 840-2672" }], url: "https://www.copaair.com" },
  { name: "Delta Air Lines", phone: "(800) 221-1212", baggage: [{ num: "(800) 325-8224" }], url: "https://www.delta.com" },
  { name: "Denver Air Connection", phone: "(855) 235-9322", baggage: [{ num: "(720) 496-9542" }], url: "https://www.denverairconnection.com" },
  { name: "Edelweiss", phone: "(669) 272-1225", baggage: [{ num: "(669) 272-1225" }], url: "https://www.flyedelweiss.com" },
  { name: "Frontier Airlines", phone: "(801) 401-9000", baggage: [{ num: "(303) 348-1036" }, { label: "Central Office:", num: "(404) 500-3977" }], url: "https://www.flyfrontier.com" },
  { name: "Icelandair", phone: "(800) 223-5500", baggage: [{ num: "(800) 223-5500" }], url: "https://www.icelandair.com" },
  { name: "JetBlue Airways", phone: "(800) 538-2583", baggage: [{ num: "(800) 538-2583" }], url: "https://www.jetblue.com" },
  { name: "Lufthansa", phone: "(800) 645-3880", baggage: [{ num: "(877) 234-3449" }], url: "https://www.lufthansa.com" },
  { name: "Southwest Airlines", phone: "(800) 435-9792", baggage: [{ num: "(303) 214-2332" }, { label: "Central Office", num: "(888) 202-1024" }], url: "https://www.southwest.com" },
  { name: "Sun Country Airlines", phone: "(651) 905-2737", baggage: [{ num: "(651) 905-2737" }], url: "https://www.suncountry.com" },
  { name: "Turkish Airlines", phone: "(800) 874-8875", baggage: [{ num: "(800) 874-8875" }], url: "https://www.turkishairlines.com" },
  { name: "United Airlines", phone: "(800) 864-8331", baggage: [{ num: "(800) 335-2247" }], url: "https://www.united.com" },
  { name: "United Viva Aerobus", phone: "(866) 359-8482", baggage: [{ num: "+52 8182150196" }], url: "https://www.vivaaerobus.com" },
  { name: "Volaris", phone: "(855) 865-2747", baggage: [{ num: "(855) 865-2747" }], url: "https://www.volaris.com" },
  { name: "WestJet", phone: "(888) 937-8538", baggage: [{ num: "(888) 937-8538" }], url: "https://www.westjet.com" },
];

export default function AccessibleWheelchair({
  containerClassName = "",
  titleKey,
  subtitleKey,
  descriptionKey, 
  miniTitleKey,   
  miniSubtitleKey 
}) {
  const { t } = useTranslation();
  const dashRef = useRef(null);
  const isInView = useInView(dashRef, { once: false, margin: "-50px" });
  const formatHref = (val) => {
    if (val === "(800) AIRWAYS") return "tel:18002479297";
    return `tel:${val.replace(/[^0-9+]/g, "")}`;
  };

  return (
    <section id="wheelchair-assistance" className={`bg-primary-light py-12 px-6 md:px-12 lg:px-20 mb-2`}>
      <div className={`max-w-7xl mx-auto flex flex-col items-center gap-6 ${containerClassName}`}>

        {/* Plane Dash at top */}
        <PlaneDash ref={dashRef} animate={isInView} />

        {/* Title */}
        {titleKey && (
          <SubHeading className="text-2xl lg:text-4xl font-bold text-black-main text-center">
            {t(titleKey)}
          </SubHeading>
        )}

        {/* Subtitle */}
        {subtitleKey && (
          <p className="text-base text-gray-700 text-center -mt-2">
            {t(subtitleKey)}
          </p>
        )}

        {/* Mini Description */}
        {descriptionKey && (
          <p className="text-xl font-semibold text-gray-600 text-center">
            {t(descriptionKey)}
          </p>
        )}

        {/* Mini Heading + Mini Subheading  */}
        {(miniTitleKey || miniSubtitleKey) && (
          <div className="w-full justify-start items-start gap-2 mt-6 text-left">
            {miniTitleKey && (
              <h4 className="text-lg font-bold text-black-main">
                {t(miniTitleKey)}
              </h4>
            )}
            {miniSubtitleKey && (
              <p className="text-gray-700">
                {t(miniSubtitleKey)}
              </p>
            )}
          </div>
        )}

        {/* Table */}
        <div className="w-full mt-4 overflow-hidden rounded-2xl border-x border-b border-[#cfe6f9] font-sans">
            <table className="w-full text-center border-collapse ">
                <thead>
                <tr className="bg-primary text-black">
                    <th className="py-4 px-4 font-semibold text-lg w-1/3">Airline</th>
                    <th className="py-4 px-4 font-semibold text-lg w-1/3 border-x border-white/20">Contact Phone Number</th>
                    <th className="py-4 px-4 font-semibold text-lg w-1/3">Baggage</th>
                </tr>
                </thead>
                <tbody className="">
                {airlineData.map((airline, index) => (
                    <tr key={index} className="border-t border-[#cfe6f9] hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-2 border-r border-[#cfe6f9]">
                        <a href={airline.url} target="_blank" rel="noreferrer" className="underline decoration-black underline-offset-4 hover:text-primary">
                        {airline.name}
                        </a>
                    </td>
                    <td className="py-4 px-2 border-r border-[#cfe6f9]">
                        <a href={formatHref(airline.phone)} className="underline decoration-black underline-offset-4 hover:text-primary">
                        {airline.phone}
                        </a>
                    </td>
                    <td className="py-4 px-2">
                        <div className="flex flex-col items-center justify-center leading-tight">
                        {airline.baggage.map((item, i) => (
                            <div key={i} className="flex flex-col items-center">
                            {item.label && <span className="text-gray-800 text-[13px]">{item.label}</span>}
                            <a href={formatHref(item.num)} className="underline decoration-black underline-offset-4 hover:text-primary">
                                {item.num}
                            </a>
                            </div>
                        ))}
                        </div>
                    </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
      </div>
    </section>
  );
}
