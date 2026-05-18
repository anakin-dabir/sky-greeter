import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import planeicon from "../assets/plane2.svg"; 

export default function PlaneDash({
  iconSize = "w-8 h-8",
  dashSizes = ["small","middle","middle","middle","middle","middle","middle","middle","small"],
  gap = "gap-2"
}) {
  const dashRef = useRef(null);
  const isInView = useInView(dashRef, { once: false, margin: "-50px" });

  return (
    <div className="flex items-center">
      {/* Plane icon with floating animation */}
      <motion.span
        className="relative z-10 text-primary text-xl mr-2"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <img
          src={planeicon}
          alt="Plane icon"
          className={`${iconSize} object-contain`}
        />
      </motion.span>

      {/* Dashes with staggered animation */}
      <div ref={dashRef} className={`custom-dash flex ${gap}`}>
        {dashSizes.map((size, index) => (
          <motion.span
            key={index}
            className={`${size} bg-primary`}
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : { opacity: 0 }}
            transition={{
              delay: index * 0.2,
              duration: 0.3,
              ease: "linear",
              repeat: isInView ? Infinity : 0,
              repeatType: "loop",
              repeatDelay: (dashSizes.length - index) * 0.2,
            }}
          />
        ))}
      </div>
    </div>
  );
}
