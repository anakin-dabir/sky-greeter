import { motion } from "framer-motion";

export default function SubHeading({ children, className }) {
  const isArabic = /[\u0600-\u06FF]/.test(children);

  return (
    <motion.h2
      className={className}
      initial={{ 
        opacity: 0, 
        y: 20, 
        scale: 0.95, 
        textShadow: "0 0 0px #00ffff" 
      }}
      whileInView={{ 
        opacity: 1, 
        y: 0, 
        scale: 1.02,
        textShadow: [
          "0 0 0px var(--color-primary)",
          "0 0 4px var(--color-primary)",
          "0 0 8px var(--color-primary)",
          "0 0 4px var(--color-primary)",
          "0 0 0px var(--color-primary)",
        ],
      }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ 
        duration: 0.8, 
        ease: [0.15, 0.1, 0.15, 1], 
        y: { type: "spring", stiffness: 100, damping: 12 },
        scale: { type: "spring", stiffness: 120, damping: 14 },
        textShadow: { duration: 0.8 },
      }}
      style={{ willChange: "transform, opacity, textShadow" }}
    >
      {children}
    </motion.h2>
  );
}
