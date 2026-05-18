import { useState } from "react";
import { useForm } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
import { Link } from "react-router";
import PageMeta from "@/components/PageMeta";
import { useTranslation } from "react-i18next";
import { useLoginMutation } from "@ui/api";
import { callApi } from "@ui/utils";
import { useNavigate } from "react-router";
import { GoogleLogin } from "./btns/GoogleLogin";

export default function Login() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  const [login] = useLoginMutation();

  const onSubmit = async data => {
    await callApi(
      login,
      { role: "user", ...data },
      { success: "User Logged in successfully", serverError: true, error: "Invalid Credentials, Try Again" },
      () => {
        reset();
      }
    );
  };

  return (
    <>
      <PageMeta title="Login" description="Welcome Back to Worldwide Greeter" />
      <div className={`min-h-screen flex items-center justify-center px-4`}>
        <div className="bg-white-background shadow-[0_0_8px_rgba(112,144,176,0.20)] rounded-3xl p-5 md:p-8 w-full max-w-[600px] 2xl:max-w-3xl md:mt-32 md:mb-8">
          {/* Title */}
          <h2 className="text-lg font-semibold text-black-main-heading">{t("login.title")}</h2>
          <p className="text-sm text-black-heading mt-1">{t("login.subtitle")}</p>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-black-heading mb-1">
                {t("login.email")}
              </label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  placeholder={t("login.emailPlaceholder")}
                  className={`w-full rounded-xl px-4 py-2.5 text-sm font-medium text-black focus:outline-none ${errors.email ? "border-2 border-red-500 focus:ring-0" : "border border-gray-200 focus:ring-2 focus:ring-primary focus:border-blue-400"
                    }`}
                  {...register("email", {
                    required: t("login.validationEmailEmpty"),
                  })}
                />
              </div>
              {errors.email && <p className="text-red-500 font-medium text-xs mt-1">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-black-heading mb-1">
                {t("login.password")}
              </label>
              <div className="relative flex items-end justify-end">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={t("login.passwordPlaceholder")}
                  className={`w-full rounded-xl px-4 py-2.5 text-sm font-medium text-black focus:outline-none ${errors.password ? "border-2 border-red-500 focus:ring-0" : "border border-gray-200 focus:ring-2 focus:ring-primary focus:border-blue-400"
                    }`}
                  {...register("password", {
                    required: t("login.validationPasswordEmpty"),
                  })}
                />
                {!showPassword ? (
                  <EyeOff
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 cursor-pointer text-paragraph scale-x-[-1]"
                    onClick={() => setShowPassword(true)}
                  />
                ) : (
                  <Eye className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 cursor-pointer text-paragraph" onClick={() => setShowPassword(false)} />
                )}
              </div>
              {errors.password && <p className="text-red-500 text-xs font-medium mt-1">{errors.password.message}</p>}
              <div className="flex items-center justify-between mt-2">
                <Link to="/register" className="text-sm text-secondary hover:underline font-medium">
                  {t("login.createAccount")}
                </Link>

                <Link to="/forgot-password" className="text-sm text-secondary hover:underline font-medium">
                  {t("login.forgotPassword")}
                </Link>
              </div>

            </div>

            {/* Submit */}
            <button type="submit" className="w-full py-2.5 rounded-xl font-medium btn-secondary-dark">
              {t("login.submit")}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="h-px bg-gray-200 flex-1"></div>
            <span className="text-xs text-secondary">{t("login.or")}</span>
            <div className="h-px bg-gray-200 flex-1"></div>
          </div>

          {/* Social logins */}
          <div className="flex gap-3 text-secondary flex-col md:flex-row">
            <GoogleLogin />
            {/* <Link
            to="/auth/apple"
            className="w-full md:w-1/2 flex items-center justify-center gap-2 border-2 border-gray-300 rounded-xl py-2 text-sm bg-secondary-light font-medium hover:bg-primary-light hover:shadow-md transition"
          >
            <FaApple />
            {t("login.apple")}
          </Link> */}
          </div>
        </div>
      </div>
    </>
  );
}
