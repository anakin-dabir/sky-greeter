import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FaPlane, FaCheckCircle, FaCalendarAlt, FaClock, FaMapMarkerAlt, FaEnvelope, FaPhone, FaInfoCircle } from "react-icons/fa";
import { Check } from "lucide-react";
import { useGetPricingPolicyQuery } from "@ui/api";
import dayjs from "dayjs";
import ProgressHeader from "./ProgressHeader";
import CustomDropdown from "../CustomDropdown";
import SilverIcon from "../../assets/booking/silver.svg"
import GoldIcon from "../../assets/booking/gold.svg"
import PlatinumIcon from "../../assets/booking/platinum.svg"
import DiamondIcon from "../../assets/booking/diamond.svg"
import PhoneInput from "@/components/PhoneInput";
import DatePicker from "@/components/DateAndTime/DatePicker";
import Time from "@/components/DateAndTime/Time";


export default function BookingStep5({ data = {}, onBack, onProceed }) {
    const { t } = useTranslation();
    const [hasDriver, setHasDriver] = useState(data.hasDriver || "No");
    const { data: policyData } = useGetPricingPolicyQuery();
    const packageBaseRates = policyData?.data?.packageBaseRates || {};

    const {
        handleSubmit,
        control,
        formState: { errors },
    } = useForm({
        defaultValues: {
            dropOffLocationType: data.dropOffLocationType || "",
            airportTerminal: data.airportTerminal || "",
            specificZone: data.specificZone || "",
            dropOffDate: data.dropOffDate || "",
            dropOffTime: data.dropOffTime || "",
            hasDriver: data.hasDriver || "No",
            chauffeurCompanyName: data.chauffeurCompanyName || "",
            chauffeurName: data.chauffeurName || "",
            confirmationNumber: data.confirmationNumber || "",
            vehiclePlateNumber: data.vehiclePlateNumber || "",
            chauffeurContactNumber: data.chauffeurContactNumber || "",
            additionalInstructions: data.additionalInstructions || "",
            emergencyContactName: data.emergencyContactName || "",
            emergencyContactPhone: data.emergencyContactPhone || "",
        },
    });

    const onSubmit = (values) => {
        onProceed?.({ ...data, ...values });
    };

    const packages = [
        { id: "silver", name: "Silver", price: Number(packageBaseRates.SILVER ?? 0), icon: SilverIcon, features: ["Meet & Greet", "Baggage Assistance", "Basic Escort"] },
        { id: "gold", name: "Gold", price: Number(packageBaseRates.GOLD ?? 0), icon: GoldIcon, features: ["Everything is Silver", "Fast Track Security", "Priority Lane"] },
        { id: "platinum", name: "Platinum", price: Number(packageBaseRates.PLATINUM ?? 0), icon: PlatinumIcon, features: ["Everything is Gold", "Lounge Access", "Porter Service"] },
        { id: "diamond", name: "Diamond", price: Number(packageBaseRates.DIAMOND ?? 0), icon: DiamondIcon, features: ["Everything is Platinum", "Private Suite", "Chauffer Coordination", "VIP Treatment"] },
    ];

    const selectedPkg = packages.find(p => p.id === (data.packageTier || "gold")) || packages[1];

    const inputClasses = (hasError) =>
        `w-full rounded-xl border px-4 py-3.5 text-sm transition-all focus:outline-none focus:ring-2 
        ${hasError ? "border-red-500 focus:ring-red-200" : "border-gray-200 focus:ring-[#47B0F3]/20 focus:border-[#47B0F3] bg-white text-[#1F2937]"}`;

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-[2fr_1.2fr] gap-8 items-start animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
            {/* Left Column: Summary */}
            <div className="h-auto shadow-sm bg-white rounded-[40px] border border-[#F0F0F0] overflow-hidden space-y-8">
                {/* Progress Header */}
                <div className="overflow-hidden">
                    <div className="pt-5 mb-6 border-b border-[#F0F0F0] px-4">
                        <ProgressHeader step={5} t={t} />
                    </div>
                </div>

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
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-[#192A56] rounded-full flex items-center justify-center overflow-hidden p-2">
                                    <img src="https://upload.wikimedia.org/wikipedia/en/thumb/e/e0/United_Airlines_Logo.svg/1024px-United_Airlines_Logo.svg.png" alt="United" className="w-full invert brightness-0" />
                                </div>
                                <span className="font-bold text-2xl text-[#1F2937]">{data.airline || "—"}</span>
                            </div>
                            <span className="bg-[#4CAF50] text-white text-[13px] px-6 py-2 rounded-full font-bold">On Time</span>
                        </div>

                        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 text-[#1F2937]">
                            <div className="flex items-center gap-2 min-w-0">
                                <FaPlane className="text-xl shrink-0 rotate-45 text-gray-300" />
                                <span className="text-[15px] font-medium truncate">Airport: <span className="font-bold">{data.airportCode || "—"}</span></span>
                            </div>
                            <span className="text-gray-300 font-bold text-xl text-center">≫</span>
                            <div className="flex items-center justify-end gap-2 min-w-0 text-right">
                                <span className="text-[15px] font-medium truncate">Airport: <span className="font-bold">{data.destinationCode || "—"}</span></span>
                                <FaPlane className="text-xl shrink-0 rotate-[135deg] text-gray-300" />
                            </div>
                        </div>

                        <div className="border-t border-[#C5C8C9] pt-6 grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-4 text-[14px] text-[#4B5563]">
                            <div className="flex items-center gap-3">
                                <FaCalendarAlt className="text-base text-gray-300" />
                                <span className="font-medium text-[#1F2937]">{data.flightDate ? dayjs(data.flightDate).format("YYYY-MM-DD") : "—"}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <FaClock className="text-base text-gray-300" />
                                <span className="font-medium text-[#1F2937]">{typeof data.time === 'object' ? `${data.time.hour}:${data.time.minute}` : (data.time || "—")}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <FaPlane className="text-base rotate-45 text-gray-300" />
                                <span className="font-medium">Flight ID: <span className="font-bold text-[#1F2937]">{data.flightNo || "—"}</span></span>
                            </div>
                            <div className="flex items-center gap-3">
                                <FaMapMarkerAlt className="text-base text-gray-300" />
                                <span className="font-medium text-[#1F2937]">{data.airport?.city || "—"}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 text-[14px] text-[#4B5563] pt-2">
                            <div>
                                <span className="text-gray-400 block mb-1">Gate</span>
                                <span className="font-bold text-[#1F2937] text-lg">{data.gate || "—"}</span>
                            </div>
                            <div className="text-center">
                                <span className="text-gray-400 block mb-1">Terminal</span>
                                <span className="font-bold text-[#1F2937] text-lg">{data.terminal || "—"}</span>
                            </div>
                            <div className="text-right">
                                <span className="text-gray-400 block mb-1">Estimated Time</span>
                                <span className="font-bold text-[#1F2937] text-lg">{data.estimatedTime || "—"}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Passenger Details Card */}
                <div className="space-y-4">
                    <h3 className="text-[20px] font-bold text-[#1F2937] px-4">Passenger Details</h3>
                    <div className="bg-white rounded-[40px] border border-[#F0F0F0] p-4 mx-4 space-y-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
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

                        {/* Special Instructions Summary */}
                        <div className="bg-[#F8FAFC] rounded-[24px] p-6 space-y-2 border border-[#F1F5F9]">
                            <h5 className="text-[16px] font-bold text-[#1F2937]">Special Instructions</h5>
                            <p className="text-sm text-[#4B5563] leading-relaxed font-normal">
                                {data.specialInstructions || "—"}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Selected Service Package Card */}
                <div className="space-y-4">
                    <h3 className="text-[20px] font-bold text-[#1F2937] px-4">Selected Service Package</h3>
                    <div className="bg-white rounded-[40px] border border-[#F0F0F0] p-4 mx-4 shadow-[0_4px_25px_rgba(0,0,0,0.03)] flex items-start justify-between">
                        <div className="flex flex-col items-center gap-4">
                            <div className="flex items-center gap-2">
                                <div className="w-24 h-24 rounded-full flex items-center justify-center bg-[#F8FAFC]">
                                    <img src={selectedPkg.icon} alt={selectedPkg.name} className="w-full h-full p-2" />
                                </div>
                                <h4 className="text-2xl font-medium text-[#1F2937] leading-none">{selectedPkg.name}</h4>
                            </div>

                            <div className="space-y-2">
                                {selectedPkg.features.map(f => (
                                    <div key={f} className="flex items-center gap-3 text-sm text-[#4B5563]">
                                        <Check className="w-4 h-4 text-[#4CAF50]" />
                                        {f}
                                    </div>
                                ))}
                            </div>

                        </div>
                        <div className="text-[20px] font-medium text-[#1F2937] mt-12">${selectedPkg.price}</div>
                    </div>
                </div>
            </div>

            {/* Right Column: Coordination Form */}
            <div className="flex flex-col gap-8 bg-white">
                <div>
                    <h2 className="text-[24px] font-bold text-[#1F2937] mb-2 leading-tight">Drop-Off Coordination Details</h2>
                    <p className="text-[14px] text-[#4D4D4D] leading-relaxed">Provide drop-off info for smooth escort and handoff at the airport. Details will aid dispatch coordination and tracking.</p>
                </div>

                <div className="space-y-8">
                    {/* Location Type */}
                    <div>
                        <label className="block text-base font-medium text-[#1F2937] mb-4">Drop-Off Location Type</label>
                        <Controller
                            name="dropOffLocationType"
                            control={control}
                            rules={{ required: "Location type is required" }}
                            render={({ field }) => (
                                <CustomDropdown
                                    {...field}
                                    placeholder="Drop-Off Location Type"
                                    leftIcon={<FaMapMarkerAlt className="text-[#C5C8C9] w-4 h-4" />}
                                    searchable={true}
                                    options={[
                                        { value: "security_checkpoint", label: "Security Checkpoint" },
                                        { value: "fast_track_security", label: "Fast Track Security Lane" },
                                        { value: "immigration_hall", label: "Immigration Hall" },
                                        { value: "priority_immigration", label: "Priority Immigration Desk" },
                                        { value: "baggage_claim", label: "Baggage Claim Area" },
                                        { value: "oversized_baggage", label: "Oversized Baggage Counter" },
                                        { value: "customs_clearance", label: "Customs Clearance" },
                                        { value: "vip_terminal_exit", label: "VIP Terminal Exit" },
                                        { value: "private_jet_terminal", label: "Private Jet Terminal (FBO)" },
                                        { value: "chauffeur_handoff", label: "Chauffeur Handoff Point" },
                                        { value: "hotel_transfer_desk", label: "Hotel Transfer Desk" },
                                        { value: "airport_lounge", label: "Airport Lounge" },
                                        { value: "airline_transfer_desk", label: "Airline Transfer Desk" },
                                        { value: "transit_desk", label: "Transit / Connecting Flights Desk" },
                                        { value: "departure_gate", label: "Departure Gate" },
                                        { value: "boarding_gate", label: "Boarding Gate" },
                                        { value: "meet_assist_exit", label: "Meet & Assist Exit Point" },
                                        { value: "airport_medical_unit", label: "Airport Medical Unit" },
                                        { value: "car_rental_desk", label: "Car Rental Desk" },
                                        { value: "parking_garage_pickup", label: "Parking Garage Pickup Point" },
                                        { value: "curbside_exit", label: "Curbside Exit" },
                                        { value: "check_in_counter", label: "Drop-Off at Check-In Counter" },
                                        { value: "group_assembly_point", label: "Group Assembly Point" },
                                        { value: "embassy_lounge", label: "Embassy / Diplomatic Lounge" },
                                    ]}
                                    error={errors.dropOffLocationType}
                                />
                            )}
                        />
                    </div>

                    {/* Airport Terminal */}
                    <div>
                        <label className="block text-base font-medium text-[#1F2937] mb-4">Airport Terminal (Optional)</label>
                        <Controller
                            name="airportTerminal"
                            control={control}
                            render={({ field }) => (
                                <input {...field} placeholder="Enter your Terminal" className={inputClasses(errors.airportTerminal)} />
                            )}
                        />
                    </div>

                    {/* Specific Zone */}
                    <div>
                        <label className="block text-base font-medium text-[#1F2937] mb-4">Specific Zone / Area</label>
                        <Controller
                            name="specificZone"
                            control={control}
                            render={({ field }) => (
                                <input {...field} placeholder="e.g., Belt Number, Immigration Hall Section, Security Gate, Chauffeur..." className={inputClasses(errors.specificZone)} />
                            )}
                        />
                    </div>

                    {/* Date and Time Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <label className="block text-base font-medium text-[#1F2937] mb-4">Drop-Off Date</label>
                            <Controller
                                name="dropOffDate"
                                control={control}
                                rules={{ required: "Date is required" }}
                                render={({ field }) => (
                                    <div className="relative group">
                                        <DatePicker hasError={errors.dropOffDate} value={field.value} onChange={date => field.onChange(date)} />
                                    </div>
                                )}
                            />
                        </div>
                        <div>
                            <label className="block text-base font-medium text-[#1F2937] mb-4">Drop-Off Time</label>
                            <div className="relative group">
                                <Controller
                                    name="dropOffTime"
                                    control={control}
                                    rules={{ required: "Time is required" }}
                                    render={({ field }) => (
                                        <Time value={field.value} onChange={field.onChange} hasError={errors.dropOffTime} />
                                    )}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Chauffeur Question */}
                    <div>
                        <label className="block text-base font-medium text-[#1F2937] mb-4">Do you have a driver dropping you off at the airport?</label>
                        <Controller
                            name="hasDriver"
                            control={control}
                            render={({ field }) => (
                                <CustomDropdown
                                    {...field}
                                    onChange={(val) => { field.onChange(val); setHasDriver(val); }}
                                    options={[{ value: "No", label: "No" }, { value: "Yes", label: "Yes" }]}
                                />
                            )}
                        />
                    </div>

                    {/* Driver Details - Conditional */}
                    {hasDriver === "Yes" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-top-4 duration-500">
                            <Controller
                                name="chauffeurCompanyName"
                                control={control}
                                render={({ field }) => (
                                    <input {...field} placeholder="Chauffeur Company Name" className={inputClasses(errors.chauffeurCompanyName)} />
                                )}
                            />
                            <Controller
                                name="chauffeurName"
                                control={control}
                                render={({ field }) => (
                                    <input {...field} placeholder="Chauffeur Name" className={inputClasses(errors.chauffeurName)} />
                                )}
                            />
                            <Controller
                                name="confirmationNumber"
                                control={control}
                                render={({ field }) => (
                                    <input {...field} placeholder="Confirmation Number" className={inputClasses(errors.confirmationNumber)} />
                                )}
                            />
                            <Controller
                                name="vehiclePlateNumber"
                                control={control}
                                render={({ field }) => (
                                    <input {...field} placeholder="Vehicle Plate Number" className={inputClasses(errors.vehiclePlateNumber)} />
                                )}
                            />
                            <div className="md:col-span-2">
                                <Controller
                                    name="chauffeurContactNumber"
                                    control={control}
                                    render={({ field }) => (
                                        <PhoneInput value={field.value} onChange={field.onChange} />
                                    )}
                                />
                            </div>
                        </div>
                    )}

                    {/* Additional Instructions */}
                    <div>
                        <label className="block text-base font-medium text-[#1F2937] mb-4">Additional Instructions / Operational Notes</label>
                        <Controller
                            name="additionalInstructions"
                            control={control}
                            render={({ field }) => (
                                <textarea
                                    {...field}
                                    rows={4}
                                    placeholder="Any special instructions or operational notes or requests?"
                                    className={`${inputClasses(errors.additionalInstructions)} resize-none`}
                                />
                            )}
                        />
                    </div>

                    {/* Emergency Contact */}
                    <div className="space-y-8">
                        <div>
                            <label className="block text-base font-medium text-[#1F2937] mb-4">Emergency Contact Name</label>
                            <Controller
                                name="emergencyContactName"
                                control={control}
                                render={({ field }) => (
                                    <input {...field} placeholder="Enter contact full name" className={inputClasses(errors.emergencyContactName)} />
                                )}
                            />
                        </div>

                        <div>
                            <label className="block text-base font-medium text-[#1F2937] mb-4">Emergency Contact Phone Number</label>
                            <Controller
                                name="emergencyContactPhone"
                                control={control}
                                render={({ field }) => (
                                    <PhoneInput value={field.value} onChange={field.onChange} />
                                )}
                            />
                        </div>
                    </div>
                </div>

                {/* Actions Footer */}
                <div className="mt-auto pt-10 border-t border-[#F3F4F6] flex items-center justify-between">
                    <button
                        type="button"
                        onClick={onBack}
                        className="px-8 py-3.5 rounded-xl text-base font-bold bg-[#E9E9EB] text-[#1F2937] hover:bg-gray-200 transition-all min-w-[120px]"
                    >
                        Back
                    </button>
                    <button
                        type="submit"
                        className="px-10 py-3.5 rounded-xl text-base font-bold bg-[#001A24] text-white hover:bg-black transition-all shadow-lg active:scale-95 min-w-[140px]"
                    >
                        Proceed
                    </button>
                </div>
            </div>
        </form>
    );
}
