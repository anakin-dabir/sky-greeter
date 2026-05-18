import { motion } from "framer-motion";
import { useState, useEffect } from "react";

export default function Steps({
  steps = [],        //points data id and text stuff
  heading = "",      //optional
  subtitle = "",     //will be optional
  showDash = false,  //means the plane one floating
  DashComponent = null, //any compoent like plane or smthng
  bgColor = "bg-primary-light"
}) {
  const [isMobile, setIsMobile] = useState(false);
  const [isVeryLarge, setIsVeryLarge] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768); 
      setIsVeryLarge(window.innerWidth >= 1536); 
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // number of dashes
  const dashCountDesktop = steps.length === 3 ? 24 : steps.length === 4 ? 12 : 16;
  const dashCountMobile  = steps.length === 3 ? 8  : steps.length === 4 ? 6  : 10;
  const dashCountXL      = steps.length === 3 ? 32 : steps.length === 4 ? 16 : 24;
  const dashCount = isMobile ? dashCountMobile : isVeryLarge ? dashCountXL : dashCountDesktop;

  // line position
  let lineLeft = "lg:left-[70%]";
  if (steps.length === 3) lineLeft = "lg:left-[70%]";
  else if (steps.length === 5) lineLeft = "lg:left-[75%]";

  // icon delay
  const delayMultiplier = isMobile ? 1.2 : isVeryLarge ? 1.6 : 1.5;

  return (
    <section className={`${bgColor} w-full py-16 px-6 md:px-12 lg:px-20 relative mb-5`}>
      <div className="max-w-7xl mx-auto text-center">
        {/* Plane dash */}
        {showDash && DashComponent && (
          <div className="flex justify-center items-center mb-6">
            <DashComponent />
          </div>
        )}

        {/* headings and subheadings (they gtta be optional) */}
        {heading && <h2 className="text-4xl font-bold max-w-5xl mx-auto mt-2">{heading}</h2>}
        {subtitle && <p className="text-base md:text-lg text-paragraph mb-12 mt-4">{subtitle}</p>}

        {/* steps */}
        <div className="relative flex flex-col lg:flex-row justify-center lg:justify-between items-center lg:items-start">
          {steps.map((step, index) => {
            const iconDelay = index * delayMultiplier;
            const lineDelay = iconDelay + 0.6;

            //  per-dash delay
            const perDashDelay = 0.3 / dashCount;

            return (
              <div key={step.id} className="relative flex flex-col items-center text-center mb-12 lg:mb-0">
                {/* ICON */}
                <motion.div
                  initial={{ opacity: 0, y: 30, scale: 0.8, boxShadow: "0px 0px 5px rgba(0,0,0,0.2)" }}
                  whileInView={{ opacity: 1, y: 0, scale: 1, boxShadow: "0px 0px 20px var(--color-primary)" }}
                  viewport={{ once: true }}
                  transition={{
                    opacity: { duration: 0.6, delay: iconDelay },
                    y: { duration: 0.6, delay: iconDelay },
                    scale: { duration: 0.6, delay: iconDelay },
                    boxShadow: { duration: 0.6, delay: iconDelay, repeat: 1, repeatType: "reverse" }
                  }}
                  className="relative z-10 mb-6 w-16 h-16 flex items-center justify-center rounded-full bg-white"
                >
                  <span className="text-2xl">{step.icon}</span>
                  <span className="absolute -top-2 -left-2 bg-primary   text-white rounded-full w-7 h-7 flex items-center justify-center text-sm">
                    {step.id}
                  </span>
                </motion.div>

                {/* title and desc of points */}
                <motion.div
                  className="max-w-xs lg:max-w-[250px]"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: iconDelay + 0.2, duration: 0.6 }}
                >
                  <h3 className="text-lg font-bold text-secondary mb-2">{step.title}</h3>
                  <p className="text-sm text-black-body">{step.description}</p>
                </motion.div>

                {/* connection lines */}
                {index < steps.length - 1 && (
                  <div className={`flex flex-col lg:flex-row items-center mt-6 lg:mt-0 lg:absolute lg:top-7 ${lineLeft}`}>
                    <motion.div
                      className="w-3 h-3 rounded-full bg-black"
                      initial={{ scale: 0, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: lineDelay, duration: 0.3 }}
                    />

                    <div className="flex flex-col lg:flex-row mx-2 space-y-1 lg:space-y-0 lg:space-x-1">
                      {Array.from({ length: dashCount }).map((_, dashIndex) => (
                        <motion.div
                          key={dashIndex}
                          className="w-0.5 h-2 lg:w-2 lg:h-0.5 bg-gray-300"
                          initial={{ opacity: 0 }}
                          whileInView={{ opacity: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: lineDelay + dashIndex * perDashDelay }}
                        />
                      ))}
                    </div>

                    <motion.div
                      className="w-3 h-3 rounded-full bg-primary"
                      initial={{ scale: 0, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: lineDelay + 0.7, duration: 0.3 }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
