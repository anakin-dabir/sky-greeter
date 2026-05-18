import { useCallback } from "react";
import { useSelector } from "react-redux";

/**
 * Hook that provides currency formatting based on user preferences.
 * Updates immediately when user changes currency in Settings.
 */
export function useCurrency() {
  const userCurrency = useSelector(state => state.auth?.user?.userPreferences?.currency) || "USD";

  const formatCurrency = useCallback(
    (value, currency) => {
      const code = currency || userCurrency;
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: code,
        maximumFractionDigits: 2,
      }).format(Number(value || 0));
    },
    [userCurrency]
  );

  return {
    currency: userCurrency,
    formatCurrency,
  };
}
