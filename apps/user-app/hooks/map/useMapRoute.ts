import { useEffect, useMemo, useRef } from "react";
import * as geolib from "geolib";
import { useAppDispatch, useAppSelector } from "../redux";
import { saveRouteCache } from "@/store/slices/geo.slice";
import { Coords } from "@/types";
import { useCalculateRouteMutation } from "@/api";

const STRAY_THRESHOLD_METERS = 100;
const RECHECK_INTERVAL_MS = 5000;
const ARRIVAL_THRESHOLD_METERS = 300;

interface RouteProps {
  bookingId?: string;
  destination: Coords;
  skip?: boolean;
}

export const useMapRoute = ({ bookingId, destination, skip }: RouteProps) => {
  const [calculateRoute, { isLoading }] = useCalculateRouteMutation();
  const { routeCache, liveCoords, currentLocation } = useAppSelector(s => s.geo);
  const dispatch = useAppDispatch();

  const cachedRoute = bookingId ? routeCache[bookingId] : undefined;

  const lastCheckTime = useRef(0);
  const isRequestInProgress = useRef(false);

  const userCoords: Coords | null = useMemo(
    () => liveCoords ?? (currentLocation?.coords ? { latitude: currentLocation.coords.latitude, longitude: currentLocation.coords.longitude } : null),
    [liveCoords]
  );

  const distanceToDestination = useMemo(() => {
    if (!userCoords || !destination) return null;
    return geolib.getDistance(
      { latitude: userCoords.latitude, longitude: userCoords.longitude },
      { latitude: destination.latitude, longitude: destination.longitude }
    );
  }, [userCoords?.latitude, userCoords?.longitude, destination?.latitude]);

  const isAlreadyThere = distanceToDestination !== null && distanceToDestination < ARRIVAL_THRESHOLD_METERS;
  const effectiveSkip = skip || isAlreadyThere;

  const fetchRoute = async (origin: Coords) => {
    if (!bookingId || isRequestInProgress.current) return;

    try {
      isRequestInProgress.current = true;
      const result = await calculateRoute({
        origin: { latitude: origin.latitude, longitude: origin.longitude },
        destination: { latitude: destination.latitude, longitude: destination.longitude },
        vehicleType: "car",
      }).unwrap();

      if (result?.data) {
        dispatch(saveRouteCache({ bookingId, routeData: result.data }));
      }
    } catch (err) {
      console.error("Route calculation failed", err);
    } finally {
      isRequestInProgress.current = false;
    }
  };

  useEffect(() => {
    if (effectiveSkip || !bookingId || cachedRoute || isRequestInProgress.current || !userCoords) return;
    fetchRoute(userCoords);
  }, [bookingId, !!cachedRoute, !!userCoords, effectiveSkip]);

  useEffect(() => {
    if (effectiveSkip || !bookingId || !cachedRoute || !userCoords) return;

    const now = Date.now();
    if (now - lastCheckTime.current < RECHECK_INTERVAL_MS) return;
    lastCheckTime.current = now;

    const pathPoints = cachedRoute.path || [];
    if (pathPoints.length === 0) return;

    const isStillOnPath = pathPoints.some((point: Coords) => {
      const distance = geolib.getDistance(
        { latitude: userCoords.latitude, longitude: userCoords.longitude },
        { latitude: point.latitude, longitude: point.longitude }
      );
      return distance < STRAY_THRESHOLD_METERS;
    });

    if (!isStillOnPath && !isRequestInProgress.current) {
      lastCheckTime.current = now;
      fetchRoute(userCoords);
    }
  }, [userCoords?.latitude, userCoords?.longitude, !!cachedRoute, effectiveSkip]);

  return {
    isInitialLoading: !effectiveSkip && isLoading && !cachedRoute,
    isBackgroundRefreshing: !effectiveSkip && isLoading && !!cachedRoute,
    cachedRoute,
    userCoords,
  };
};
