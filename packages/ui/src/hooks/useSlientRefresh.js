import { useEffect, useRef } from "react";
import { useRefreshTokenMutation } from "../api";
import { decodeAccessToken, checkTokenExpiry } from "../utils";
import { useSelector } from "react-redux";

export const useSilentRefresh = () => {
  const intervalRef = useRef(null);
  const [refreshToken] = useRefreshTokenMutation();
  const { isAuthenticated } = useSelector(state => state.auth);

  const checkAndRefresh = async () => {
    const currentToken = decodeAccessToken();
    if (!currentToken?.exp) return;

    if (checkTokenExpiry(currentToken.exp, 300)) {
      await refreshToken().unwrap().catch(() => {});
    }
  };

  useEffect(() => {
    const startInterval = () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(checkAndRefresh, 60 * 1000);
    };

    const stopInterval = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopInterval();
      } else if (isAuthenticated) {
        checkAndRefresh();
        startInterval();
      }
    };

    if (isAuthenticated) {
      checkAndRefresh();
      startInterval();
    }

    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      stopInterval();
    };
  }, [isAuthenticated]);
};
