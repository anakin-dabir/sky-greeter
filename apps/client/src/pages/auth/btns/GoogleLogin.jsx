import { useGoogleLogin } from "@react-oauth/google";
import { useGoogleLoginMutation } from "@ui/api";
import { toast } from "@ui/components";
import { callApi } from "@ui/utils";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FaGoogle } from "react-icons/fa";
import { useNavigate } from "react-router";
import { useLocation } from "react-router";

export function GoogleLogin({ register = false }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [googleLogin] = useGoogleLoginMutation();
  const [loading, loadingSet] = useState(false);

  const restrictRedirect = ["/login", "/register"];

  const login = useGoogleLogin({
    onSuccess: async response => {
      const shouldRedirect = !restrictRedirect.includes(pathname);
      const redirect = shouldRedirect ? pathname : "/";

      loadingSet(true);
      await callApi(
        googleLogin,
        { accessToken: response.access_token },
        {
          error: "Login failed, Try Again!",
          success: "Logged In Successfully",
        },
        () => navigate(redirect),
        () => loadingSet(false)
      );
    },
    onError: () => {
      toast.error("Login failed, Try Again");
    },
  });

  const { t } = useTranslation();
  return (
    <button
      disabled={loading}
      onClick={login}
      className="disabled:cursor-default! w-full flex items-center justify-center gap-2 border-2 border-gray-300 rounded-full py-2 text-sm bg-secondary-light font-medium hover:bg-primary-light hover:shadow-md transition"
    >
      <svg width="18" height="18" viewBox="0 0 48 48">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.33 1.54 7.78 2.83l5.67-5.67C33.64 3.12 29.2 1 24 1 14.64 1 6.73 6.73 3.69 14.99l6.99 5.42C12.3 13.45 17.7 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.1 24.5c0-1.63-.15-3.2-.43-4.73H24v9.01h12.45c-.54 2.9-2.18 5.36-4.64 7.01l7.19 5.58C42.91 37.36 46.1 31.45 46.1 24.5z" />
        <path fill="#FBBC05" d="M10.68 28.41c-.48-1.45-.76-2.99-.76-4.41s.27-2.96.76-4.41l-6.99-5.42C2.01 17.15 1 20.46 1 24s1.01 6.85 2.69 9.83l6.99-5.42z" />
        <path fill="#34A853" d="M24 47c6.2 0 11.4-2.05 15.2-5.63l-7.19-5.58c-2 1.35-4.56 2.15-8.01 2.15-6.3 0-11.7-3.95-13.32-9.41l-6.99 5.42C6.73 41.27 14.64 47 24 47z" />
      </svg>

      {loading ? "Signing In..." : register ? t("signup.google") : t("login.google")}
    </button>
  );
}
