import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import * as Location from "expo-location";
import { getDistance } from "geolib";
import { setLiveCoords, updateLocationData, updateSystemStatus } from "@/store/slices/geo.slice";
import { useAppDispatch, useAppSelector } from "../redux";
import { handleLocationFix, syncLocationStatus } from "@/utils/location";

const GEOCODE_THRESHOLD = 500;

export const useLocationTracker = () => {
  const dispatch = useAppDispatch();
  const { currentLocation, status } = useAppSelector(state => state.geo);
  const appState = useRef(AppState.currentState);
  const subscription = useRef<Location.LocationSubscription | null>(null);

  const handleUpdate = async (location: Location.LocationObject) => {
    const { latitude, longitude } = location.coords;

    dispatch(setLiveCoords({ latitude, longitude }));

    const distance = currentLocation.coords ? getDistance(currentLocation.coords, { latitude, longitude }) : Infinity;
    let address = currentLocation.address;

    if (distance > GEOCODE_THRESHOLD || !address) {
      try {
        const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (place) {
          const parts = [place.street || place.district || place.name, place.city].filter(Boolean);
          address = [...new Set(parts)].join(", ");
        }
      } catch (e) {
        console.log("Geocode failed");
      }
    }

    dispatch(updateLocationData({ coords: { latitude, longitude }, address, timestamp: Date.now() }));
  };

  useEffect(() => {
    const startTracking = async () => {
      if (subscription.current) {
        subscription.current.remove();
        subscription.current = null;
      }

      if (status.permission === "granted" && status.isGPSEnabled) {
        try {
          dispatch(updateSystemStatus({ isLocating: true }));
          const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
          console.log("Current Location:", current);
          await handleUpdate(current);
          dispatch(updateSystemStatus({ isLocating: false }));

          subscription.current = await Location.watchPositionAsync({ accuracy: Location.Accuracy.High, distanceInterval: 50 }, handleUpdate);
        } catch (err) {
          console.log(err);
        }
      }
    };

    startTracking();

    return () => subscription.current?.remove();
  }, [status.permission, status.isGPSEnabled]);

  useEffect(() => {
    syncLocationStatus(dispatch);

    const appStateSub = AppState.addEventListener("change", next => {
      if (appState.current.match(/inactive|background/) && next === "active") {
        syncLocationStatus(dispatch);
      }
      appState.current = next;
    });

    const interval = setInterval(() => syncLocationStatus(dispatch), 5000);

    return () => {
      appStateSub.remove();
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleLocationFix(dispatch, status.permission);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);
};
