
import { motion, useAnimation } from "framer-motion";
import { Plane } from "lucide-react";
import { useNavigate } from "react-router";
import { links } from "../links";

export default function BookButton({
  text = "Book Now",   
  to = links.booking,     
  width = "px-6 lg:px-14", 
  height = "py-3",     
  className = "",      
  icon: IconProp,
}) {
  const navigate = useNavigate();
  const controls = useAnimation();

  const handleClick = async () => {
    if (!IconProp) {
    await controls.start({
      x: 300,
      y: -200,
      rotate: 20,
      opacity: 0,
      transition: { duration: 0.8, ease: "easeInOut" },
    });
  }
    navigate(to);
  };
  const IconToRender = IconProp || Plane;
  return (
    <button
      onClick={handleClick}
      className={`btn-primary font-medium ${width} ${height} rounded-full flex items-center gap-2 ${className}`}
    >
      {text}
      <motion.div animate={controls}>
        <IconToRender size={18} />
      </motion.div>
    </button>
  );
}
