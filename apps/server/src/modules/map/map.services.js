import axios from "axios";
import polyline from "@mapbox/polyline";

const ROUTES_URL = "https://routes.googleapis.com/directions/v2:computeRoutes";

/**
 * Fetches and decodes a route between two points using Google Routes API v2
 * @param {Object} origin - { lat: number, lng: number }
 * @param {Object} destination - { lat: number, lng: number }
 * @param {string} mode - 'DRIVE' | 'TWO_WHEELER' | 'WALK'
 */
export const getTripRoute = async (origin, destination, mode = "DRIVE") => {
  const request = {
    origin: {
      location: {
        latLng: { latitude: origin.latitude, longitude: origin.longitude },
      },
    },
    destination: {
      location: {
        latLng: { latitude: destination.latitude, longitude: destination.longitude },
      },
    },
    travelMode: mode,
    routingPreference: "TRAFFIC_AWARE",
    computeAlternativeRoutes: false,
  };

  try {
    const { data } = await axios.post(ROUTES_URL, request, {
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": process.env.GOOGLE_ROUTES_API_KEY,
        "X-Goog-FieldMask": "routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline",
      },
      timeout: 15000,
    });

    if (!data?.routes || data.routes.length === 0) {
      throw new Error("No routes found");
    }

    const {
      duration,
      distanceMeters,
      polyline: { encodedPolyline },
    } = data.routes[0];

    const decodedPoints = polyline.decode(encodedPolyline);
    const path = decodedPoints.map(([lat, lng]) => ({
      latitude: lat,
      longitude: lng,
    }));

    const seconds = duration ? parseFloat(duration) : 0;

    return {
      path,
      distanceKm: distanceMeters ? (distanceMeters / 1000).toFixed(2) : "0.00",
      durationSeconds: Math.floor(seconds),
      durationText: seconds > 0 ? `${Math.ceil(seconds / 60)} mins` : "N/A",
    };
  } catch (error) {
    console.error("❌ Routes API v2 Error:", error?.response?.data || error.message);
    throw error;
  }
};
