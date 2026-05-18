import React from "react";
import { useTranslation } from "react-i18next";
import { RiArrowRightDoubleLine } from "react-icons/ri";
import { PiHourglassLight } from "react-icons/pi";
import { SlScreenSmartphone } from "react-icons/sl";

export default function PhilosophySection({ baseKey }) {
    const { t } = useTranslation();

    return (
        <section className="bg-secondary-dark text-gray-300 py-16 px-6 md:px-12 lg:px-20">
            <div className="max-w-4xl mx-auto text-center flex flex-col gap-6">
                {/* Title */}
                <h2 className="text-white text-2xl sm:text-3xl lg:text-4xl font-extrabold">
                    {t(`${baseKey}.philosophy.title`)}
                </h2>

                {/* Intro / description */}
                <p className="md:text-lg leading-relaxed">
                    {t(`${baseKey}.philosophy.description`)}
                </p>

                {/* Philosophy Points */}
                <ul className="flex flex-col gap-3 text-base sm:text-lg text-white">
                    <li className="flex items-center gap-2 justify-center">
                        <PiHourglassLight className="text-primary w-5 h-" />
                        {t(`${baseKey}.philosophy.points.0`)}
                    </li>
                    <li className="flex items-center gap-2 justify-center">
                        <SlScreenSmartphone className="text-primary w-5 h-5" />
                        {t(`${baseKey}.philosophy.points.1`)}
                    </li>
                    <li className="flex items-center gap-2 justify-center">
                        <RiArrowRightDoubleLine className="text-primary w-4 h-4" />
                        {t(`${baseKey}.philosophy.points.2`)}
                    </li>
                </ul>

                {/* Closing statement */}
                <p className="md:text-lg text-gray-300 leading-relaxed mt-4">
                    {t(`${baseKey}.philosophy.closing`)}
                </p>
            </div>
        </section>
    );
}
