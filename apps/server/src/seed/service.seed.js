import { SERVICE_TYPES } from "@worldwidegreeter/config";
import { ServiceModel } from "../models/index.js";
import { logger } from "../utils/logger.js";

const DEFAULT_CURRENCY = "USD";
const DEFAULT_PRICING = { base: 75, family: 110 };

const SERVICE_SEED = [
  {
    _id: SERVICE_TYPES.Arrival,
    name: "Arrival Service",
    basePrice: DEFAULT_PRICING.base,
    familyPrice: DEFAULT_PRICING.family,
    currency: DEFAULT_CURRENCY,
  },
  {
    _id: SERVICE_TYPES.Departure,
    name: "Departure Service",
    basePrice: DEFAULT_PRICING.base,
    familyPrice: DEFAULT_PRICING.family,
    currency: DEFAULT_CURRENCY,
  },
  {
    _id: SERVICE_TYPES.FlightConnection,
    name: "Connection Service",
    basePrice: DEFAULT_PRICING.base,
    familyPrice: DEFAULT_PRICING.family,
    currency: DEFAULT_CURRENCY,
  },
  {
    _id: SERVICE_TYPES.curbsideCoordination,
    name: "Curbside Assistance Service",
    basePrice: DEFAULT_PRICING.base,
    familyPrice: DEFAULT_PRICING.family,
    currency: DEFAULT_CURRENCY,
  },
  {
    _id: SERVICE_TYPES.GroundTransportation,
    name: "Coordinated Ground Transportation Service",
    basePrice: DEFAULT_PRICING.base,
    familyPrice: DEFAULT_PRICING.family,
    currency: DEFAULT_CURRENCY,
  },
  {
    _id: SERVICE_TYPES.VIPLounge,
    name: "VIP Lounge Service",
    basePrice: DEFAULT_PRICING.base,
    familyPrice: DEFAULT_PRICING.family,
    currency: DEFAULT_CURRENCY,
  },
  {
    _id: SERVICE_TYPES.FastTrack,
    name: "Fast Track Service",
    basePrice: DEFAULT_PRICING.base,
    familyPrice: DEFAULT_PRICING.family,
    currency: DEFAULT_CURRENCY,
  },
];

export async function seedServices() {
  if (!SERVICE_SEED.length) return;

  try {
    const bulkOps = SERVICE_SEED.map(service => ({
      updateOne: {
        filter: { _id: service._id },
        update: { $setOnInsert: service },
        upsert: true,
      },
    }));

    const result = await ServiceModel.bulkWrite(bulkOps, { ordered: false });

    logger.log("✅ Service seed complete", {
      matched: result.matchedCount,
      modified: result.modifiedCount,
      upserted: result.upsertedCount,
    });
  } catch (error) {
    logger.error("❌ Service seed failed", error);
  }
}
