import React, { useState, useEffect } from "react";
import { GoogleMap, useJsApiLoader, DirectionsRenderer } from "@react-google-maps/api";

export function RouteMap({ tracking, bookingStatus }) {
  const apiKey = import.meta.env.VITE_GOOGLE_ROUTES_API_KEY || "";
  const [directions, setDirections] = useState(null);

  const currentLocation = tracking?.conciergeLocation || tracking?.currentLocation;
  const destination = tracking?.destination;

  const hasCurrentLocation = Number.isFinite(currentLocation?.latitude) && Number.isFinite(currentLocation?.longitude);
  const hasDestination = Number.isFinite(destination?.latitude) && Number.isFinite(destination?.longitude);

  const { isLoaded, loadError } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: apiKey,
    libraries: ["maps"],
  });

  useEffect(() => {
    if (!isLoaded || !hasCurrentLocation || !hasDestination) return;
    const directionsService = new window.google.maps.DirectionsService();
    directionsService.route(
      {
        origin: { lat: currentLocation.latitude, lng: currentLocation.longitude },
        destination: { lat: destination.latitude, lng: destination.longitude },
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === window.google.maps.DirectionsStatus.OK) {
          setDirections(result);
        }
      }
    );
  }, [isLoaded, hasCurrentLocation, hasDestination, currentLocation?.latitude, currentLocation?.longitude, destination?.latitude, destination?.longitude]);

  // No location yet — show waiting state without loading Maps API
  if (!hasCurrentLocation) {
    return (
      <div className="flex h-full min-h-[360px] flex-col items-center justify-center gap-3 bg-[#F8FAFC] rounded-[32px]">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DBEAFE]">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
        </div>
        <p className="text-[13px] text-[#94A3B8] font-medium">Enable location sharing to see the live map</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex h-full min-h-[360px] flex-col items-center justify-center gap-2 bg-[#F8FAFC] rounded-[32px]">
        <p className="text-[15px] font-semibold text-[#F5222D]">Failed to load Google Maps</p>
        <p className="text-[13px] text-[#94A3B8]">Ensure the Maps JavaScript API &amp; Directions API are enabled in your Google Cloud project.</p>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex h-full min-h-[360px] flex-col items-center justify-center gap-3 bg-[#F8FAFC] rounded-[32px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#3B82F6]" />
        <p className="text-[13px] text-[#94A3B8]">Loading map...</p>
      </div>
    );
  }

  const center = { lat: currentLocation.latitude, lng: currentLocation.longitude };

  return (
    <div className="relative h-full min-h-[360px] overflow-hidden bg-[#F8FAFC] rounded-[32px]">
      <GoogleMap
        mapContainerStyle={{ width: "100%", height: "100%", minHeight: "360px" }}
        center={center}
        zoom={14}
        options={{
          disableDefaultUI: true,
          zoomControl: true,
          mapId: "DEMO_MAP_ID",
          styles: [
            { featureType: "poi", stylers: [{ visibility: "off" }] }
          ]
        }}
      >
        {directions && (
          <DirectionsRenderer
            directions={directions}
            options={{
              polylineOptions: {
                strokeColor: "#3B82F6",
                strokeOpacity: 0.85,
                strokeWeight: 6,
              },
              suppressMarkers: false,
            }}
          />
        )}
      </GoogleMap>

      {directions?.routes?.[0]?.legs?.[0]?.duration?.text ? (
        <div className="absolute bottom-6 left-6 rounded-2xl bg-white px-5 py-3 shadow-lg z-10 animate-in fade-in slide-in-from-bottom duration-500">
          <span className="text-[13px] font-medium text-[#64748B]">ETA </span>
          <span className="text-[24px] font-bold text-[#001C34]">{directions.routes[0].legs[0].duration.text}</span>
        </div>
      ) : tracking?.route?.durationText ? (
        <div className="absolute bottom-6 left-6 rounded-2xl bg-white px-5 py-3 shadow-lg z-10 animate-in fade-in slide-in-from-bottom duration-500">
          <span className="text-[13px] font-medium text-[#64748B]">ETA </span>
          <span className="text-[24px] font-bold text-[#001C34]">{tracking.route.durationText}</span>
        </div>
      ) : null}
    </div>
  );
}
