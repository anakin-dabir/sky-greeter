import { capitalizeFirst } from "./capitalizeFirst";
import dayjs from "../lib/dayjs";
import { ADD_ON_OPTIONS } from "../../../config";

function resolveAddOns(services) {
  if (!Array.isArray(services) || services.length === 0) return [];
  return services.map(s => {
    if (typeof s === "object" && s.key) return { key: s.key };
    const match = ADD_ON_OPTIONS.find(o => o.label === s || o.key === s);
    if (match) return { key: match.key };
    if (typeof s === "string" && s.trim()) return { key: s.trim() };
    return null;
  }).filter(Boolean);
}

function cleanText(value) {
  if (value === null || value === undefined) return undefined;
  const text = String(value).trim();
  return text.length ? text : undefined;
}

function normalizeFlightNumber(value) {
  const text = cleanText(value);
  if (!text) return text;

  return text
    .replace(/\s+/g, "")
    .replace(/[\/_]+/g, "-")
    .replace(/[^A-Za-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toUpperCase();
}

function formatTimeString(value) {
  if (value === null || value === undefined || value === "") return undefined;

  if (typeof value === "string") {
    const text = value.trim();
    return text.length ? text : undefined;
  }

  if (typeof value === "object") {
    const hour = cleanText(value.hour);
    const minute = cleanText(value.minute);
    const ampm = cleanText(value.ampm)?.toUpperCase();

    if (hour && minute && ampm) return `${hour}:${minute} ${ampm}`;
    if (hour && minute) return `${hour}:${minute}`;
  }

  return cleanText(value);
}

export function transformBookingPayload(data) {
  const {
    reservationType,
    serviceType,
    airport,
    flightType,
    flightDate,
    flightNo,
    airline,
    time,
    hasDriver,
    companyName,
    confirmNumber,
    driverName,
    contactDetails,
    firstName,
    lastName,
    gender,
    age,
    language,
    email,
    phone,
    note,
    confirmationNumber,
    adults,
    children,
    infant,
    bags,
    pets,
  } = data;
  const sourcePricing = data?.pricing || {};
  const packageTier = sourcePricing.packageTier || data?.packageTier;
  const pricingAddOns = Array.isArray(sourcePricing.addOns)
    ? sourcePricing.addOns
    : resolveAddOns(data?.specialServices || data?.addOns);

  let fullFlightTime = null;
  if (flightDate && time?.hour && time?.minute && time?.ampm) {
    const flight = dayjs(flightDate);
    const rawHour = Number(time.hour);
    const rawMinute = Number(time.minute);
    const period = String(time.ampm || "").toUpperCase();

    if (flight.isValid() && Number.isFinite(rawHour) && Number.isFinite(rawMinute)) {
      const hour24 = period === "PM" ? (rawHour % 12) + 12 : rawHour % 12;
      fullFlightTime = new Date(flight.year(), flight.month(), flight.date(), hour24, rawMinute, 0, 0);
    }
  }

  const driverEnabled = cleanText(hasDriver)?.toLowerCase() === "yes";
  const driverCompanyName = cleanText(data?.chauffeurCompanyName || companyName);
  const driverConfirmationNo = cleanText(data?.confirmationNumber || confirmNumber);
  const resolvedDriverName = cleanText(data?.chauffeurName || driverName);
  const driverPhoneNo = cleanText(data?.chauffeurContactNumber || contactDetails);

  const payload = {
    reservationType: capitalizeFirst(reservationType),
    serviceType: serviceType,
    flight: {
      airport: { name: airport.name, code: airport.iata ? airport.iata : airport.icao, city: airport.city, latitude: airport?.lat, longitude: airport?.lon },
      type: capitalizeFirst(flightType),
      flightNo: normalizeFlightNumber(flightNo),
      airline,
      dateTime: fullFlightTime,
      driverDropoff: driverEnabled,
      driver: driverEnabled
        ? {
            companyName: driverCompanyName,
            confirmationNo: driverConfirmationNo,
            name: resolvedDriverName,
            phoneNo: driverPhoneNo,
          }
        : undefined,
    },
    passenger: {
      pnr: cleanText(confirmationNumber),
      firstName,
      lastName,
      gender: capitalizeFirst(gender),
      age: age ? Number(age) : undefined,
      language,
      email,
      phoneNo: phone,
      note: note || "",
    },
    extras: {
      adults: adults ?? 1,
      children: children ?? 0,
      infants: infant ?? 0,
      bags: bags ?? 0,
      pets: pets ?? 0,
    },
  };

  if (packageTier) {
    payload.pricing = {
      packageTier: packageTier.toUpperCase(),
      airportTier: sourcePricing.airportTier || data?.airportTier,
      addOns: pricingAddOns,
      isPeakWindow: sourcePricing.isPeakWindow ?? data?.isPeakWindow,
      corporateAccountId: sourcePricing.corporateAccountId || data?.corporateAccountId,
      serviceMarginPct: sourcePricing.serviceMarginPct ?? data?.serviceMarginPct,
      taxRatePct: sourcePricing.taxRatePct ?? data?.taxRatePct,
      manualFinalTotal: sourcePricing.manualFinalTotal ?? data?.manualFinalTotal,
    };
  }

  const hasCoordination = data.dropOffLocationType || data.emergencyContactName || data.additionalInstructions;
  if (hasCoordination) {
    payload.coordination = {
      dropOff: {
        locationType: data.dropOffLocationType || undefined,
        terminal: data.airportTerminal || undefined,
        zone: data.specificZone || undefined,
        date: data.dropOffDate ? new Date(data.dropOffDate) : undefined,
        time: formatTimeString(data.dropOffTime),
      },
      emergencyContact: {
        name: data.emergencyContactName || undefined,
        phone: data.emergencyContactPhone || undefined,
      },
      additionalInstructions: data.additionalInstructions || undefined,
    };
  }

  return payload;
}
