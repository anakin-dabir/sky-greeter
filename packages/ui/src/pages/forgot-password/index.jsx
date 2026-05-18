import { emailRule, useFormValidation } from "../../rhf";
import { Controller } from "react-hook-form";
import logo from "../../assets/logo/logo-light-bg-v2.svg";
import { callApi } from "../../utils";
import { useForgotPasswordMutation } from "../../api";
import { useState } from "react";
import SuccessSvg from "../../assets/svg/success.svg";
import { getEmailProviderLink } from "../../utils/getEmailProviderLink";
import { Link } from "react-router";
import { MoveLeft } from "lucide-react";

export function ForgotPasswordPage({ userDashboard = false, authRole = "user" }) {
  const [forgotPassword] = useForgotPasswordMutation();
  const [linkSent, linkSentSet] = useState(false);
  const [email, emailSet] = useState("");
  const { control, handleSubmit, isSubmitting, reset } = useFormValidation({
    defaultValues: { email: "" },
    onSubmit: async data => {
      await callApi(forgotPassword, { role: authRole, ...data }, { success: "Reset password link sent successfully", error: "Failed to send link, Try again!" }, res => {
        reset();
        linkSentSet(true);
        emailSet(data.email);
      });
    },
  });

  const inputClasses = hasError =>
    `rounded-xl border p-3.5 text-sm w-full 
   focus:outline-none 
   ${hasError ? "border-2 border-red-500 focus:ring-0" : "bg-gray-200 border border-gray-300 focus:ring-2 focus:ring-primary focus:border-blue-400"}`;

  const provider = getEmailProviderLink(email);
  return (
    <div className="bg-white-background w-full h-screen flex items-center justify-center">
      <div
        className={`rounded-xl bg-white shadow-lg px-4 xs:px-7 py-12 flex flex-col gap-8 w-[400px] max-xs:mx-2 max-xs:max-w-[400px] ${
          linkSent ? "xs:w-[660px]" : "xs:w-[460px]"
        }`}
      >
        <div className="flex flex-col gap-4">
          {linkSent ? (
            <div className="flex flex-col gap-4 items-center text-center">
              <img src={SuccessSvg} className="size-32" />
              <div className="text-4xl font-bold text-gray-700">Check your email</div>
              <div className="text-gray-600">
                If an account exists, a reset link has been sent to your email <span className="font-bold">{email}</span>
              </div>

              <button
                onClick={() => window.open(provider?.url, "_blank")}
                className={`btn-secondary-dark font-medium flex items-center justify-center rounded-full px-6 py-3`}
              >
                {provider?.label}
              </button>

              <div className="text-gray-600 text-sm">The reset link is valid for the next 30 minutes. If you don't see it, check your spam folder.</div>
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-2 items-center">
                <img src={logo} alt="WorldwideGreeter" className="w-36 h-[35px]" />
                <div className="flex flex-col w-full text-center items-center">
                  <div className="text-2xl font-bold text-gray-700">Forgot Password?</div>
                  <div className="text-gray-600 mt-2">Please Enter email associated with your account to get a reset password link</div>
                </div>
              </div>

              <div className="flex flex-col gap-5">
                <div>
                  <label className="block text-sm font-medium mb-1 text-black-heading">Email</label>
                  <Controller
                    name="email"
                    control={control}
                    rules={emailRule}
                    render={({ field, fieldState: { error } }) => {
                      return (
                        <>
                          <input {...field} type="email" placeholder="Please Enter email" className={inputClasses(!!error)} />
                          {!!error && <p className="text-red-500 text-xs mt-1">{error?.message}</p>}
                        </>
                      );
                    }}
                  />
                </div>

                <button
                  disabled={isSubmitting}
                  onClick={handleSubmit}
                  className={`btn-secondary-dark font-medium flex items-center justify-center rounded-full p-3`}
                >
                  {isSubmitting ? "Sending Link..." : "Request Reset Link"}
                </button>
              </div>
            </div>
          )}

          <Link
            to={userDashboard ? "/login" : "/"}
            onClick={() => linkSentSet(false)}
            className={`font-medium text-sm text-gray-700 flex gap-2 items-center justify-center hover:underline`}
          >
            <MoveLeft size={18} />
            <div>Back to login</div>
          </Link>
        </div>
      </div>
    </div>
  );
}
