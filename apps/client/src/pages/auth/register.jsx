// ------------------------- Imports -------------------------
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
import PageMeta from "@/components/PageMeta";
import { useTranslation } from "react-i18next";
import CustomDropdown from "@/components/CustomDropdown";
import PhoneInput from "@/components/PhoneInput";
import { useCustomerRegisterMutation } from "@ui/api";
import { Link, useNavigate } from "react-router";
import { callApi } from "@ui/utils";
import { GoogleLogin } from "./btns/GoogleLogin";
import SuccessSvg from "@ui/assets/svg/success.svg";
import { getEmailProviderLink } from "@ui/utils/getEmailProviderLink";
import { FaApple } from "react-icons/fa";
import { Check } from "lucide-react";

// ------------------------- Component -------------------------
export default function Register() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;
  const navigate = useNavigate();
  // ------------------------- States -------------------------
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  // ------------------------- React Hook Form -------------------------
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      title: "",
      firstName: "",
      lastName: "",
      email: "",
      phoneNo: "",
      password: "",
      confirmPassword: "",
    }
  });

  const passwordValue = watch("password", "");
  const titleValue = watch("title", "");
  const firstNameValue = watch("firstName", "");
  const lastNameValue = watch("lastName", "");
  const emailValue = watch("email", "");

  const [registerFn, { isLoading }] = useCustomerRegisterMutation();

  const [linkSent, linkSentSet] = useState(false);
  const [email, emailSet] = useState("");
  // ------------------------- Submit Handler -------------------------
  const onSubmit = async data => {
    await callApi(registerFn, data, { serverError: true }, () => {
      reset();
      linkSentSet(true);
      emailSet(data.email);
    });
  };

  // ------------------------- Password Validation Rules -------------------------
  const passwordChecks = [
    { label: t("signup.passwordRules.length"), valid: passwordValue.length >= 8 },
    { label: t("signup.passwordRules.uppercase"), valid: /[A-Z]/.test(passwordValue) },
    { label: t("signup.passwordRules.specialChar"), valid: /[!@#$%^&*(),?":{}|<>]/.test(passwordValue) },
    { label: t("signup.passwordRules.number"), valid: /\d/.test(passwordValue) },
    {
      label: t("signup.passwordRules.noNameOrEmail"),
      valid:
        passwordValue.length > 0 &&
        !passwordValue.toLowerCase().includes(firstNameValue.toLowerCase() || "___") &&
        !passwordValue.toLowerCase().includes(lastNameValue.toLowerCase() || "___") &&
        !passwordValue.toLowerCase().includes(emailValue.toLowerCase().split("@")[0] || "___"),
    },
  ];

  // ------------------------- Render -------------------------

  const provider = getEmailProviderLink(email);
  return (
    <>
      <PageMeta title="Register" description="Create your Worldwide Greeter Account" />

      <div className={`min-h-screen flex items-center justify-center px-4`}>
        <div className="bg-white-background shadow-[0_0_8px_rgba(112,144,176,0.20)] rounded-3xl p-5 md:p-8 w-full max-w-[600px] 2xl:max-w-3xl md:mt-32 md:mb-8">
          {linkSent ? (
            <div className="flex flex-col gap-6 items-center text-center py-4">
              <div className="bg-[#E9FFEA] p-6 rounded-full">
                <div className="bg-white rounded-full p-2 shadow-sm">
                  <Check className="size-10 text-[#4CAF50]" />
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-[28px] font-bold text-[#1A1A1A]">
                  {t("signup.checkEmail.title")}
                </h2>
                <p className="text-[#4D4D4D] text-sm max-w-sm mx-auto leading-relaxed">
                  {t("signup.checkEmail.description", { email })}
                </p>
              </div>

              <button
                onClick={() => window.open(provider?.url, "_blank")}
                className="w-full max-w-[200px] bg-[#001C34] text-white font-medium py-3.5 rounded-full hover:bg-opacity-90 transition-all shadow-md"
              >
                {t("signup.checkEmail.openGmail")}
              </button>

              <div className="space-y-6 w-full">
                <p className="text-[#4D4D4D] text-xs max-w-xs mx-auto">
                  {t("signup.checkEmail.footer")}
                </p>

                <button
                  onClick={() => navigate("/login")}
                  className="flex items-center justify-center gap-2 text-[#4D4D4D] text-sm font-bold hover:text-[#001C34] transition-colors mx-auto"
                >
                  <div className="w-5 h-5 rounded-full border-2 border-[#4D4D4D] flex items-center justify-center">
                    <div className="w-2.5 h-2.5 rounded-full border-t-2 border-l-2 border-[#4D4D4D] -rotate-45 ml-0.5" />
                  </div>
                  {t("signup.checkEmail.backToLogin")}
                </button>
              </div>
            </div>
          ) : (
            <>
              <h2 className="text-lg font-semibold text-black-main-heading mb-4">{t("signup.createAccount")}</h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Title Dropdown */}
                <div className="w-[35%]">
                  <label className="block text-sm font-medium text-black-heading mb-1">{t("signup.title")}</label>
                  <Controller
                    name="title"
                    control={control}
                    rules={{ required: t("signup.validation.validationTitle") || "Title is required" }}
                    render={({ field }) => (
                      <CustomDropdown
                        {...field}
                        options={[
                          { value: "Mr.", label: t("signup.titles.mr") },
                          { value: "Ms.", label: t("signup.titles.ms") },
                          { value: "Mrs.", label: t("signup.titles.mrs") },
                          { value: "Dr.", label: t("signup.titles.dr") },
                        ]}
                        placeholder={t("signup.selectTitle")}
                        className={errors.title ? "border-red-500" : ""}
                      />
                    )}
                  />
                  {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
                </div>

                {/* First & Last Name */}
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-black-heading mb-1">{t("signup.firstName")}</label>
                    <input
                      type="text"
                      placeholder="Enter first name"
                      className={`w-full rounded-xl px-4 py-2.5 text-sm font-medium text-black focus:outline-none ${errors.firstName
                        ? "border-2 border-red-500 focus:ring-0"
                        : "border border-gray-200 focus:ring-2 focus:ring-primary focus:border-blue-400"
                        }`}
                      {...register("firstName", { required: t("signup.validation.validationFirstName") })}
                    />
                    {errors.firstName && <p className="text-red-500 text-xs font-medium mt-1">{errors.firstName.message}</p>}
                  </div>

                  <div className="flex-1">
                    <label className="block text-sm font-medium text-black-heading mb-1">{t("signup.lastName")}</label>
                    <input
                      type="text"
                      placeholder="Enter last name"
                      className={`w-full rounded-xl px-4 py-2.5 text-sm font-medium text-black focus:outline-none ${errors.lastName
                        ? "border-2 border-red-500 focus:ring-0"
                        : "border border-gray-200 focus:ring-2 focus:ring-primary focus:border-blue-400"
                        }`}
                      {...register("lastName", { required: t("signup.validation.validationLastName") })}
                    />
                    {errors.lastName && <p className="text-red-500 text-xs font-medium mt-1">{errors.lastName.message}</p>}
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-black-heading mb-1">{t("signup.email")}</label>
                  <input
                    type="email"
                    placeholder={t("signup.emailPlaceholder")}
                    className={`w-full rounded-xl px-4 py-2.5 text-sm font-medium text-black focus:outline-none ${errors.email ? "border-2 border-red-500 focus:ring-0" : "border border-gray-200 focus:ring-2 focus:ring-primary focus:border-blue-400"
                      }`}
                    {...register("email", {
                      required: t("signup.validation.validationEmail"),
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: "Invalid email address"
                      }
                    })}
                  />
                  {errors.email && <p className="text-red-500 text-xs font-medium mt-1">{errors.email.message}</p>}
                </div>

                {/* Phone Number */}
                <div>
                  <label className="block text-sm font-medium text-black-heading mb-1">{t("signup.phone")}</label>
                  <Controller
                    name="phoneNo"
                    control={control}
                    rules={{
                      required: t("signup.validation.validationPhone"),
                      validate: val => {
                        const regex = /^\+\d{6,15}$/; // must start with +, 6-15 digits
                        return regex.test(val) || t("signup.validation.validationPhoneFormat");
                      },
                    }}
                    render={({ field }) => <PhoneInput {...field} onChange={val => field.onChange(val)} />}
                  />
                  <p className="text-[11px] text-[#8C8C8C] mt-1.5 font-medium leading-relaxed">
                    {t("signup.phoneNotification")}
                  </p>
                  {errors.phoneNo && <p className="text-red-500 text-xs font-medium mt-1">{errors.phoneNo.message}</p>}
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-black-heading mb-1">{t("signup.password")}</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter password"
                      className={`w-full rounded-xl px-4 py-2.5 text-sm font-medium text-black focus:outline-none ${errors.password
                        ? "border-2 border-red-500 focus:ring-0"
                        : "border border-gray-200 focus:ring-2 focus:ring-primary focus:border-blue-400"
                        }`}
                      {...register("password", {
                        required: t("signup.validation.validationPassword"),
                        minLength: { value: 8, message: "Too small, must have letters >=8" },
                        validate: (val) => passwordChecks.every(check => check.valid) || t("signup.passwordRules.warning")
                      })}
                    />
                    {!showPassword ? (
                      <EyeOff
                        className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 cursor-pointer text-paragraph"
                        onClick={() => setShowPassword(true)}
                      />
                    ) : (
                      <Eye className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 cursor-pointer text-paragraph" onClick={() => setShowPassword(false)} />
                    )}
                  </div>
                  {errors.password && <p className="text-red-500 text-xs font-medium mt-1">{errors.password.message}</p>}

                  {/* Password Rules Checklist */}
                  {passwordValue.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {!passwordChecks.every(check => check.valid) && (
                        <p className="text-red-500 text-[11px] font-medium leading-tight mb-2">
                          {t("signup.passwordRules.warning")}
                        </p>
                      )}
                      {passwordChecks.map((check, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <div className={`flex items-center justify-center w-6 h-6 rounded-full transition-colors ${check.valid ? 'bg-green-500' : 'bg-gray-200'}`}>
                            <Check className={`size-2.5 ${check.valid ? 'text-white' : 'text-[#001C34]'}`} strokeWidth={4} />
                          </div>
                          <span className={`text-[12px] transition-colors ${check.valid ? 'text-[#1A1A1A] font-medium' : 'text-[#8C8C8C]'}`}>
                            {check.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium text-black-heading mb-1">{t("signup.confirmPassword")}</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Cofirm your password"
                      className={`w-full rounded-xl px-4 py-2.5 text-sm font-medium text-black focus:outline-none ${errors.confirmPassword
                        ? "border-2 border-red-500 focus:ring-0"
                        : "border border-gray-200 focus:ring-2 focus:ring-primary focus:border-blue-400"
                        }`}
                      {...register("confirmPassword", {
                        required: t("signup.validation.validationConfirmPassword"),
                        validate: value => value === passwordValue || t("signup.validation.validationPasswordsMatch"),
                      })}
                    />
                    {!showConfirmPassword ? (
                      <EyeOff
                        className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 cursor-pointer text-paragraph"
                        onClick={() => setShowConfirmPassword(true)}
                      />
                    ) : (
                      <Eye
                        className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 cursor-pointer text-paragraph"
                        onClick={() => setShowConfirmPassword(false)}
                      />
                    )}
                  </div>
                  {errors.confirmPassword && <p className="text-red-500 text-xs font-medium mt-1">{errors.confirmPassword.message}</p>}
                </div>

                {/* Submit Button */}
                <button disabled={isLoading} type="submit" className="w-full py-2.5 rounded-full font-medium btn-secondary-dark">
                  {isLoading ? "Creating account ..." : t("signup.submit")}
                </button>
              </form>

              {/* Divider */}
              <div className="flex items-center gap-3 my-6">
                <div className="h-px bg-gray-200 flex-1"></div>
                <span className="text-xs text-secondary">{t("signup.or")}</span>
                <div className="h-px bg-gray-200 flex-1"></div>
              </div>

              {/* Social Logins */}
              <div className="flex gap-4 text-secondary flex-col md:flex-row mt-2">
                <GoogleLogin register />
                <button
                  type="button"
                  className="w-full bg-[#E6E8E9] flex items-center justify-center gap-3 border-[2px] border-[#D9DDDE] rounded-full py-3.5 text-sm font-medium text-[#001C34] transition-all shadow-"
                >
                  <FaApple className="size-5" />
                  {t("signup.apple")}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
