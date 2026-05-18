import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useForm, Controller } from "react-hook-form";
import DatePicker from "@/components/DateAndTime/DatePicker";
import Time from "@/components/DateAndTime/Time";

// reusable components
import PageMeta from "@/components/PageMeta";
import CustomDropdown from "@/components/CustomDropdown";

// icons
import { FaPlaneDeparture, FaPlaneArrival } from "react-icons/fa";
import { MdConnectingAirports } from "react-icons/md";
// image asset
import bookingImage from "@/assets/booking.webp";
import BookingStep3 from "@/components/BookingSteps/BookingStep3";
import BookingStep4 from "@/components/BookingSteps/BookingStep4";
import BookingStep5 from "@/components/BookingSteps/BookingStep5";
import BookingStep6 from "@/components/BookingSteps/BookingStep6";
import { useValidateFlightMutation } from "@ui/api";
import { SERVICE_TYPES_ENUM } from "@config";
import { callApi } from "@ui/utils";
import { AirportDropdown } from "./components/AirportDropdown";

const EMPTY_BOOKING_DEFAULTS = {
  reservationType: "",
  serviceType: "",
  airport: "",
  flightType: "",
  flightNo: "",
  airline: "",
  flightDate: "",
  time: "",
  airportCode: "",
  adults: 1,
  children: 0,
  infant: 0,
  bags: 0,
  pets: 0,
};

const STALE_FLIGHT_STATUSES = new Set([
  "CANCELLED",
  "CANCELED",
  "DIVERTED",
  "LANDED",
  "ARRIVED",
  "COMPLETED",
  "UNKNOWN",
]);

function normalizeCode(value) {
  return String(value || "").trim().toUpperCase();
}

function normalizeFlightStatus(value) {
  return String(value || "")
    .trim()
    .replace(/[\s-]+/g, "_")
    .toUpperCase();
}

function getExpectedAirportCode(reservationType, validatedFlight) {
  if (reservationType === "departing") return normalizeCode(validatedFlight?.departure?.iata);
  if (reservationType === "arrival") return normalizeCode(validatedFlight?.arrival?.iata);

  const departureCode = normalizeCode(validatedFlight?.departure?.iata);
  const arrivalCode = normalizeCode(validatedFlight?.arrival?.iata);
  return { departureCode, arrivalCode };
}

function getFlightValidationError(formData, validatedFlight) {
  const selectedAirportCode = normalizeCode(formData?.airport?.iata || formData?.airport?.icao || formData?.airportCode);
  const status = normalizeFlightStatus(validatedFlight?.status);
  const departureCode = normalizeCode(validatedFlight?.departure?.iata);
  const arrivalCode = normalizeCode(validatedFlight?.arrival?.iata);
  const hasScheduledTime = Boolean(validatedFlight?.departure?.scheduled || validatedFlight?.arrival?.scheduled);

  if (!selectedAirportCode) {
    return "Please select an airport before validating the flight.";
  }

  if (!validatedFlight?.flightNo) {
    return "We could not validate this flight. Please confirm the flight number and try again.";
  }

  if (!departureCode && !arrivalCode) {
    return "This flight could not be validated against an airport. Please confirm the flight number or try another flight.";
  }

  if (!hasScheduledTime) {
    return "This flight response is incomplete and cannot be used for booking. Please use a currently active scheduled flight.";
  }

  if (STALE_FLIGHT_STATUSES.has(status)) {
    return "This flight is stale for the selected airport. Please use an active flight.";
  }

  const expectedAirport = getExpectedAirportCode(formData?.reservationType, validatedFlight);

  if (typeof expectedAirport === "string") {
    if (expectedAirport !== selectedAirportCode) {
      return "This flight does not match the selected airport. Please choose the correct airport or flight.";
    }
    return null;
  }

  if (expectedAirport.departureCode !== selectedAirportCode && expectedAirport.arrivalCode !== selectedAirportCode) {
    return "This flight is not active for the selected airport. Please use a valid flight for that airport.";
  }

  return null;
}

