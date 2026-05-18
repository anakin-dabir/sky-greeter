import { useFormValidation } from "../../rhf";
import { Controller, useWatch } from "react-hook-form";
import logo from "../../assets/logo/logo-light-bg-v2.svg";
import { callApi } from "../../utils";
import { useLazyVerifyResetPasswordTokenQuery, useResetPasswordMutation } from "../../api";
import { useState, useEffect } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { EyeOff, Eye } from "lucide-react";
import { Loader, InvalidToken } from "../../components";
import SuccessSvg from "../../assets/svg/success.svg";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { logoutThunk } from "../../hooks";

export function ResetPasswordPage({ userDashboard = false, authRole = "user" }) {
  const { sessionValid, loading: sessionLoading } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const { token } = useParams();
  const [searchParams] = useSearchParams();

  const [verifyToken] = useLazyVerifyResetPasswordTokenQuery();
  const [resetPassword] = useResetPasswordMutation();

  const [loading, loadingSet] = useState(true);
  const [valid, validSet] = useState(false);
  const [linkSent, linkSentSet] = useState(false);

  useEffect(() => {
    if (sessionValid) {
      dispatch(logoutThunk());
    }
  }, [sessionValid, dispatch]);

  useEffect(() => {
    if (sessionLoading || !token || token?.length < 11) return;
    async function verify() {
      try {
        const result = await verifyToken({ token, role: authRole }).unwrap();
        if (result.data) validSet(true);
      } catch (err) {
        validSet(false);
      } finally {
        loadingSet(false);
      }
    }
    verify();
  }, [token, sessionLoading]);

  if (!token || token?.length < 11) return <InvalidToken />;

  const { control, handleSubmit, isSubmitting, reset } = useFormValidation({
    defaultValues: { password: "", confirmPassword: "" },
    onSubmit: async data => {
      await callApi(
        resetPassword,
        { password: data.password, token, role: authRole },
        {
          success: isInvite ? "Account activated successfully!" : "Password has been changed successfully!",
          error: "Failed to process request, Try again!",
        },
        () => {
          reset();
          linkSentSet(true);
        }
      );
    },
  });

  const passwordVal = useWatch({ control, name: "password" });
  const isInvite = searchParams.get("type") === "invite";

  const config = {
    title: isInvite ? "Welcome to WorldWideGreeter" : "Reset Password",
    subtitle: isInvite ? "Set your secure password to activate your account" : "Please enter your new password",
    submitBtn: isInvite ? "Activate Account" : "Reset Password",
    successTitle: isInvite ? "Account Activated" : "Password Reset",
    successMsg: isInvite
      ? "Your account is now active. Click below to access the dashboard."
      : "Your password has been successfully reset. Click below to login.",
    loginLink: userDashboard ? "/login" : "/",
  };

  return sessionLoading || loading ? (
    <Loader />
  ) : !valid ? (
    <InvalidToken />
  ) : (
    <div className="bg-white-background w-full h-screen flex items-center justify-center">
      <div
        className={`rounded-xl bg-white shadow-lg px-4 xs:px-7 py-12 flex flex-col gap-8 w-[400px] max-xs:mx-2 max-xs:max-w-[400px] ${
          linkSent ? "xs:w-[660px]" : "xs:w-[460px]"
        }`}
      >
        {linkSent ? (
          <div className="flex flex-col gap-4 items-center text-center">
            <img src={SuccessSvg} className="size-32" />

            <div className="text-4xl font-bold text-gray-700">{config.successTitle}</div>
            <div className="text-gray-600">{config.successMsg}</div>

            <Link to={config.loginLink} className={`btn-secondary-dark font-medium flex items-center justify-center rounded-full px-6 py-3`}>
              Click to Login
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-2 items-center">
              <img src={logo} alt="WorldwideGreeter" className="w-36 h-[35px]" />
              <div className="flex flex-col w-full text-center items-center">
                <div className="text-2xl font-bold text-gray-700">{config.title}</div>
                <div className="text-gray-600 mt-2">{config.subtitle}</div>
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <Input
                rules={{
                  required: "New Password is required",
                  minLength: { value: 6, message: "Too small, must have letters >=6" },
                }}
                control={control}
                name="password"
                label={isInvite ? "Create Password" : "New Password"}
                placeholder="Enter password"
              />
              <Input
                rules={{
                  required: "Confirm Password is required",
                  validate: value => value === passwordVal || "Password is not matched",
                }}
                control={control}
                name="confirmPassword"
                label="Confirm Password"
                placeholder="Confirm password"
              />

              <button
                disabled={isSubmitting}
                onClick={handleSubmit}
                className={`btn-secondary-dark font-medium flex items-center justify-center rounded-full p-3`}
              >
                {isSubmitting ? "Processing..." : config.submitBtn}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Input({ control, label, name, rules, placeholder = "" }) {
  const [showPassword, showPasswordSet] = useState(false);

  const inputClasses = hasError =>
    `rounded-xl border p-3.5 text-sm w-full 
   focus:outline-none 
   ${
     hasError
       ? "border-2 border-red-500 focus:ring-0"
       : "bg-gray-100 border border-gray-300 focus:bg-white focus:ring-1 focus:ring-primary focus:border-blue-400"
   }`;

  return (
    <div>
      <label className="block text-sm font-medium mb-1 text-black-heading">{label}</label>
      <Controller
        name={name}
        control={control}
        rules={rules}
        render={({ field, fieldState: { error } }) => {
          return (
            <>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} {...field} placeholder={placeholder} className={inputClasses(!!error)} />
                {!showPassword ? (
                  <EyeOff
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 cursor-pointer text-paragraph scale-x-[-1]"
                    onClick={() => showPasswordSet(true)}
                  />
                ) : (
                  <Eye className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 cursor-pointer text-paragraph" onClick={() => showPasswordSet(false)} />
                )}
              </div>
              {!!error && <p className="text-red-500 text-xs mt-1">{error?.message}</p>}
            </>
          );
        }}
      />
    </div>
  );
}
