import { useForm, Controller, useWatch } from "react-hook-form";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import CustomDropdown from "../CustomDropdown";
import ProgressHeader from "./ProgressHeader";
import DatePicker from "../DateAndTime/DatePicker";
import Time from "../DateAndTime/Time";

export default function BookingStep2({ data, onBack, type, onProceed }) {
  const { t } = useTranslation();
  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      flightNo: data?.flightNo ?? "",
      airline: data?.airline ?? "",
      flightDate: data?.flightDate ?? "",
      time: data?.time ?? "",
      hasDriver: data?.hasDriver ?? "no",
      companyName: data?.companyName ?? "",
      confirmNumber: data?.confirmNumber ?? "",
      driverName: data?.driverName ?? "",
      contactDetails: data?.contactDetails ?? "",
    },
  });
  useEffect(() => {
    if (data) {
      reset(data);
    }
  }, [data, reset]);

  const hasDriver = useWatch({ control, name: "hasDriver" });

  const titles = {
    departing: t("bookingStep2.departingFlightInfo"),
    connecting: t("bookingStep2.connectingFlightInfo"),
    arrival: t("bookingStep2.arrivalFlightInfo"),
  };

  const onSubmit = data => {
    console.log("Step 2 data:", data);
    onProceed?.(data);
  };

  // shared input styles
  const inputClasses = hasError =>
    `rounded-xl border px-4 py-3 text-sm w-full 
   focus:outline-none 
   ${hasError ? "border-2 border-red-500 focus:ring-0" : "border border-gray-200 focus:ring-2 focus:ring-primary focus:border-blue-400"}`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-white-background rounded-2xl shadow-sm p-6">
      <ProgressHeader step={1} t={t} />
      {/* Title */}
      <h3 className="text-lg font-semibold mb-6">{titles[type] || t("bookingStep2.departingFlightInfo")}</h3>

      {/* Grid form with labels */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1 text-black-heading">{t("bookingStep2.flightNo")}</label>
          <Controller
            name="flightNo"
            control={control}
            rules={{ required: t("bookingStep2.validationRequired") }}
            render={({ field }) => <input {...field} type="text" placeholder="0" className={inputClasses(errors.flightNo)} />}
          />
          {errors.flightNo && <p className="text-red-500 text-xs mt-1">{errors.flightNo.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1 text-black-heading">{t("bookingStep2.airline")}</label>
          <Controller
            name="airline"
            control={control}
            rules={{ required: t("bookingStep2.validationRequired") }}
            render={({ field }) => <input {...field} type="text" placeholder="0" className={inputClasses(errors.airline)} />}
          />
          {errors.airline && <p className="text-red-500 text-xs mt-1">{errors.airline.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1 text-black-heading">{t("bookingStep2.date")}</label>
          <Controller
            name="flightDate"
            control={control}
            rules={{ required: t("bookingStep2.validationRequired") }}
            render={({ field }) => (
              <div>
                <DatePicker hasError={errors.flightDate} value={field.value} onChange={date => field.onChange(date)} />
                {errors.flightDate && <p className="text-red-500 text-xs mt-1">{errors.flightDate.message}</p>}
              </div>
            )}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1 text-black-heading">{t("bookingStep2.time")}</label>
          <Controller
            name="time"
            control={control}
            rules={{ required: "Time is required" }}
            render={({ field }) => <Time hasError={errors.time} value={field.value} onChange={field.onChange} />}
          />
          {errors.time && <p className="text-red-500 text-xs mt-1">{errors.time.message}</p>}
        </div>
      </div>

      {/* Driver dropdown */}
      <div className="mb-6 md:w-64">
        <Controller
          name="hasDriver"
          control={control}
          rules={{ required: t("bookingStep2.validationRequired") }}
          render={({ field }) => (
            <CustomDropdown
              {...field}
              label={t("bookingStep2.haveDriver")}
              value={field.value}
              onChange={field.onChange}
              options={[
                { value: "yes", label: t("bookingStep2.yes") },
                { value: "no", label: t("bookingStep2.no") },
              ]}
              placeholder={t("bookingStep2.selectDriverOption")}
              className={`${errors.hasDriver ? "border-2 border-red-500" : "border-gray-300"}`}
            />
          )}
        />
        {errors.hasDriver && <p className="text-red-500 text-xs mt-1">{errors.hasDriver.message}</p>}
      </div>

      {/* Driver details row (conditional) */}
      {hasDriver === "yes" && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {["companyName", "confirmNumber", "driverName", "contactDetails"].map(fieldName => {
            return (
              <div key={fieldName}>
                <label className="block text-sm font-medium mb-1 text-black-heading">{t(`bookingStep2.${fieldName}`)}</label>
                <Controller
                  name={fieldName}
                  control={control}
                  rules={{
                    required: { value: true, message: t(`bookingStep2.${fieldName}`) },
                    ...(fieldName === "contactDetails" && {
                      pattern: {
                        value: /^[0-9+-]*$/,
                        message: t("bookingStep3.onlyPhoneChars") || "Invalid contact number",
                      },
                    }),
                  }}
                  render={({ field, fieldState: { error } }) => {
                    return (
                      <div>
                        <input
                          {...field}
                          type="text"
                          placeholder={t(`bookingStep2.${fieldName}`)}
                          className={inputClasses(errors[fieldName])}
                          onChange={e => {
                            if (fieldName === "contactDetails") {
                              const filtered = e.target.value.replace(/[^0-9+-]/g, "");
                              field.onChange(filtered);
                            } else {
                              field.onChange(e.target.value);
                            }
                          }}
                        />
                        {!!error && <p className="text-red-500 text-xs mt-1">{error.message}</p>}
                      </div>
                    );
                  }}
                />
              </div>
            );
          })}
        </div>
      )}
      {/* Gray line above buttons */}
      <div className="my-6 h-px bg-gray-300"></div>

      {/* Buttons */}
      <div className="flex justify-between mt-2">
        <button type="button" onClick={onBack} className="bg-gray-200 px-6 py-3 rounded-xl text-sm font-medium">
          {t("bookingStep2.back")}
        </button>
        <button type="submit" className="btn-secondary-dark px-5 py-2 rounded-xl">
          {t("bookingStep2.proceed")}
        </button>
      </div>
    </form>
  );
}