function getValidatedFlightLegs(reservationType, validatedFlight) {
  const departure = validatedFlight?.departure || {};
  const arrival = validatedFlight?.arrival || {};

  if (reservationType === "departing") {
    return { activeLeg: departure, secondaryLeg: arrival };
  }

  if (reservationType === "arrival") {
    return { activeLeg: arrival, secondaryLeg: departure };
  }

  return { activeLeg: departure, secondaryLeg: arrival };
}

function deriveFlightDisplayFields(formData, validatedFlight) {
  const { activeLeg, secondaryLeg } = getValidatedFlightLegs(formData?.reservationType, validatedFlight);
  const selectedAirportCode = normalizeCode(formData?.airport?.iata || formData?.airport?.icao || formData?.airportCode);
  const otherAirportCode = normalizeCode(secondaryLeg?.iata);

  return {
    airline: validatedFlight?.airline || formData?.airline,
    airportCode: selectedAirportCode || normalizeCode(activeLeg?.iata),
    destinationCode: otherAirportCode,
    gate: activeLeg?.gate || "",
    terminal: activeLeg?.terminal || "",
    estimatedTime: activeLeg?.estimated || activeLeg?.scheduled || "",
    airportTerminal: formData?.airportTerminal || activeLeg?.terminal || "",
    specificZone: formData?.specificZone || activeLeg?.gate || "",
  };
}

