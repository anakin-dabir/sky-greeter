import { useEffect, useState } from "react";

export const useTestLoading = (timer = 1000) => {
  const [loading, loadingSet] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => {
      loadingSet(false);
    }, timer);

    return () => clearImmediate(timeout);
  }, []);

  return { loading };
};
