import { useMemo } from "react";

export const useMapPolylines = (cachedRoute: any) => {
  return useMemo(() => {
    if (!cachedRoute?.path?.length) return [];
    return [
      { id: "route-outer", coordinates: cachedRoute.path, color: "#0000FF", width: 18 },
      { id: "route-inner", coordinates: cachedRoute.path, color: "#0096FF", width: 14 },
    ];
  }, [cachedRoute]);
};