export default function Booking() {
  const { t } = useTranslation();
  const [validateFlight, { isLoading: isValidatingFlight }] = useValidateFlightMutation();
  const [step, setStep] = useState(1);
  const [formValues, setFormValues] = useState(null);
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setError,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm({
    defaultValues: EMPTY_BOOKING_DEFAULTS,
  });

  const watchedAirport = watch("airport");

  useEffect(() => {
    sessionStorage.removeItem("booking");
    setStep(1);
    setFormValues(null);
    reset(EMPTY_BOOKING_DEFAULTS);
  }, [reset]);

  useEffect(() => {
    if (formValues) {
      reset(formValues);
    }
  }, [formValues, reset]);

  useEffect(() => {
    setValue("airportCode", watchedAirport?.iata || watchedAirport?.icao || "");
  }, [watchedAirport, setValue]);

  function storeSession(nextStep, data) {
    sessionStorage.setItem("booking", JSON.stringify({ step: nextStep, booking: { ...formValues, ...data } }));
  }

  const onSubmit = async data => {
    clearErrors("flightNo");

    const validatedFlight = await callApi(
      validateFlight,
      {
        flightNo: data.flightNo,
        airportCode: data?.airport?.iata || data?.airport?.icao || data?.airportCode || "",
        reservationType: data?.reservationType || "",
      },
      { serverError: true }
    );

    if (!validatedFlight) {
      setError("flightNo", { type: "server", message: "Unable to validate this flight number. Please confirm it and try again." });
      return;
    }

    const validationError = getFlightValidationError(data, validatedFlight);
    if (validationError) {
      setError("flightNo", { type: "server", message: validationError });
      return;
    }

    const nextData = {
      ...data,
      ...deriveFlightDisplayFields(data, validatedFlight),
      validatedFlight,
    };
    setFormValues(nextData);
    storeSession(2, nextData);
    goToStep(2);
  };

  const goToStep = newStep => {
    setStep(newStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <PageMeta title="Booking" description="Welcome to Worldwide Greeter" />

      <div className={`py-12 px-4 md:px-24 overflow-visible mt-28`}>

        {step === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-[1.75fr_1.25fr] gap-8 items-start">
            <div className="rounded-2xl overflow-hidden bg-white shadow-sm h-[700px] hidden sm:hidden md:block lg:block">
              <img src={bookingImage} alt={t("booking.imageAlt")} className="w-full h-full object-cover block rounded-2xl" />
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl self-start flex flex-col">
              <h3 className="text-black-main-heading text-lg font-semibold mb-6">{t("booking.title")}</h3>

              {/* trip type buttons */}
              <div className="flex flex-col sm:flex-col md:flex-col lg:flex-row gap-3 mb-1 p-1 rounded-xl">
                {[
                  { key: "departing", label: t("booking.departing"), Icon: FaPlaneDeparture },
                  { key: "arrival", label: t("booking.arrival"), Icon: FaPlaneArrival },
                  { key: "connecting", label: t("booking.connecting"), Icon: MdConnectingAirports },
                ].map(({ key, label, Icon }) => (
                  <Controller
                    key={key}
                    name="reservationType"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <button
                        type="button"
                        onClick={() => field.onChange(key)}
                        className={`flex-1 flex flex-col items-center justify-center gap-2 py-4 px-2 rounded-xl text-sm font-medium
                        border transition-all
                        ${field.value === key
                            ? "bg-primary-light text-primary border-primary shadow-[0_0_3px_var(--color-primary)]"
                            : "bg-white-background text-black border-transparent hover:bg-(--color-primary-light) hover:text-primary"
                          }`}
                      >
                        <Icon className={`text-2xl ${key === "connecting" ? "text-4xl rotate-[-40deg]" : ""}`} />
                        <span className="font-semibold">{label}</span>
                      </button>
                    )}
                  />
                ))}
              </div>
              {errors.reservationType && <p className="text-red-500 font-medium text-xs mb-4">{t("booking.validationTypeRequired")}</p>}

              <div className="space-y-4 flex-1">
                {/* Service */}
                <Controller
                  name="serviceType"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <div className="md:col-span-2">
                      <CustomDropdown
                        label={"Service"}
                        value={field.value}
                        onChange={field.onChange}
                        options={SERVICE_TYPES_ENUM}
                        placeholder={"Select Service"}
                        className={`w-full ${errors.serviceType ? "border-2 border-red-500" : ""}`}
                      />
                      {errors.serviceType && <p className="text-red-500 font-medium text-xs">{t("booking.serviceTypeRequired")}</p>}
                    </div>
                  )}
                />

                {/* Airport */}
                <Controller
                  name="airport"
                  control={control}
                  rules={{ required: true }}
                  render={({ field, fieldState }) => (
                    <AirportDropdown
                      label={t("booking.airport")}
                      placeholder={t("booking.selectAirport")}
                      value={field.value}
                      onChange={(airport) => {
                        field.onChange(airport);
                        setValue("airportCode", airport?.iata || airport?.icao || "", {
                          shouldDirty: true,
                          shouldTouch: true,
                        });
                      }}
                      hasError={!!fieldState.error}
                      errorText={t("booking.validationAirportRequired")}
                    />
                  )}
                />

                {/* Airport Code (optional helper input) */}
                <Controller
                  name="airportCode"
                  control={control}
                  render={({ field }) => (
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold mb-1 text-black-heading">{t("booking.airportCode", { defaultValue: "Airport Code" })}</label>
                      <input
                        {...field}
                        type="text"
                        readOnly
                        tabIndex={-1}
                        placeholder="Auto-filled from airport selection"
                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm bg-gray-50 text-gray-500 cursor-not-allowed focus:outline-none"
                      />
                    </div>
                  )}
                />

                {/* Flight Type */}
                <Controller
                  name="flightType"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <div className="md:col-span-2">
                      <CustomDropdown
                        label={t("booking.flightType")}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder={t("booking.selectFlightType")}
                        options={[
                          { value: "domestic", label: t("booking.flightTypeOptions.domestic") },
                          { value: "international", label: t("booking.flightTypeOptions.international") },
                        ]}
                        className={`w-full ${errors.flightType ? "border-2 border-red-500" : ""}`}
                      />
                      {errors.flightType && <p className="text-red-500 font-medium text-xs mt-1">{t("booking.validationFlightTypeRequired")}</p>}
                    </div>
                  )}
                />

                {/* Airline & Flight Number */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Controller
                    name="airline"
                    control={control}
                    rules={{ required: t("bookingStep2.validationRequired") }}
                    render={({ field }) => (
                      <div>
                        <label className="block text-sm font-semibold mb-1 text-black-heading">{t("bookingStep2.airline") || "Airline"}</label>
                        <input
                          {...field}
                          type="text"
                          placeholder={t("bookingStep2.airlinePlaceholder") || "Enter airline"}
                          className={`w-full rounded-xl px-4 py-3 text-sm focus:outline-none ${errors.airline ? "border-2 border-red-500 focus:ring-0" : "border border-gray-200 focus:ring-2 focus:ring-primary focus:border-blue-400"
                            }`}
                        />
                        {errors.airline && <p className="text-red-500 text-xs mt-1">{errors.airline.message}</p>}
                      </div>
                    )}
                  />

                  <Controller
                    name="flightNo"
                    control={control}
                    rules={{ required: t("bookingStep2.validationRequired") }}
                    render={({ field }) => (
                      <div>
                        <label className="block text-sm font-semibold mb-1 text-black-heading">{t("bookingStep2.flightNo") || "Flight Number"}</label>
                        <input
                          {...field}
                          type="text"
                          placeholder={t("bookingStep2.flightNoPlaceholder") || "e.g. FLT123456"}
                          className={`w-full rounded-xl px-4 py-3 text-sm focus:outline-none ${errors.flightNo ? "border-2 border-red-500 focus:ring-0" : "border border-gray-200 focus:ring-2 focus:ring-primary focus:border-blue-400"
                            }`}
                        />
                        {errors.flightNo && <p className="text-red-500 text-xs mt-1">{errors.flightNo.message}</p>}
                      </div>
                    )}
                  />
                </div>

                {/* Scheduled Date & Time */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Controller
                    name="flightDate"
                    control={control}
                    rules={{ required: t("bookingStep2.validationRequired") }}
                    render={({ field }) => (
                      <div>
                        <label className="block text-sm font-semibold mb-1 text-black-heading">Scheduled Date</label>
                        <DatePicker hasError={errors.flightDate} value={field.value} onChange={date => field.onChange(date)} />
                        {errors.flightDate && <p className="text-red-500 text-xs mt-1">{errors.flightDate.message}</p>}
                      </div>
                    )}
                  />

                  <Controller
                    name="time"
                    control={control}
                    rules={{ required: t("bookingStep2.validationRequired") }}
                    render={({ field }) => (
                      <div>
                        <label className="block text-sm font-semibold mb-1 text-black-heading">Scheduled Time</label>
                        <Time hasError={errors.time} value={field.value} onChange={field.onChange} />
                        {errors.time && <p className="text-red-500 text-xs mt-1">{errors.time.message}</p>}
                      </div>
                    )}
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-start">
                <button
                  type="submit"
                  disabled={isValidatingFlight}
                  className="btn-secondary-dark inline-flex items-center justify-center px-7 py-3 rounded-xl text-sm font-medium w-full lg:w-auto"
                >
                  {isValidatingFlight ? "Validating Flight..." : t("booking.proceed")}
                </button>
              </div>
            </form>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col items-center justify-center py-20">
            <p>Redirecting to Passenger Details...</p>
            <RedirectToStep3 goToStep={goToStep} />
          </div>
        )}

        {step === 3 && (
          <BookingStep3
            data={formValues}
            onBack={() => goToStep(1)}
            onProceed={data => {
              const finalData = { ...formValues, ...data };
              setFormValues(finalData);
              storeSession(4, finalData);
              goToStep(4);
            }}
          />
        )}

        {step === 4 && (
          <BookingStep4
            data={formValues}
            onBack={() => goToStep(3)}
            onProceed={data => {
              const finalData = { ...formValues, ...data };
              setFormValues(finalData);
              storeSession(5, finalData);
              goToStep(5);
            }}
          />
        )}

        {step === 5 && (
          <BookingStep5
            data={formValues}
            onBack={() => goToStep(4)}
            onProceed={data => {
              const finalData = { ...formValues, ...data };
              setFormValues(finalData);
              storeSession(6, finalData);
              goToStep(6);
            }}
          />
        )}

        {step === 6 && <BookingStep6 data={formValues} onBack={() => goToStep(5)} />}
      </div>
    </>
  );
}

function RedirectToStep3({ goToStep }) {
  useEffect(() => {
    goToStep(3);
  }, [goToStep]);
  return null;
}
