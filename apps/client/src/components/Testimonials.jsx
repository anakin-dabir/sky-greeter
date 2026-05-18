"use client";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { MdArrowOutward } from "react-icons/md";
import { motion, AnimatePresence } from "framer-motion";
import SubHeading from "./SubHeading";
import GoogleLogo from "../assets/GoogleLogo.svg";
import { Link } from "react-router";
import { links } from "../links";


export default function Testimonials() {

  //1 per page on small screens, 3 per page on md nd so on
  const getPerPage = () => {
    if (typeof window === "undefined") return 1;
    if (window.innerWidth >= 1024) return 3; // lg and up
    if (window.innerWidth >= 768) return 2;  // md screens
    return 1; // small screens
  };

  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [direction, setDirection] = useState(1);
  const [perPage, setPerPage] = useState(getPerPage());



  const testimonials = [
    {
      id: 1,
      text: t("testimonials.items.1.text"),
      name: t("testimonials.items.1.name"),
      role: t("testimonials.items.1.role"),
      company: t("testimonials.items.1.company"),
      icon: GoogleLogo,
    },
    {
      id: 2,
      text: t("testimonials.items.2.text"),
      name: t("testimonials.items.2.name"),
      role: t("testimonials.items.2.role"),
      company: t("testimonials.items.2.company"),
      icon: GoogleLogo,
    },
    {
      id: 3,
      text: t("testimonials.items.3.text"),
      name: t("testimonials.items.3.name"),
      role: t("testimonials.items.3.role"),
      company: t("testimonials.items.3.company"),
      icon: GoogleLogo,
    },
    {
      id: 4,
      text: t("testimonials.items.4.text"),
      name: t("testimonials.items.4.name"),
      role: t("testimonials.items.4.role"),
      company: t("testimonials.items.4.company"),
      icon: GoogleLogo,
    },
    {
      id: 5,
      text: t("testimonials.items.5.text"),
      name: t("testimonials.items.5.name"),
      role: t("testimonials.items.5.role"),
      company: t("testimonials.items.5.company"),
      icon: GoogleLogo,
    },
  ];

  const totalPages = Math.ceil(testimonials.length / perPage);

  const startIndex = (page - 1) * perPage;
  const currentTestimonials = testimonials.slice(
    startIndex,
    startIndex + perPage
  );

  const handlePrev = () => {
    if (page > 1) {
      setDirection(-1);
      setPage((p) => p - 1);
    }
  };

  const handleNext = () => {
    if (page < totalPages) {
      setDirection(1);
      setPage((p) => p + 1);
    }
  };

  // Auto-rotate
  useEffect(() => {
    const timer = setInterval(() => {
      setDirection(1);
      setPage((prev) => (prev === totalPages ? 1 : prev + 1));
    }, 8000);
    return () => clearInterval(timer);
  }, [totalPages]);

  // Update perPage on resize
  useEffect(() => {
    const updatePerPage = () => setPerPage(getPerPage());
    window.addEventListener("resize", updatePerPage);
    return () => window.removeEventListener("resize", updatePerPage);
  }, []);


  // Animation variants
  const variants = {
    enter: (direction) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction) => ({
      x: direction > 0 ? -300 : 300,
      opacity: 0,
    }),
  };

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-16 lg:px-20 py-12 overflow-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
        <div>
          <SubHeading className="text-3xl font-bold text-black-main mb-2">
            {t("testimonials.title")}
          </SubHeading>
          <p className="text-black-heading max-w-xl text-lg">
            {t("testimonials.subtitle")}
          </p>
        </div>
      </div>

      {/* Animated row */}
      <div className="relative">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={page}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.6, ease: "easeInOut" }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6   items-stretch"
          >
            {currentTestimonials.map((tItem) => (
              <div
                key={tItem.id}
                className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-shadow p-6 flex flex-col justify-between h-full min-h-[300px]"
              >
                {/* Stars & Icon */}
                <div className="flex items-center gap-2 mb-4">
                  <img src={tItem.icon} alt="Platform" className="w-5 h-5" />
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="text-yellow-400">
                        ★
                      </span>
                    ))}
                  </div>
                </div>

                {/* Text */}
                <p className="text-black-heading italic mb-6 text-sm leading-relaxed grow">
                  “{tItem.text}”
                </p>

                {/* User Info */}
                <div className="flex items-center gap-4 mt-auto">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold"
                    style={{ backgroundImage: "var(--gradient-orange)" }}
                  >
                    {tItem.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <h4 className="font-semibold text-black-main">
                      {tItem.name}
                    </h4>
                    <p className="text-sm text-paragraph">{tItem.role}</p>
                    <p className="text-sm text-blue-900">{tItem.company}</p>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-8 border-t pt-6">
        <p className="font-bold text-secondary  ">
          {String(page).padStart(2, "0")} of {String(totalPages).padStart(2, "0")}
        </p>
        <div className="flex gap-3">
          <button
            onClick={handlePrev}
            disabled={page === 1}
            className={`w-10 h-10 flex items-center justify-center rounded-full ${page === 1
                ? "bg-gray-200 text-secondary cursor-default"
                : "btn-secondary-dark text-white"
              }`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            onClick={handleNext}
            disabled={page === totalPages}
            className={`w-10 h-10 flex items-center justify-center rounded-full ${page === totalPages
                ? "bg-gray-200 text-secondary cursor-default"
                : "btn-secondary-dark text-white"
              }`}
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
