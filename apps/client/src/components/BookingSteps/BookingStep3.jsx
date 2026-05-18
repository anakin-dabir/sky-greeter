import React, { useState } from "react";
import { useForm, Controller, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FaPlane, FaCheckCircle, FaCalendarAlt, FaClock, FaMapMarkerAlt } from "react-icons/fa";
import { useSelector } from "@ui/hooks";
import { useGetBookingAddOnsQuery } from "@ui/api";
import dayjs from "dayjs";
import ProgressHeader from "./ProgressHeader";
import CustomDropdown from "../CustomDropdown";
import PhoneInput from "@/components/PhoneInput";
import ServiceEnhancementModal from "./ServiceEnhancementModal";

export default function BookingStep3({ data = {}, onBack, onProceed }) {
  const user = useSelector(state => state.auth.user);
  const { t } = useTranslation();
  const { data: addOnsResponse } = useGetBookingAddOnsQuery();
  const specialServicesList = addOnsResponse?.data || [];

  const [selectedServices, setSelectedServices] = useState(data.specialServices || []);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: data.title || "",
      firstName: data.firstName || user?.firstName || "",
      lastName: data.lastName || user?.lastName || "",
      email: data.email || user?.email || "",
      phone: data.phone || user?.phoneNo || "",
      age: data.age || "",
      language: data.language || "",
      gender: data.gender || "",
      adults: data.adults || 1,
      infant: data.infant || 0,
      children: data.children || 0,
      bags: data.bags || 0,
      pets: data.pets || 0,
      travelingWithChildren: data.travelingWithChildren || false,
      carSeatNo: data.carSeatNo || 0,
      childrenAge: data.childrenAge || "",
      childrenWeight: data.childrenWeight || "",
      specialInstructions: data.specialInstructions || "",
    },
  });

  // Watch values at top level
  const travelingWithChildren = useWatch({
    control,
    name: "travelingWithChildren",
    defaultValue: data.travelingWithChildren || false
  });

  const adultsCount = useWatch({
    control,
    name: "adults",
    defaultValue: data.adults || 1
  });

  const childrenCount = useWatch({
    control,
    name: "children",
    defaultValue: data.children || 0
  });

  const travelerCount = Math.max(1, Number(adultsCount || 0) + Number(childrenCount || 0));

  const onSubmit = values => {
    onProceed?.({ ...values, specialServices: selectedServices });
  };

  const toggleService = (service) => {
    setSelectedServices(prev => {
      const key = typeof service === "object" ? service.key : service;
      const exists = prev.some(s => (typeof s === "object" ? s.key : s) === key);
      if (exists) return prev.filter(s => (typeof s === "object" ? s.key : s) !== key);
      return [...prev, typeof service === "object" ? { key: service.key, label: service.label } : service];
    });
  };

  const isSelected = (item) => {
    const key = typeof item === "object" ? item.key : item;
    return selectedServices.some(s => (typeof s === "object" ? s.key : s) === key);
  };

  const inputClasses = (hasError) =>
    `w-full rounded-xl border px-4 py-3 text-sm transition-all focus:outline-none focus:ring-2 
    ${hasError ? "border-red-500 focus:ring-red-200" : "border-gray-200 focus:ring-primary/20 focus:border-primary"}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-8 items-start animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Left Column: Flight Info Card */}
      <div className="bg-white rounded-[40px] border border-[#F0F0F0] overflow-hidden flex flex-col h-auto">
        <div className="pt-5 mb-6 border-b border-[#F0F0F0] px-4">
          <ProgressHeader step={3} t={t} />
        </div>

        <div className="px-5 pb-5">
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <div className="bg-[#E9FFEA] p-4 rounded-full border-b border-[#E4E4E7]">
                <FaCheckCircle className="text-[#4CAF50] w-4 h-4" />
              </div>
              <div>
                <h4 className="text-[20px] font-medium text-[#1A1A1A]">Flight Validated</h4>
                <p className="text-[14px] text-[#4D4D4D]">We've confirmed your flight details</p>
              </div>
            </div>

            <div className="bg-white rounded-[32px] p-8 border border-[#E4E4E7] shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-[#192A56] rounded-full flex items-center justify-center overflow-hidden p-2">
                    <img src="https://upload.wikimedia.org/wikipedia/en/thumb/e/e0/United_Airlines_Logo.svg/1024px-United_Airlines_Logo.svg.png" alt="United" className="w-full invert brightness-0" />
                  </div>
                  <span className="font-bold text-2xl text-[#1A1A1A]">{data.airline || "—"}</span>
                </div>
                {(() => {
                  const statusColors = {
                    "on-time": "bg-[#4CAF50]",
                    "delayed": "bg-[#FFB547]",
                    "boarding": "bg-[#5CC1EE]",
                    "cancelled": "bg-[#E53935]",
                    "landed": "bg-[#2E7D32]",
                  };
                  const statusLabels = {
                    "on-time": "On Time",
                    "delayed": "Delayed",
                    "boarding": "Boarding",
                    "cancelled": "Cancelled",
                    "landed": "Landed",
                  };
                  const status = data.status || "on-time";
                  return (
                    <span className={`${statusColors[status] || "bg-gray-400"} text-white text-sm px-6 py-2 rounded-full font-bold`}>
                      {statusLabels[status] || "Unknown"}
                    </span>
                  );
                })()}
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

                <div className={`grid ${data.status === 'delayed' ? 'grid-cols-4' : 'grid-cols-3'}`}>
                  <div>
                    <span className="text-[#8E8E8E] text-sm block mb-1">Gate</span>
                    <span className="font-bold text-[#1A1A1A] text-lg">{data.gate || "—"}</span>
                  </div>
                  <div className="text-center">
                    <span className="text-[#8E8E8E] text-sm block mb-1">Terminal</span>
                    <span className="font-bold text-[#1A1A1A] text-lg">{data.terminal || "—"}</span>
                  </div>
                  <div className={`${data.status === 'delayed' ? 'text-center' : 'text-right'}`}>
                    <span className="text-[#8E8E8E] text-sm block mb-1">Estimated Time</span>
                    <span className="font-bold text-[#1A1A1A] text-lg">{data.estimatedTime || "—"}</span>
                  </div>
                  {data.status === 'delayed' && (
                    <div className="text-right">
                      <span className="text-[#8E8E8E] text-sm block mb-1">Delayed</span>
                      <span className="font-bold text-[#E53935] text-lg">+{data.delayMinutes || "—"} mins</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-[32px] font-bold text-gray-900 mb-1">{t("bookingStep3.passengerDetails") || "Passenger Details"}</h2>
        <p className="text-base text-gray-500 mb-10">{t("bookingStep3.primaryPassenger") || "Primary Passenger ( Contact Person )"}</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-3">{t("bookingStep3.title") || "Title"}</label>
              <Controller
                name="title"
                control={control}
                rules={{ required: t("bookingStep3.validationRequired") || "Title is required" }}
                render={({ field }) => (
                  <CustomDropdown
                    {...field}
                    placeholder={t("bookingStep3.selectTitle") || "Select a title"}
                    options={[
                      { value: "Mr", label: t("signup.titles.mr") || "Mr." },
                      { value: "Ms", label: t("signup.titles.ms") || "Ms." },
                      { value: "Mrs", label: t("signup.titles.mrs") || "Mrs." },
                      { value: "Dr", label: t("signup.titles.dr") || "Dr." },
                    ]}
                    className={errors.title ? "border-red-500" : ""}
                  />
                )}
              />
              {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">{t("bookingStep3.firstName") || "First Name"}</label>
                <Controller
                  name="firstName"
                  control={control}
                  rules={{ required: t("bookingStep3.validationRequired") || "First name is required" }}
                  render={({ field }) => (
                    <input {...field} placeholder={t("bookingStep3.firstNamePlaceholder") || "Enter your first name"} className={inputClasses(errors.firstName)} />
                  )}
                />
                {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">{t("bookingStep3.lastName") || "Last Name"}</label>
                <Controller
                  name="lastName"
                  control={control}
                  rules={{ required: t("bookingStep3.validationRequired") || "Last name is required" }}
                  render={({ field }) => (
                    <input {...field} placeholder={t("bookingStep3.lastNamePlaceholder") || "Enter your last name"} className={inputClasses(errors.lastName)} />
                  )}
                />
                {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-3">{t("bookingStep3.email") || "Email Address"}</label>
              <Controller
                name="email"
                control={control}
                rules={{
                  required: t("bookingStep3.validationRequired") || "Email is required",
                  pattern: { value: /^\S+@\S+$/i, message: "Invalid email" }
                }}
                render={({ field }) => (
                  <input {...field} type="email" placeholder={t("bookingStep3.emailPlaceholder") || "Enter your email address"} className={inputClasses(errors.email)} />
                )}
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-3">{t("bookingStep3.phone") || "Phone Number"}</label>
              <Controller
                name="phone"
                control={control}
                rules={{ required: t("bookingStep3.validationRequired") || "Phone is required" }}
                render={({ field }) => (
                  <PhoneInput value={field.value} onChange={field.onChange} />
                )}
              />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">{t("bookingStep3.age") || "Age"}</label>
                <Controller
                  name="age"
                  control={control}
                  rules={{ required: t("bookingStep3.validationRequired") || "Age is required" }}
                  render={({ field }) => (
                    <CustomDropdown
                      {...field}
                      placeholder={t("bookingStep3.selectAge") || "Select your age"}
                      options={Array.from({ length: 80 }, (_, i) => ({ value: String(i + 18), label: String(i + 18) }))}
                    />
                  )}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">{t("bookingStep3.language") || "Language"}</label>
                <Controller
                  name="language"
                  control={control}
                  rules={{ required: t("bookingStep3.validationRequired") || "Language is required" }}
                  render={({ field }) => (
                    <CustomDropdown
                      {...field}
                      placeholder={t("bookingStep3.selectLanguage") || "Select a language"}
                      options={[
                        { value: "en", label: "English" },
                        { value: "fr", label: "French" },
                        { value: "ar", label: "Arabic" },
                      ]}
                    />
                  )}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">{t("bookingStep3.gender") || "Gender"}</label>
                <Controller
                  name="gender"
                  control={control}
                  render={({ field }) => (
                    <CustomDropdown
                      className="h-[50px]"
                      {...field}
                      placeholder={t("bookingStep3.selectGender") || "Select"}
                      options={[
                        { value: "male", label: t("bookingStep3.male") || "Male" },
                        { value: "female", label: t("bookingStep3.female") || "Female" },
                        { value: "other", label: "Other" },
                      ]}
                    />
                  )}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">{t("bookingStep4.adults") || "Adults"}</label>
                <Controller
                  name="adults"
                  control={control}
                  render={({ field }) => (
                    <CustomDropdown
                      className="h-[50px]"
                      {...field}
                      options={[1, 2, 3, 4, 5, 6, 7, 8].map(v => ({ value: v, label: String(v) }))}
                    />
                  )}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">{t("bookingStep4.infant") || "Infant"}</label>
                <Controller
                  name="infant"
                  control={control}
                  render={({ field }) => (
                    <CustomDropdown
                      className="h-[50px]"
                      {...field}
                      options={[0, 1, 2, 3].map(v => ({ value: v, label: String(v) }))}
                    />
                  )}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 py-2">
            <Controller
              name="travelingWithChildren"
              control={control}
              render={({ field }) => (
                <input
                  {...field}
                  type="checkbox"
                  id="travellingChild"
                  className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                  checked={field.value}
                  onChange={e => field.onChange(e.target.checked)}
                />
              )}
            />
            <label htmlFor="travellingChild" className="text-sm font-medium text-gray-600">Traveling with children</label>
          </div>

          {/* Conditional Sections */}
          {travelingWithChildren ? (
            <div className="space-y-6 animate-in slide-in-from-top-2 duration-300">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">Children</label>
                  <Controller
                    name="children"
                    control={control}
                    render={({ field }) => (
                      <CustomDropdown
                        className="h-[50px]"
                        {...field}
                        options={[0, 1, 2, 3, 4, 5].map(v => ({ value: v, label: String(v) }))}
                      />
                    )}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">Bag</label>
                  <Controller
                    name="bags"
                    control={control}
                    render={({ field }) => (
                      <CustomDropdown
                        className="h-[50px]"
                        {...field}
                        options={[0, 1, 2, 3, 4, 5].map(v => ({ value: v, label: String(v) }))}
                      />
                    )}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">Pets</label>
                  <Controller
                    name="pets"
                    control={control}
                    render={({ field }) => (
                      <CustomDropdown
                        className="h-[50px]"
                        {...field}
                        options={[0, 1, 2].map(v => ({ value: v, label: String(v) }))}
                      />
                    )}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">Number of Car Seat</label>
                  <Controller
                    name="carSeatNo"
                    control={control}
                    render={({ field }) => (
                      <CustomDropdown
                        className="h-[50px]"
                        {...field}
                        options={[0, 1, 2, 3, 4].map(v => ({ value: v, label: String(v) }))}
                      />
                    )}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">Age</label>
                  <Controller
                    name="childrenAge"
                    control={control}
                    render={({ field }) => (
                      <input {...field} placeholder="e.g. 2 Years" className={inputClasses(errors.childrenAge)} />
                    )}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">Weight</label>
                  <Controller
                    name="childrenWeight"
                    control={control}
                    render={({ field }) => (
                      <input {...field} placeholder="e.g. 16kg" className={inputClasses(errors.childrenWeight)} />
                    )}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">{t("bookingStep4.bags") || "Bag"}</label>
                <Controller
                  name="bags"
                  control={control}
                  render={({ field }) => (
                    <CustomDropdown
                      className="h-[50px]"
                      {...field}
                      options={[0, 1, 2, 3, 4, 5].map(v => ({ value: v, label: String(v) }))}
                    />
                  )}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">{t("bookingStep4.pets") || "Pets"}</label>
                <Controller
                  name="pets"
                  control={control}
                  render={({ field }) => (
                    <CustomDropdown
                      className="h-[50px]" F
                      {...field}
                      options={[0, 1, 2].map(v => ({ value: v, label: String(v) }))}
                    />
                  )}
                />
              </div>
            </div>
          )}

          <div className="pt-4">
            <div className="flex flex-row justify-between items-center gap-2 mb-2">
              <label className="text-sm font-bold text-gray-800">Special Services</label>
              <button
                type="button"
                className="text-sm font-semibold text-[#47B0F3] hover:text-[#2f98dd] transition-colors"
                onClick={() => setIsModalOpen(true)}
              >
                See Price Details
              </button>
            </div>
            <p className="text-sm text-gray-400 mb-6">Include optional services (Add-Ons) with your booking</p>
            <div className="flex flex-wrap gap-3">
              {specialServicesList.map(service => {
                const active = isSelected(service);
                return (
                  <button
                    key={service.key}
                    type="button"
                    onClick={() => toggleService(service)}
                    className={`px-5 py-2.5 rounded-[12px] text-xs font-bold transition-all border
                    ${active
                        ? "bg-[#EDF7FE] text-[#344256] border-[#47B0F3]"
                        : "bg-white text-gray-500 border-gray-200 hover:border-primary/50 shadow-sm"}`}
                  >
                    {service.label}
                  </button>
                );
              })}
            </div>
          </div>

          <ServiceEnhancementModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            selectedServices={selectedServices}
            onToggle={toggleService}
            passengerCount={travelerCount}
            services={specialServicesList}
          />

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">Special Instructions</label>
            <Controller
              name="specialInstructions"
              control={control}
              render={({ field }) => (
                <textarea
                  {...field}
                  rows={4}
                  placeholder="Any special needs or requests?"
                  className="w-full rounded-3xl border border-gray-200 p-6 text-base focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-inner bg-gray-50/30"
                />
              )}
            />
          </div>

          <div className="flex items-center justify-between pt-10 mt-6 border-t border-[#C5C8C9]">
            <button
              type="button"
              onClick={onBack}
              className="px-10 py-3.5 rounded-xl text-base font-bold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
            >
              {t("bookingStep2.back") || "Back"}
            </button>
            <button
              type="submit"
              className="px-12 py-3.5 rounded-xl text-base font-bold bg-gray-900 text-white hover:bg-black transition-all shadow-lg hover:shadow-xl active:scale-95"
            >
              {t("bookingStep2.proceed") || "Proceed"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
