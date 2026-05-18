import { motion } from "framer-motion";

export default function HeroHeading({ children }) {
  const letters = Array.from(children);

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.04,
      },
    },
  };

  const child = {
    hidden: { opacity: 0, y: 20, textShadow: "0 0 0px #00ffff" },
    visible: {
      opacity: 1,
      y: 0,
      textShadow: [
        "0 0 0px #00ffff",
        "0 0 10px #00ffff",
        "0 0 20px #00ffff",
        "0 0 10px #00ffff",
        "0 0 0px #00ffff",
      ],
      transition: {
        duration: 1,
        ease: "easeOut",
      },
    },
  };

  return (
    <motion.h1
      key={children}
      variants={container}
      initial="hidden"
      animate="visible" 
      className="mb-5"
    >
      {letters.map((char, index) => (
        <motion.span key={index} variants={child}>
          {char}
        </motion.span>
      ))}
    </motion.h1>
  );
}
