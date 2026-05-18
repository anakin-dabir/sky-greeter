import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { FaPlane, FaCalendarAlt, FaClock, FaMapMarkerAlt, FaCheckCircle, FaUser, FaEnvelope, FaPhone, FaInfoCircle } from "react-icons/fa";
import { Check, CheckCheck } from "lucide-react";
import dayjs from "dayjs";
import { useGetPricingPolicyQuery } from "@ui/api";
import ProgressHeader from "./ProgressHeader";
import SilverIcon from "../../assets/booking/silver.svg"
import GoldIcon from "../../assets/booking/gold.svg"
import PlatinumIcon from "../../assets/booking/platinum.svg"
import DiamondIcon from "../../assets/booking/diamond.svg"
import RiddomIcon from "../../assets/booking/riddom.svg"

export default function BookingStep4({ data = {}, onBack, onProceed }) {
    const { t } = useTranslation();
    const [selectedPackage, setSelectedPackage] = useState(data.packageTier || "");
    const { data: policyData, isLoading: isPolicyLoading } = useGetPricingPolicyQuery();
    const packageBaseRates = policyData?.data?.packageBaseRates || {};

    // Show loading state if pricing policy not loaded
    if (isPolicyLoading || !policyData?.data) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#001A24]" />
            </div>
        );
    }

    const packages = [
        {
            id: "silver",
            name: "Silver",
            price: Number(packageBaseRates.SILVER ?? 0),
            icon: <img src={SilverIcon} alt="Silver" className="w-20 h-20" />,
            features: ["Meet & Greet", "Baggage Assistance", "Basic Escort"],
            color: "border-gray-200",
        },
        {
            id: "gold",
            name: "Gold",
            price: Number(packageBaseRates.GOLD ?? 0),
            icon: <img src={GoldIcon} alt="Gold" className="w-20 h-20" />,
            features: ["Everything is Silver", "Fast Track Security", "Priority Lane"],
            color: "border-[#47B0F3]",
            popular: true,
        },
        {
            id: "platinum",
            name: "Platinum",
            price: Number(packageBaseRates.PLATINUM ?? 0),
            icon: <img src={PlatinumIcon} alt="Platinum" className="w-20 h-20" />,
            features: ["Everything is Gold", "Lounge Access", "Porter Service"],
            color: "border-gray-200",
        },
        {
            id: "diamond",
            name: "Diamond",
            price: Number(packageBaseRates.DIAMOND ?? 0),
            icon: <img src={DiamondIcon} alt="Diamond" className="w-20 h-20" />,
            features: ["Everything is Platinum", "Private Suite", "Chauffer Coordination", "VIP Treatment"],
            color: "border-gray-200",
        },
    ];

    const handleProceed = () => {
        if (!selectedPackage) return;
        onProceed?.({ ...data, packageTier: selectedPackage });
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-4 items-start animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Left Column: Summary */}
            <div className="">
                {/* Flight Summary Card (similar to Step 3) */}
                <div className="bg-white rounded-[40px] border border-[#F0F0F0] overflow-auto flex flex-col h-auto">
                    <div className="pt-5 mb-6 border-b border-[#F0F0F0] px-4">
                        <ProgressHeader step={4} t={t} />
                    </div>

                    <div className="px-5 pb-5 flex-1">
                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="bg-[#E9FFEA] p-4 rounded-full border border-[#E4E4E7]">
                                    <FaCheckCircle className="text-[#4CAF50] w-4 h-4" />
                                </div>
                                <div>
                                    <h4 className="text-[20px] font-medium text-[#1A1A1A]">Flight Validated</h4>
                                    <p className="text-[14px] text-[#4D4D4D]">We've confirmed your flight details</p>
                                </div>
                            </div>

                            {/* Sub-card for Flight Details */}
                            <div className="bg-white rounded-[32px] p-8 border border-[#E4E4E7] shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
                                <div className="flex justify-between items-center mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 bg-[#192A56] rounded-full flex items-center justify-center overflow-hidden p-2">
                                            <img src="https://upload.wikimedia.org/wikipedia/en/thumb/e/e0/United_Airlines_Logo.svg/1024px-United_Airlines_Logo.svg.png" alt="United" className="w-full invert brightness-0" />
                                        </div>
                                        <span className="font-bold text-2xl text-[#1A1A1A]">{data.airline || "—"}</span>
                                    </div>
                                    <span className="bg-[#4CAF50] text-white text-sm px-6 py-2 rounded-full font-bold">On Time</span>
                                </div>

                                <div className="flex items-center gap-4 mb-8">
                                    <div className="flex items-center gap-2 text-[#4D4D4D]">
                                        <FaPlane className="text-xl rotate-45" />
                                        <span className="text-base font-medium">Airport: <span className="font-bold text-[#1A1A1A]">{data.airportCode || "—"}</span></span>
                                    </div>
                                    <span className="text-[#1A1A1A] font-bold text-xl">≫</span>
                                    <div className="flex items-center gap-2 text-[#4D4D4D]">
                                        <FaPlane className="text-xl rotate-[135deg]" />
                                        <span className="text-base font-medium">Airport: <span className="font-bold text-[#1A1A1A]">{data.destinationCode || "—"}</span></span>
                                    </div>
                                </div>

                                <div className="border-t border-[#C5C8C9] pt-6 space-y-6">
                                    <div className="flex justify-between items-center text-[#4D4D4D]">
                                        <div className="flex items-center gap-3">
                                            <FaCalendarAlt className="text-lg text-gray-400" />
                                            <span className="text-base font-medium">{data.flightDate ? dayjs(data.flightDate).format("YYYY-MM-DD") : "—"}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <FaClock className="text-lg text-gray-400" />
                                            <span className="text-base font-medium">{typeof data.time === 'object' ? `${data.time.hour}:${data.time.minute}` : (data.time || "—")}</span>
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-center text-[#4D4D4D]">
                                        <div className="flex items-center gap-3">
                                            <FaPlane className="text-lg rotate-45 text-gray-400" />
                                            <span className="text-base font-medium">Flight ID: <span className="font-bold text-[#1A1A1A]">{data.flightNo || "—"}</span></span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <FaMapMarkerAlt className="text-lg text-gray-400" />
                                            <span className="text-base font-medium">{data.airport?.city || "—"}</span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3">
                                        <div>
                                            <span className="text-[#8E8E8E] text-sm block mb-1">Gate</span>
                                            <span className="font-bold text-[#1A1A1A] text-lg">{data.gate || "—"}</span>
                                        </div>
                                        <div className="text-center">
                                            <span className="text-[#8E8E8E] text-sm block mb-1">Terminal</span>
                                            <span className="font-bold text-[#1A1A1A] text-lg">{data.terminal || "—"}</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-[#8E8E8E] text-sm block mb-1">Estimated Time</span>
                                            <span className="font-bold text-[#1A1A1A] text-lg">{data.estimatedTime || "—"}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Passenger Summary Card */}
                <div className="bg-white rounded-[40px] border border-[#F0F0F0] p-6 space-y-6">
                    <div className="flex items-center gap-5">
                        <div className="w-[64px] h-[64px] bg-[#47B0F3] rounded-full flex items-center justify-center text-white text-[20px] font-bold border-[3px] border-[#E0F2FE] shadow-sm">
                            {data.firstName ? `${data.firstName[0]}${data.lastName?.[0] || ""}`.toUpperCase() : "—"}
                        </div>
                        <div className="space-y-1">
                            <h4 className="text-[20px] font-bold text-[#1F2937]">
                                {data.title || "—"} {data.firstName || "—"} {data.lastName || "—"}
                            </h4>
                            <div className="flex flex-wrap items-center gap-x-6 text-[#4B5563] text-[14px]">
                                <div className="flex items-center gap-1.5">
                                    <span className="font-medium text-gray-400">Age:</span>
                                    <span>{data.age || "—"}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <FaEnvelope className="text-[#9CA3AF] w-3.5 h-3.5" />
                                    <span>{data.email || "—"}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <FaPhone className="text-[#9CA3AF] w-3.5 h-3.5" />
                                    <span>{data.phone || "—"}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-[#F3F4F6] pt-6">
                        <div className="grid grid-cols-3 gap-y-4 gap-x-6 text-[14px] text-[#1F2937]">
                            {/* Row 1 */}
                            <div className="flex gap-2">
                                <span className="font-semibold text-[#001C34]">Language:</span>
                                <span>{data.language === "en" ? "English" : data.language || "—"}</span>
                            </div>
                            <div></div>
                            <div className="flex gap-2">
                                <span className="font-semibold text-[#001C34]">Gender:</span>
                                <span>{data.gender || "—"}</span>
                            </div>

                            {/* Row 2 */}
                            <div className="flex gap-2">
                                <span className="font-semibold text-[#001C34]">Adults:</span>
                                <span>{data.adults ?? "—"}</span>
                            </div>
                            <div className="flex gap-2">
                                <span className="font-semibold text-[#001C34]">Children:</span>
                                <span>{data.children ?? "—"}</span>
                            </div>
                            <div className="flex gap-2">
                                <span className="font-semibold text-[#001C34]">Infant:</span>
                                <span>{data.infant ?? "—"}</span>
                            </div>

                            {/* Row 3 */}
                            <div className="flex gap-2">
                                <span className="font-semibold text-[#001C34]">Bag:</span>
                                <span>{data.bags ?? "—"}</span>
                            </div>
                            <div className="flex gap-2">
                                <span className="font-semibold text-[#001C34]">Pets:</span>
                                <span>{data.pets ?? "—"}</span>
                            </div>
                            <div className="flex gap-2">
                                <span className="font-semibold text-[#001C34]">Service:</span>
                                <span className="text-[#4B5563]">{data.serviceType || "—"}</span>
                            </div>

                            {/* Row 4 */}
                            <div className="flex gap-2">
                                <span className="font-semibold text-[#001C34]">Car Seat:</span>
                                <span>{data.carSeatNo || "—"}</span>
                            </div>
                            <div className="flex gap-2">
                                <span className="font-semibold text-[#001C34]">Children Age:</span>
                                <span>{data.childrenAge || "—"}</span>
                            </div>
                            <div className="flex gap-2">
                                <span className="font-semibold text-[#001C34]">Children Weight:</span>
                                <span>{data.childrenWeight || "—"}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-x-10 text-[14px] text-[#1F2937] pt-2">
                        <div className="flex gap-2">
                            <span className="text-gray-400">Traveling with children:</span>
                            <span className="font-bold">{data.travelingWithChildren ? "Yes" : "No"}</span>
                        </div>
                        <div className="flex gap-2">
                            <span className="text-gray-400">Looking for a car seat for your kids:</span>
                            <span className="font-bold">{data.lookingForCarSeat ? "Yes" : "No"}</span>
                        </div>
                    </div>

                    {/* Special Services Summary */}
                    <div className="space-y-3 pt-6 border-t border-[#F3F4F6]">
                        <div className="flex justify-between items-start">
                            <div className="space-y-0.5">
                                <h5 className="text-[16px] font-bold text-[#1F2937]">Special Services</h5>
                                <p className="text-[13px] text-gray-400 font-medium">Include optional services (Add-Ons) with your booking</p>
                            </div>
                            <div className="mt-0.5">
                                <FaInfoCircle className="text-[#9CA3AF] w-4 h-4" />
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                            {(data.specialServices || []).map(service => {
                                const label = typeof service === "object" ? service.label : service;
                                const key = typeof service === "object" ? service.key : service;
                                return (
                                    <div key={key} className="px-4 py-2 rounded-[12px] text-[13px] font-semibold border border-[#47B0F3] bg-[#EDF7FE] text-[#1C344E] shadow-sm">
                                        {label}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Special Instructions Summary */}
                    <div className="bg-[#F8FAFC] rounded-[20px] p-5 space-y-1.5 border border-[#F1F5F9]">
                        <h5 className="text-[16px] font-bold text-[#1F2937]">Special Instructions</h5>
                        <p className="text-[14px] text-[#4B5563] leading-relaxed font-normal">
                            {data.specialInstructions || "—"}
                        </p>
                    </div>
                </div>
            </div>

            {/* Right Column: Package Selection Form */}
            <div className="bg-white flex flex-col gap-8">
                <div>
                    <h2 className="text-[24px] font-bold text-gray-900 mb-1">Select Service Package</h2>
                    <p className="text-[14px] text-gray-500">Choose the level of service that suits your needs</p>
                </div>

                <div className="space-y-6">
                    {packages.map((pkg) => (
                        <div
                            key={pkg.id}
                            onClick={() => setSelectedPackage(pkg.id)}
                            className={`relative cursor-pointer rounded-[24px] border-2 p-6 transition-all duration-300 shadow-md
              ${selectedPackage === pkg.id ? "bg-[#EDF7FE]/30 shadow-md border-[#409EDB]" : "border-gray-100 hover:border-gray-200 bg-white"}`}
                        >
                            {pkg.popular && (
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#001A24] text-white text-[10px] font-medium px-4 py-1 rounded-[8px] flex items-center gap-1 shadow-md">
                                    <img src={RiddomIcon} alt="" />
                                    MOST POPULAR
                                </div>
                            )}

                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-4">
                                    <div className={`w-14 h-14 rounded-full flex items-center justify-center bg-gray-50`}>
                                        {pkg.icon}
                                    </div>
                                    <h3 className="text-[20px] font-medium text-[#1A1A1A]">{pkg.name}</h3>
                                </div>
                                <div className="text-[20px] font-medium text-[#1A1A1A]">${pkg.price}</div>
                            </div>

                            <div className="space-y-2">
                                {pkg.features.map(feature => (
                                    <div key={feature} className="flex items-center gap-2 text-[12px] text-[#6B7280]">
                                        <Check className="w-4 h-4 text-[#4CAF50]" />
                                        {feature}
                                    </div>
                                ))}
                            </div>

                            {selectedPackage === pkg.id && (
                                <div className="absolute top-4 right-4">
                                    <div className="bg-[#47B0F3] rounded-full p-1">
                                        <CheckCheck className="w-3 h-3 text-white" />
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-auto pt-4">
                    <div className="flex items-center justify-between gap-4 pt-6 border-t border-[#C5C8C9]">
                        <button
                            type="button"
                            onClick={onBack}
                            className="px-10 py-3.5 rounded-xl text-base font-bold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                        >
                            Back
                        </button>
                        <button
                            type="button"
                            onClick={handleProceed}
                            disabled={!selectedPackage}
                            className={`px-12 py-3.5 rounded-xl text-base font-bold shadow-lg transition-all active:scale-95 ${
                                !selectedPackage
                                    ? "bg-gray-300 text-gray-500 cursor-not-allowed shadow-none"
                                    : "bg-[#1A1A1A] text-white hover:bg-black hover:shadow-xl"
                            }`}
                        >
                            Proceed
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
