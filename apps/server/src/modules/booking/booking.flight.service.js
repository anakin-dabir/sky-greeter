import { logger } from "../../utils/logger.js";

const AVIATIONSTACK_BASE = (process.env.AVIATIONSTACK_BASE_URL || "https://api.aviationstack.com/v1").replace(/\/+$/, "");
const API_KEY = process.env.AVIATIONSTACK_API_KEY;
const WEBHOOK_URL = process.env.FLIGHT_WEBHOOK_URL;

const normalizeFlightNo = value => String(value || "").replace(/\s+/g, "").toUpperCase();
const extractNumericFlightNo = value => {
  const normalized = normalizeFlightNo(value);
  const numericOnly = normalized.replace(/^[A-Z0-9]{2}/, "");
  if (/^\d{1,4}[A-Z]?$/.test(numericOnly)) return numericOnly;
  if (/^\d{1,4}[A-Z]?$/.test(normalized)) return normalized;
  return "";
};

const normalizeEndpoint = data => ({
  iata: data?.iata || null,
  scheduled: data?.scheduled || null,
  estimated: data?.estimated || null,
  delay: Number.isFinite(data?.delay) ? data.delay : null,
  gate: data?.gate || null,
  terminal: data?.terminal || null,
});

const computeDelayMinutes = (scheduled, estimated, providedDelay) => {
  if (Number.isFinite(providedDelay)) return providedDelay;
  if (!scheduled || !estimated) return null;

  const scheduledAt = new Date(scheduled).getTime();
  const estimatedAt = new Date(estimated).getTime();
  if (Number.isNaN(scheduledAt) || Number.isNaN(estimatedAt)) return null;

  return Math.round((estimatedAt - scheduledAt) / 60000);
};

const deriveStatus = flight => {
  if (flight?.flight_status) return flight.flight_status;
  if (flight?.status) return flight.status;
  if (flight?.arrival?.actual) return "arrived";
  if (flight?.departure?.actual || flight?.departure?.estimated) return "en-route";
  if (flight?.departure?.scheduled) return "scheduled";
  return "unknown";
};

const mapAviationStackFlight = flight => {
  const departureScheduled = flight?.departure?.scheduled || null;
  const departureEstimated = flight?.departure?.estimated || departureScheduled;
  const arrivalScheduled = flight?.arrival?.scheduled || null;
  const arrivalEstimated = flight?.arrival?.estimated || arrivalScheduled;

  return {
    status: deriveStatus(flight),
    flightNo: flight?.flight?.iata || flight?.flight?.icao || null,
    airline: flight?.airline?.iata || flight?.airline?.name || null,
    departure: normalizeEndpoint({
      iata: flight?.departure?.iata || null,
      scheduled: departureScheduled,
      estimated: departureEstimated,
      delay: computeDelayMinutes(departureScheduled, departureEstimated, flight?.departure?.delay),
      gate: flight?.departure?.gate || null,
      terminal: flight?.departure?.terminal || null,
    }),
    arrival: normalizeEndpoint({
      iata: flight?.arrival?.iata || null,
      scheduled: arrivalScheduled,
      estimated: arrivalEstimated,
      delay: computeDelayMinutes(arrivalScheduled, arrivalEstimated, flight?.arrival?.delay),
      gate: flight?.arrival?.gate || null,
      terminal: flight?.arrival?.terminal || null,
    }),
  };
};

const getMatchingFlight = (flights, requestedFlightNo) => {
  const normalizedRequested = normalizeFlightNo(requestedFlightNo);
  return flights.find(flight => {
    const candidates = [flight?.flight?.iata, flight?.flight?.icao, flight?.flight?.number];
    return candidates.some(candidate => normalizeFlightNo(candidate) === normalizedRequested);
  }) || flights[0];
};

const fetchAviationStackFlights = async searchParams => {
  const url = new URL(`${AVIATIONSTACK_BASE}/flights`);
  url.searchParams.set("access_key", API_KEY);
  url.searchParams.set("limit", "25");

  Object.entries(searchParams || {}).forEach(([key, value]) => {
    if (value) url.searchParams.set(key, String(value));
  });

  const res = await fetch(url, {
    headers: { Accept: "application/json" },
  });
  const json = await res.json();
  const flights = Array.isArray(json?.data) ? json.data : [];

  logger.log("[AVIATIONSTACK] Flight lookup response", {
    searchParams,
    ok: res.ok,
    error: json?.error || json?.message || null,
    flights: flights.length,
  });

  if (!res.ok) {
    throw new Error(json?.error?.message || json?.error || json?.message || "AviationStack request failed");
  }

  return flights;
};

const buildDummyFlightStatus = (flightNo, { airportCode = null, reservationType = null } = {}) => {
  const normalizedFlightNo = normalizeFlightNo(flightNo);
  const nowIso = new Date().toISOString();
  const departureIata = reservationType === "arrival" ? null : airportCode || null;
  const arrivalIata = reservationType === "departing" ? null : airportCode || null;
  const airline = normalizedFlightNo.replace(/[0-9].*$/, "").slice(0, 3) || null;

  return {
    fallback: true,
    status: "scheduled",
    flightNo: normalizedFlightNo || null,
    airline,
    departure: normalizeEndpoint({
      iata: departureIata,
      scheduled: nowIso,
      estimated: nowIso,
      delay: null,
      gate: null,
      terminal: null,
    }),
    arrival: normalizeEndpoint({
      iata: arrivalIata,
      scheduled: nowIso,
      estimated: nowIso,
      delay: null,
      gate: null,
      terminal: null,
    }),
  };
};

export const getFlightStatus = async flightNo => {
  if (!API_KEY) throw new Error("AVIATIONSTACK_API_KEY not set");

  const normalizedFlightNo = normalizeFlightNo(flightNo);
  const numericFlightNo = extractNumericFlightNo(normalizedFlightNo);

  let flights = await fetchAviationStackFlights({ flight_iata: normalizedFlightNo });

  if (!flights.length && numericFlightNo) {
    flights = await fetchAviationStackFlights({ flight_number: numericFlightNo });
  }

  const matchedFlight = getMatchingFlight(flights, normalizedFlightNo);

  logger.log("[AVIATIONSTACK] Flight lookup matched flight", {
    flightNo: normalizedFlightNo,
    numericFlightNo: numericFlightNo || null,
    matchedFlight: matchedFlight?.flight?.iata || matchedFlight?.flight?.icao || matchedFlight?.flight?.number || null,
  });

  if (!matchedFlight) throw new Error("AviationStack returned no matching flights");

  return mapAviationStackFlight(matchedFlight);
};

export const registerFlightAlert = async flightNo => {
  if (!API_KEY || !WEBHOOK_URL) return;

  try {
    logger.log("[AVIATIONSTACK] registerFlightAlert skipped: provider does not support FlightAware-style alert webhooks", {
      flightNo: normalizeFlightNo(flightNo),
      webhookConfigured: Boolean(WEBHOOK_URL),
    });
  } catch (_) {}
};

export { buildDummyFlightStatus };
