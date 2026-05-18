import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { FaPlane, FaCheckCircle, FaCalendarAlt, FaClock, FaMapMarkerAlt, FaEnvelope, FaPhone, FaInfoCircle } from "react-icons/fa";
import { Check, Shield, ShieldCheck } from "lucide-react";
import dayjs from "dayjs";
import ProgressHeader from "./ProgressHeader";
import { callApi, transformBookingPayload } from "@ui/utils";
import { useCreateBookingMutation, useQuoteBookingMutation } from "@ui/api";
import SilverIcon from "../../assets/booking/silver.svg"
import GoldIcon from "../../assets/booking/gold.svg"
import PlatinumIcon from "../../assets/booking/platinum.svg"
import DiamondIcon from "../../assets/booking/diamond.svg"

function formatFlightStatus(status) {
  if (!status) return "Validated";
  return String(status)
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getFlightStatusColor(status) {
  const normalizedStatus = String(status || "").toUpperCase().trim();
  
  // On Time (bright green) - includes SCHEDULED
  if (["ON TIME", "ON_TIME", "ONTIME", "ACTIVE", "EN ROUTE", "EN_ROUTE", "SCHEDULED"].includes(normalizedStatus)) {
    return "bg-[#22c55e] text-white";
  }
  
  // Delayed (orange)
  if (["DELAYED", "LATE"].includes(normalizedStatus)) {
    return "bg-[#f59e0b] text-white";
  }
  
  // Boarding (light blue/cyan)
  if (["BOARDING", "GATE_OPEN", "GATE OPEN"].includes(normalizedStatus)) {
    return "bg-[#06b6d4] text-white";
  }
  
  // Cancelled (red)
  if (["CANCELLED", "CANCELED", "SUSPENDED"].includes(normalizedStatus)) {
    return "bg-[#ef4444] text-white";
  }
  
  // Landed (dark green)
  if (["LANDED", "ARRIVED", "COMPLETED"].includes(normalizedStatus)) {
    return "bg-[#16a34a] text-white";
  }
  
  // Default (bright green for validated/unknown)
  return "bg-[#4CAF50] text-white";
}

function formatBookingDateValue(value) {
  if (!value) return "—";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("YYYY-MM-DD") : String(value);
}

function formatBookingTimeValue(value) {
  if (!value) return "—";
  if (typeof value === "object") {
    const hour = value?.hour;
    const minute = value?.minute;
    const ampm = value?.ampm;
    if (hour && minute && ampm) return `${hour}:${minute} ${ampm}`;
    if (hour && minute) return `${hour}:${minute}`;
  }
  return String(value);
}

export default function BookingStep6({ data = {}, onBack }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [accepted, setAccepted] = useState(false);

  const [quoteBooking, { data: quoteResponse, isLoading: isQuoting }] = useQuoteBookingMutation();
  const [createBooking, { isLoading: isCreating }] = useCreateBookingMutation();

  const payload = useMemo(() => transformBookingPayload(data), [data]);
  const packageTier = data.packageTier || "gold";
  const validatedFlight = data.validatedFlight || {};
  const departure = validatedFlight.departure || {};
  const arrival = validatedFlight.arrival || {};
  const estimatedTime = arrival.estimated || departure.estimated;
  const validatedFlightNo = validatedFlight.flightNo || "—";
  const validatedAirline = validatedFlight.airline || "—";
  const departureCode = departure.iata || "—";
  const arrivalCode = arrival.iata || "—";
  const scheduledDate = departure.scheduled ? dayjs(departure.scheduled).format("YYYY-MM-DD") : "—";
  const scheduledTime = departure.scheduled ? dayjs(departure.scheduled).format("HH:mm") : "—";
  const gateLabel = departure.gate || arrival.gate ? `${departure.gate || "—"} / ${arrival.gate || "—"}` : "—";
  const terminalLabel = departure.terminal || arrival.terminal ? `${departure.terminal || "—"} / ${arrival.terminal || "—"}` : "—";
  const routeLabel = departure.iata || arrival.iata ? `${departureCode} to ${arrivalCode}` : "—";

  useEffect(() => {
    if (!payload.pricing) return;
    quoteBooking({
      airport: {
        code: payload.flight?.airport?.code,
        tier: payload.pricing.airportTier,
      },
      packageTier: payload.pricing.packageTier,
      travelers: {
        adults: payload.extras?.adults || 1,
        children: payload.extras?.children || 0,
      },
      addOns: payload.pricing.addOns || [],
      schedule: {
        serviceDateTime: payload.flight?.dateTime,
        isPeakWindow: payload.pricing.isPeakWindow,
      },
      options: {
        corporateAccountId: payload.pricing.corporateAccountId,
        serviceMarginPct: payload.pricing.serviceMarginPct,
        taxRatePct: payload.pricing.taxRatePct,
      },
    });
  }, [payload, quoteBooking]);

  const quote = quoteResponse?.data;

  const packages = [
    { id: "silver", name: "Silver", icon: SilverIcon, features: ["Meet & Greet", "Baggage Assistance", "Basic Escort"] },
    { id: "gold", name: "Gold", icon: GoldIcon, features: ["Everything is Silver", "Fast Track Security", "Priority Lane"] },
    { id: "platinum", name: "Platinum", icon: PlatinumIcon, features: ["Everything is Gold", "Lounge Access", "Porter Service"] },
    { id: "diamond", name: "Diamond", icon: DiamondIcon, features: ["Everything is Platinum", "Private Suite", "Chauffer Coordination", "VIP Treatment"] },
  ];
  const selectedPkg = packages.find(p => p.id === packageTier) || packages[1];

  const handlePay = async () => {
    if (!accepted) return;
    await callApi(createBooking, payload, { serverError: true, serverSuccess: true }, (data) => {
      sessionStorage.removeItem("booking");
      if (data?.url) window.location.href = data.url;
      else if (data?.bookingId) navigate(`/booking/thank-you/${data.bookingId}`);
    });
  };

  if (isQuoting || !quote) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#001A24]" />
      </div>
    );
  }

  const packageBreakdown = quote.breakdown?.package || {};
  const addOnBreakdown = quote.breakdown?.addOns || {};
  const timeAdjustment = quote.breakdown?.timeAdjustments || {};
  const serviceMargin = quote.breakdown?.serviceMargin || {};
  const taxBreakdown = quote.breakdown?.tax || {};
  const subtotalBeforeTime = Number(quote.breakdown?.subtotalBeforeTime || 0);
  const subtotalAfterTime = Number(quote.breakdown?.subtotalAfterTime || 0);
  const finalTotal = Number(quote.breakdown?.finalTotal || 0);
  const selectedPackageBasePrice = Number(packageBreakdown.baseRate || 0);
  const airportMultiplier = Number(packageBreakdown.airportMultiplier || 1);
  const effectiveAdultRate = Number(packageBreakdown.effectiveAdultRate || 0);
  const effectiveChildRate = Number(packageBreakdown.effectiveChildRate || 0);
  const travelerCalculationTotal = Number(packageBreakdown.subtotal || 0);
  const packageAfterDiscount = Number(packageBreakdown.subtotalAfterDiscount || packageBreakdown.subtotal || 0);
  const groupDiscountPct = Number(packageBreakdown.discountPct || 0);
  const groupDiscountAmount = Number(packageBreakdown.discountAmount || 0);
  const addOnTotal = Number(addOnBreakdown.total || 0);
  const timeAdjustmentAmount = Number(timeAdjustment.amount || 0);
  const timeAdjustmentPct = Number(timeAdjustment.pct || 0);
  const serviceMarginPct = Number(serviceMargin.pct || 0);
  const serviceMarginAmount = Number(serviceMargin.amount || 0);
  const taxPct = Number(taxBreakdown.pct || 0);
  const taxAmount = Number(taxBreakdown.amount || 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[2fr_1.2fr] gap-8 items-start animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Left Column: Full Summary */}
      <div className="space-y-8 h-auto shadow-sm bg-white rounded-[40px] border border-[#F0F0F0] overflow-hidden">
        <div className="overflow-hidden">
          <div className="pt-5 mb-6 border-b border-[#F0F0F0] px-4">
            <ProgressHeader step={6} t={t} />
          </div>
        </div>

        <div className="px-6 pb-8 space-y-10">
          {/* Flight Validated Card */}
          <div className="space-y-4">
            <div className="flex items-center gap-4 px-2">
              <div className="bg-[#E9FFEA] p-5 rounded-full border border-[#E9E9EB]">
                <FaCheckCircle className="text-[#4CAF50] w-4 h-4" />
              </div>
              <div>
                <h4 className="text-[18px] font-bold text-[#1F2937]">Flight Validated</h4>
                <p className="text-[13px] text-[#4D4D4D] font-medium leading-none mt-1">We've confirmed your flight details</p>
              </div>
            </div>

            <div className="bg-white rounded-[32px] p-4 mx-4 border border-[#F0F0F0] shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-6">
              <div className="flex justify-between items-center px-4 pt-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-[#192A56] rounded-full flex items-center justify-center overflow-hidden p-2">
                    <FaPlane className="text-white text-xl rotate-45" />
                  </div>
                  <span className="font-bold text-2xl text-[#1F2937]">{validatedAirline}</span>
                </div>
                <span className={`${getFlightStatusColor(validatedFlight.status)} text-[13px] px-6 py-2 rounded-full font-bold`}>{formatFlightStatus(validatedFlight.status)}</span>
              </div>

              <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 text-[#1F2937] px-4">
                <div className="flex items-center gap-2 min-w-0">
                  <FaPlane className="text-xl shrink-0 rotate-45 text-gray-300" />
                  <span className="text-[15px] font-medium truncate">Airport: <span className="font-bold">{departureCode}</span></span>
                </div>
                <span className="text-gray-300 font-bold text-xl text-center">≫</span>
                <div className="flex items-center justify-end gap-2 min-w-0 text-right">
                  <span className="text-[15px] font-medium truncate">Airport: <span className="font-bold">{arrivalCode}</span></span>
                  <FaPlane className="text-xl shrink-0 rotate-[135deg] text-gray-300" />
                </div>
              </div>

              <div className="border-t border-[#C5C8C9] pt-6 grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-4 text-[14px] text-[#4B5563] mx-4">
                <div className="flex items-center gap-3">
                  <FaCalendarAlt className="text-base text-gray-300" />
                  <span className="font-medium text-[#1F2937]">{scheduledDate}</span>
                </div>
                <div className="flex items-center gap-3">
                  <FaClock className="text-base text-gray-300" />
                  <span className="font-medium text-[#1F2937]">{scheduledTime}</span>
                </div>
                <div className="flex items-center gap-3">
                  <FaPlane className="text-base rotate-45 text-gray-300" />
                  <span className="font-medium">Flight ID: <span className="font-bold text-[#1F2937]">{validatedFlightNo}</span></span>
                </div>
                <div className="flex items-center gap-3">
                  <FaMapMarkerAlt className="text-base text-gray-300" />
                  <span className="font-medium text-[#1F2937]">{routeLabel}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 text-[14px] text-[#4B5563] py-4 bg-[#F8FAFC] rounded-b-[32px] px-8">
                <div>
                  <span className="text-gray-400 block mb-1">Gate (Dep / Arr)</span>
                  <span className="font-bold text-[#1F2937] text-lg">{gateLabel}</span>
                </div>
                <div className="text-center">
                  <span className="text-gray-400 block mb-1">Terminal (Dep / Arr)</span>
                  <span className="font-bold text-[#1F2937] text-lg">{terminalLabel}</span>
                </div>
                <div className="text-right">
                  <span className="text-gray-400 block mb-1">Estimated Time</span>
                  <span className="font-bold text-[#1F2937] text-lg">{estimatedTime ? dayjs(estimatedTime).format("YYYY-MM-DD HH:mm") : "—"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Passenger Details Card */}
          <div className="space-y-4">
            <h3 className="text-[20px] font-bold text-[#1F2937] px-4">Passenger Details</h3>
            <div className="bg-white rounded-[40px] border border-[#F0F0F0] p-6 mx-4 space-y-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-[#47B0F3] rounded-full flex items-center justify-center text-white text-xl font-bold border-[3px] border-[#E0F2FE] shadow-sm">
                  {data.firstName ? `${data.firstName[0]}${data.lastName?.[0] || ""}`.toUpperCase() : "—"}
                </div>
                <div className="space-y-1">
                  <h4 className="text-xl font-bold text-[#1C344E]">
                    {data.title || "—"} {data.firstName || "—"} {data.lastName || "—"}
                  </h4>
                  <div className="flex flex-wrap items-center gap-x-8 text-[#4B5563] text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-400">Age:</span>
                      <span className="font-bold text-[#001C34]">{data.age || "—"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FaEnvelope className="text-[#9CA3AF] w-4 h-4" />
                      <span className="font-bold text-[#001C34]">{data.email || "—"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FaPhone className="text-[#9CA3AF] w-4 h-4" />
                      <span className="font-bold text-[#001C34]">{data.phone || "—"}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#F3F4F6] pt-8">
                <div className="grid grid-cols-3 gap-y-5 gap-x-8 text-sm text-[#1F2937]">
                  {[
                    { label: "Language", value: data.language === "en" ? "English" : data.language || "—" },
                    { label: "Gender", value: data.gender || "—" },
                    { label: "Adults", value: data.adults ?? "—" },
                    { label: "Children", value: data.children ?? "—" },
                    { label: "Infant", value: data.infant ?? "—" },
                    { label: "Bag", value: data.bags ?? "—" },
                    { label: "Pets", value: data.pets ?? "—" },
                    { label: "Service", value: data.serviceType || "—" },
                    { label: "Car Seat", value: data.carSeatNo || "—" },
                    { label: "Children Age", value: data.childrenAge || "—" },
                    { label: "Children Weight", value: data.childrenWeight || "—" },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex gap-2">
                      <span className="font-bold text-[#001C34]">{label}:</span>
                      <span className="text-[#1F2937]">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-x-12 text-sm text-[#1F2937] pt-2">
                <div className="flex gap-2">
                  <span className="text-gray-400">Traveling with children:</span>
                  <span className="font-bold text-[#001C34]">{data.travelingWithChildren ? "Yes" : "No"}</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-gray-400">Looking for a car seat for your kids:</span>
                  <span className="font-bold text-[#001C34]">{data.lookingForCarSeat ? "Yes" : "No"}</span>
                </div>
              </div>

              {/* Special Services Summary */}
              <div className="space-y-4 pt-8 border-t border-[#F3F4F6]">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <h5 className="text-[16px] font-bold text-[#1F2937]">Special Services</h5>
                    <p className="text-[13px] text-gray-400 font-medium">Include optional services (Add-Ons) with your booking</p>
                  </div>
                  <div className="mt-1">
                    <FaInfoCircle className="text-[#9CA3AF] w-5 h-5" />
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  {(data.specialServices || []).map(service => {
                    const label = typeof service === "object" ? service.label : service;
                    const key = typeof service === "object" ? service.key : service;
                    return (
                      <div key={key} className="px-5 py-2.5 rounded-[12px] text-xs font-bold border border-[#47B0F3] bg-[#EDF7FE] text-[#1C344E] shadow-sm">
                        {label}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#F8FAFC] rounded-[24px] p-6 space-y-2 border border-[#F1F5F9]">
                <h5 className="text-[16px] font-bold text-[#1F2937]">Special Instructions</h5>
                <p className="text-sm text-[#4B5563] leading-relaxed font-normal">
                  {data.specialInstructions || "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Selected Package Card */}
          <div className="space-y-4">
            <h3 className="text-[20px] font-bold text-[#1F2937] px-4">Selected Package</h3>
            <div className="bg-white rounded-[40px] border border-[#F0F0F0] p-8 mx-4 shadow-[0_4px_25px_rgba(0,0,0,0.03)] flex items-start justify-between">
              <div className="flex flex-col items-start gap-4">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-full flex items-center justify-center bg-[#F8FAFC]">
                    <img src={selectedPkg.icon} alt={selectedPkg.name} className="w-full h-full p-2" />
                  </div>
                  <h4 className="text-3xl font-bold text-[#1F2937] leading-none">{selectedPkg.name}</h4>
                </div>

                <div className="space-y-3 mt-4 ml-2">
                  {selectedPkg.features.map(f => (
                    <div key={f} className="flex items-center gap-3 text-sm text-[#4CAF50] font-medium">
                      <Check className="w-4 h-4" />
                      <span className="text-[#6B7280]">{f}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-[32px] font-bold text-[#1F2937]">${selectedPackageBasePrice.toFixed(2)}</div>
            </div>
          </div>

          {/* Coordination Details */}
          <div className="space-y-4">
            <h3 className="text-[18px] font-medium text-[#1F2937] px-4">Drop-Off Coordination Details</h3>
            <div className="bg-white rounded-[16px] border border-[#F0F0F0] p-8 mx-4 space-y-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              {/* Primary Details Grid */}
              <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[#001C34] font-bold text-[14px]">
                    <FaMapMarkerAlt className="text-gray-400 w-3.5 h-3.5" />
                    <span>Drop-Off Location Type:</span>
                  </div>
                  <div className="text-[#4D4D4D] text-[14px] ml-5">{data.dropOffLocationType || "—"}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-[#001C34] font-bold text-[14px]">Airport Terminal:</div>
                  <div className="text-[#4D4D4D] text-[14px]">{data.airportTerminal || "—"}</div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[#001C34] font-bold text-[14px]">
                    <FaCalendarAlt className="text-gray-400 w-3.5 h-3.5" />
                    <span>Drop-Off Date</span>
                  </div>
                  <div className="text-[#4D4D4D] text-[14px] ml-5">{formatBookingDateValue(data.dropOffDate)}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-[#001C34] font-bold text-[14px]">Specific Zone / Area:</div>
                  <div className="text-[#4D4D4D] text-[14px]">{data.specificZone || "—"}</div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[#001C34] font-bold text-[14px]">
                    <FaClock className="text-gray-400 w-3.5 h-3.5" />
                    <span>Drop-Off Time</span>
                  </div>
                  <div className="text-[#4D4D4D] text-[14px] ml-5">{formatBookingTimeValue(data.dropOffTime)}</div>
                </div>
              </div>

              <div className="border-t border-[#F3F4F6] pt-8 space-y-6">
                <div className="text-[#001C34] font-bold text-[14px]">Do you have a driver dropping you off at the airport?: <span className="font-normal text-[#4D4D4D]">{data.hasDriver || "—"}</span></div>

                {data.hasDriver !== "No" && (
                  <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                    <div className="space-y-1">
                      <div className="font-bold text-[#001C34] text-[14px]">Chauffeur Company Name</div>
                      <div className="text-[#4D4D4D] text-[14px]">{data.chauffeurCompanyName || "—"}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="font-bold text-[#001C34] text-[14px]">Chauffeur Name</div>
                      <div className="text-[#4D4D4D] text-[14px]">{data.chauffeurName || "—"}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="font-bold text-[#001C34] text-[14px]">Confirmation Number</div>
                      <div className="text-[#4D4D4D] text-[14px]">{data.confirmationNumber || "—"}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="font-bold text-[#001C34] text-[14px]">Vehicle Plate Number</div>
                      <div className="text-[#4D4D4D] text-[14px]">{data.vehiclePlateNumber || "—"}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="font-bold text-[#001C34] text-[14px]">Chauffeur Contact Number</div>
                      <div className="text-[#4D4D4D] text-[14px]">{data.chauffeurContactNumber || "—"}</div>
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-[#F3F4F6] pt-8 grid grid-cols-2 gap-x-8 gap-y-6">
                <div className="space-y-1">
                  <div className="font-bold text-[#001C34] text-[14px]">Enter Contact Full Name</div>
                  <div className="text-[#4D4D4D] text-[14px]">{data.emergencyContactName || "—"}</div>
                </div>
                <div className="space-y-1">
                  <div className="font-bold text-[#001C34] text-[14px]">Emergency Contact Phone Number</div>
                  <div className="text-[#4D4D4D] text-[14px]">{data.emergencyContactPhone || "—"}</div>
                </div>
              </div>

              <div className="bg-[#EDF2F7] rounded-[12px] p-6 space-y-2 border border-[#E2E8F0]">
                <h5 className="font-bold text-[#001C34] text-[14px]">Additional Instructions / Operational Notes</h5>
                <p className="text-[13px] text-[#4B5563] leading-relaxed">
                  {data.additionalInstructions || "—"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Price Breakdown */}
      <div className="space-y-6 animate-in slide-in-from-right-4 duration-700">
        <div className="space-y-10">
          {/* Service Package Section */}
          <div className="bg-[#FCFCFD] space-y-6 mt-4 p-4 border border-[#E4E4E7] rounded-[16px]">
            <div className="flex items-center gap-3 text-[#1F2937] font-bold text-lg">
              <Shield className="w-5 h-5" />
              <h3>Service Package</h3>
            </div>
            <div className="space-y-4 text-sm font-medium">
              <div className="flex justify-between">
                <span className="text-[#4B5563]">Configured Base Rate:</span>
                <span className="text-[#1F2937] font-bold">${selectedPackageBasePrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5563]">Airport / Tier Multiplier:</span>
                <span className="text-[#1F2937] font-bold">x{airportMultiplier.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5563]">Effective Adult Rate:</span>
                <span className="text-[#1F2937] font-bold">${effectiveAdultRate.toFixed(2)}</span>
              </div>
              {Number(data.children || 0) > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#4B5563]">Effective Child Rate:</span>
                  <span className="text-[#1F2937] font-bold">${effectiveChildRate.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#4B5563]">Traveler-Based Package Subtotal:</span>
                <span className="text-[#1F2937] font-bold">${travelerCalculationTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5563]">Group Discount{groupDiscountPct > 0 ? ` (${(groupDiscountPct * 100).toFixed(0)}%)` : ""}:</span>
                <span className={groupDiscountAmount > 0 ? "text-[#F44336] font-bold" : "text-[#1F2937] font-bold"}>
                  {groupDiscountAmount > 0 ? `-$${groupDiscountAmount.toFixed(2)}` : "$0.00"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5563]">Package Total After Discount:</span>
                <span className="text-[#1F2937] font-bold">${packageAfterDiscount.toFixed(2)}</span>
              </div>
              <div className="pt-4 border-t border-[#E5E7EB] flex justify-between font-bold">
                <span className="text-[#1F2937]">Package Total:</span>
                <span className="text-[#1F2937]">${packageAfterDiscount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Add-Ons Section */}
          <div className="bg-[#FCFCFD] space-y-6 mt-4 p-4 border border-[#E4E4E7] rounded-[16px]">
            <div className="flex items-center gap-3 text-[#1F2937] font-bold text-lg">
              <ShieldCheck className="w-5 h-5" />
              <h3>Add-Ons Service</h3>
            </div>
            <div className="space-y-4 text-sm font-medium">
              {(quote.breakdown.addOns.items || []).map(addon => (
                <div key={addon.key} className="flex justify-between">
                  <span className="text-[#4B5563]">• {addon.label}:</span>
                  <span className="text-[#1F2937] font-bold">${addon.total.toFixed(2)}</span>
                </div>
              ))}
              {(quote.breakdown.addOns.items || []).length === 0 && (
                <p className="text-[#9CA3AF] text-sm">No add-ons selected</p>
              )}
              <div className="pt-4 border-t border-[#E5E7EB] flex justify-between font-bold">
                <span className="text-[#1F2937]">Total:</span>
                <span className="text-[#1F2937]">${addOnTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Price Summary Final */}
          <div className="bg-[#FCFCFD] space-y-8 mt-4 p-4 border border-[#E4E4E7] rounded-[16px]">
            <h3 className="text-xl font-bold text-[#1F2937]">Price Summary</h3>
            <div className="space-y-4 text-sm font-bold">
              <div className="flex justify-between">
                <span className="text-[#4B5563]">Package Total After Discount:</span>
                <span className="text-[#1F2937]">${packageAfterDiscount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5563]">Add-ons Total:</span>
                <span className="text-[#1F2937]">${addOnTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5563]">Subtotal Before Timing:</span>
                <span className="text-[#1F2937]">${subtotalBeforeTime.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5563]">Timing Adjustment{timeAdjustmentPct > 0 ? ` (${(timeAdjustmentPct * 100).toFixed(0)}%)` : ""}:</span>
                <span className="text-[#1F2937]">${timeAdjustmentAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5563]">Subtotal After Timing:</span>
                <span className="text-[#1F2937]">${subtotalAfterTime.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5563]">Service Margin{serviceMarginPct > 0 ? ` (${(serviceMarginPct * 100).toFixed(0)}%)` : ""}:</span>
                <span className="text-[#1F2937]">${serviceMarginAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5563]">Tax{taxPct > 0 ? ` (${(taxPct * 100).toFixed(0)}%)` : ""}:</span>
                <span className="text-[#1F2937]">${taxAmount.toFixed(2)}</span>
              </div>
            </div>
            <div className="pt-6 border-t border-[#E5E7EB] flex justify-between items-center">
              <span className="text-xl font-bold text-[#1F2937]">FINAL TOTAL:</span>
              <span className="text-[24px] font-bold text-[#1F2937]">${finalTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Terms and Pay */}
        <div className="bg-white rounded-[16px] border border-[#E4E4E7] p-10 space-y-8 shadow-sm">
          <label className="flex items-start gap-4 cursor-pointer">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="w-6 h-6 rounded-md border-2 border-gray-200 text-[#001A24] focus:ring-0 cursor-pointer mt-1"
            />
            <span className="text-[14px] text-[#4D4D4D] leading-relaxed">
              By clicking here, I accept the Worldwide Greeter <span className="font-bold underline text-[#1F2937]">Terms & Conditions</span> and <span className="font-bold underline text-[#1F2937]">Privacy Policy.</span>
            </span>
          </label>

          <button
            onClick={handlePay}
            disabled={!accepted || isCreating}
            className={`w-full py-5 rounded-[20px] text-xl font-bold transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3
                            ${accepted ? "bg-[#001A24] text-white hover:bg-black" : "bg-gray-100 text-gray-400 cursor-not-allowed"}`}
          >
            {isCreating ? "Processing..." : `Pay ($${finalTotal.toFixed(2)})`}
          </button>

          <div className="text-center text-[12px] text-gray-400 flex flex-col items-center justify-center gap-2">
            <p>Free cancellation up to 24 hours before service</p>
            <p className="flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> Secured by SSL encryption</p>
          </div>
        </div>

        {/* Cancellation Policy Sticky */}
        <div className="bg-[#FFFFFF] rounded-[16px] border border-[#FFF6E9] p-8 flex gap-5 items-start">
          <div className="w-10 h-10 bg-[#FFF6E9] rounded-full flex items-center justify-center shrink-0">
            <ShieldCheck className="text-[#FFA726] w-6 h-6" />
          </div>
          <div className="space-y-4">
            <h4 className="text-[14px] font-bold text-[#1F2937]">Cancellation Policy</h4>
            <p className="text-[13px] text-[#4D4D4D] leading-relaxed font-medium">
              At Worldwide Greeter, we recognize that plans can change at a moment's notice. That's why our cancellation policy is designed to offer you flexibility and peace of mind. When you book our service, you can modify or cancel your reservation without any cancellation fees up to 24 hours before your scheduled pick-up time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
