const SERVICE_PACKAGE_TIER_MAP = {
  Arrival: "GOLD",
  Departure: "GOLD",
  "Flight Connection": "PLATINUM",
  "Fast Track": "PLATINUM",
  "VIP Lounge": "DIAMOND",
  "Ground Transportation": "PLATINUM",
  "Curbside Assistance": "GOLD",
  "Accessible Services": "GOLD",
};

export function resolvePackageTier(serviceType, fallback = "GOLD") {
  if (!serviceType) return fallback;
  return SERVICE_PACKAGE_TIER_MAP[serviceType] || fallback;
}
