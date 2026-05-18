import { useTranslation, Trans } from "react-i18next";
import SubHeading from "./SubHeading";
import BookButton from "./BookButton";
import PlaneDash from "./PlaneDash";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { FaPlaneDeparture } from "react-icons/fa";
import { motion } from "framer-motion";
import { VscWorkspaceTrusted } from "react-icons/vsc";
import { FaClock, FaStar } from "react-icons/fa6";
import { IoPeople } from "react-icons/io5";
import { asArray } from "@/utils/asArray";

export default function InfoSection({
  containerClassName = "",
  titleKey,
  subtitleKey,
  descriptionKey,
  description2Key,
  buttonKey,
  buttonLink = "/about",
  buttonIcon,
  secondButtonKey,
  secondButtonLink,
  secondButtonIcon,
  imageMain,
  imageSmall,
  points = [],
  stats = [],
  bgColor = "bg-primary-light",
  reverse = false,
  imageMainClassName = "",
  footerKey,
  totalNoOfPoints,
  pointsInsertAfter,
  pointsVariant = "default",
  enableTopParaBorder = false,   
  enableSecondParaBold = false,
}) {
  const { t } = useTranslation();
  const dashRef = useRef(null);
  const isInView = useInView(dashRef, { once: false, margin: "-50px" });
  

  return (
    <section className={`${bgColor} py-12 px-6 md:px-12 lg:px-20 mb-2`}>
      <div className={`max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-20 ${reverse ? "md:flex-row-reverse" : ""} ${containerClassName}`}>
        {/* ---- Left Text Content ---- */}
        <div className="flex-1 text-left">
          {/* Title */}
          {titleKey && <SubHeading className="text-2xl lg:text-4xl font-bold text-black-main mb-6">{t(titleKey)}</SubHeading>}

          {/* Subtitle */}
          {subtitleKey && <p className="italic text-xl font-bold text-gray-600">{t(subtitleKey)}</p>}

          <PlaneDash ref={dashRef} animate={isInView} />

          {/* Description + Optional points (can be inserted in-between) */}
          {descriptionKey &&
            (() => {
              const paras = asArray(t(descriptionKey, { returnObjects: true }));

              const renderPara = (_para, key, index) => (
                <p
                  key={key}
                  className={`
                    text-black-body leading-snug text-lg mb-4 max-w-lg mt-4
                    ${enableTopParaBorder && index === 0 ? "border-l-4 border-primary pl-4 font-semibold" : ""}
                    ${enableSecondParaBold && index === 1 ? "font-semibold text-black-main" : ""}
                  `}
                >
                  <Trans
                    i18nKey={`${descriptionKey}.${index}`}
                    components={{
                      strong: <strong className="font-extrabold text-black-main" />,
                    }}
                  />
                </p>
              );

              const renderPoints = () => {
                if (!points?.length) return null;

                return (
                  <motion.ul
                    className={`${pointsVariant === "circle" ? "mb-6 mt-4 space-y-3" : "mb-8 mt-8 space-y-4"} text-black-body text-md`}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: false, amount: 0.3 }}
                    variants={{
                      visible: {
                        transition: { staggerChildren: 0.15 },
                      },
                    }}
                  >
                    {points.map((point, index) => {
                      if (totalNoOfPoints && index > totalNoOfPoints - 1) return null;

                      const Icon = point.icon || FaPlaneDeparture;

                      const iconNode =
                        pointsVariant === "circle" ? (
                          <span className="w-6 h-6 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center flex-shrink-0">
                            <Icon className="text-primary" size={14} />
                          </span>
                        ) : (
                          <Icon className="text-primary text-xl shrink-0" size={point.size || undefined} />
                        );

                      return (
                        <motion.li
                          key={index}
                          className="flex items-start gap-3 text-black-heading"
                          variants={{
                            hidden: { opacity: 0, x: -16 },
                            visible: { opacity: 1, x: 0 },
                          }}
                          transition={{ duration: 0.45, ease: "easeOut" }}
                        >
                          {pointsVariant === "circle" ? (
                            <>
                              {iconNode}
                              <span className={`${point.descriptionKey && "font-bold"}`}>{t(point.textKey)}</span>
                            </>
                          ) : (
                            <div className="flex flex-col">
                              <div className="flex items-center gap-3">
                                {iconNode}
                                <span className={`${point.descriptionKey && "font-bold"}`}>{t(point.textKey)}</span>
                              </div>
                              {point.descriptionKey && <span className="text-black-body text-sm mt-1 ml-9">{t(point.descriptionKey)}</span>}
                            </div>
                          )}
                        </motion.li>
                      );
                    })}
                  </motion.ul>
                );
              };

              // Default behavior if you didn’t pass pointsInsertAfter
              if (typeof pointsInsertAfter !== "number") {
                return (
                  <>
                    {paras?.map((p, i) => renderPara(p, i, i))}
                    {renderPoints()}
                  </>
                );
              }

              // Insert points after N description items
              const before = paras.slice(0, pointsInsertAfter);
              const after = paras.slice(pointsInsertAfter);

              return (
                <>
                  {before.map((p, i) => renderPara(p, `b-${i}`, i))}
                  {renderPoints()}
                  {after.map((p, i) => renderPara(p, `a-${i}`, i + pointsInsertAfter))}
                </>
              );
            })()}

          {description2Key &&
            asArray(t(description2Key, { returnObjects: true })).map((para, index) => (
              <p key={index} className="text-black-body leading-snug text-lg mb-4 max-w-lg mt-4">
                {para}
              </p>
            ))}

          {/* CTA Footer */}
          {footerKey && <p className="italic text-xl font-bold text-gray-600">{t(footerKey)}</p>}

          {/* CTA Button */}
          <div className="flex flex-wrap gap-4 mt-10">
            {buttonKey && <BookButton text={t(buttonKey)} to={buttonLink} icon={buttonIcon} width="px-6" height="py-3" className="btn-secondary-dark" />}

            {secondButtonKey && (
              <BookButton
                text={t(secondButtonKey)}
                to={secondButtonLink || "#"}
                width="px-6"
                height="py-3"
                icon={secondButtonIcon}
                className="btn-secondary-dark bg-white! text-slate-800! border! border-slate-800!"
              />
            )}
          </div>

          {/* Optional Stats Row */}
          {stats.length > 0 && (
            <div className="mt-8 max-w-lg">
              <div className="flex flex-wrap items-center gap-6 bg-white/55 backdrop-blur-sm border border-white/40 rounded-2xl px-6 py-4">
                {stats.map((s, idx) => (
                  <div key={idx} className="flex flex-col items-center text-center min-w-[90px]">
                    <div className="text-xl mb-1 warning-text">{s.icon}</div>
                    <div className="text-black-main font-extrabold text-lg leading-none">{s.value}</div>
                    <div className="text-xs text-black-body mt-1">{t(s.labelKey)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ---- Right Images ---- */}
        <div className="flex-1 relative flex justify-center md:justify-end items-start">
          {/* Main (big) image */}
          {imageMain && (
            <motion.div
              className="relative w-80 md:w-96 lg:w-md h-72 lg:h-80"
              initial={{ opacity: 0, y: 60, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              viewport={{ once: true, amount: 0.5 }}
            >
              <img src={imageMain} alt="Main showcase visual" className={`w-full h-full object-cover rounded-xl relative z-10 ${imageMainClassName}`} />
              {/* Borders */}
              <div className="absolute -top-2 -left-2 w-[98%] h-[18px] bg-secondary rounded-tr-2xl rounded-tl-2xl z-0"></div>
              <div className="absolute -top-2 -left-2 h-[98%] w-[18px] bg-secondary rounded-bl-2xl rounded-tl-2xl z-0"></div>
            </motion.div>
          )}

          {/* Small overlapping image */}
          {imageSmall && (
            <motion.div
              className="absolute -bottom-10 -left-4 md:-left-10 w-48 md:w-56 lg:w-80 z-10"
              initial={{ opacity: 0, x: -50, rotate: -3 }}
              whileInView={{ opacity: 1, x: 0, rotate: 0 }}
              transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
              viewport={{ once: true, amount: 0.2 }}
            >
              <div className="relative">
                <img src={imageSmall} alt="Secondary showcase visual" className="w-full object-cover rounded-xl h-40 lg:h-56 relative z-10" />
                {/* Borders */}
                <div className="absolute -top-2 -left-2 w-[98%] h-[18px] bg-secondary rounded-tr-2xl rounded-tl-2xl z-0"></div>
                <div className="absolute -top-2 -left-2 h-[98%] w-[18px] bg-secondary rounded-bl-2xl rounded-tl-2xl z-0"></div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
