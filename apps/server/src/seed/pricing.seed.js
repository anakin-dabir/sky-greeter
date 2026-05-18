import PricingModel from "../models/pricing.model.js";
import { logger } from "../utils/logger.js";

const DEFAULT_CURRENCY = "USD";
const DEFAULT_ACCOUNT = 13;
const DEFAULT_TOTAL_TIME_BOOKED = 23456;
const DEFAULT_TOTAL_REVENUE = 23693;

const PRICING_SEED = [
  {
    tag: "Arrival Service",
    serviceType: "Arrival",
    description:
      "Orientation and guidance through the terminal and into the landside environment, with continuity toward curbside or onward transportation.",
    features: [
      "Escort during arrival process",
      "Curbside service transition",
      "Luggage Handling",
      "Clear terminal orientation",
    ],
    totalTimeBooked: DEFAULT_TOTAL_TIME_BOOKED,
    pricingType: "RESERVATION",
    totalRevenue: DEFAULT_TOTAL_REVENUE,
    status: "ACTIVE",
    account: DEFAULT_ACCOUNT,
    currency: DEFAULT_CURRENCY,
  },
  {
    tag: "Departure Service",
    serviceType: "Departure",
    description:
      "Coordinated guidance from terminal entry through airline handoff, supporting timing awareness and smooth process flow.",
    features: [
      "Guided support from terminal entry",
      "Streamlined process avoids delays",
      "Airline handoff timing awareness",
      "Luggage Handling",
    ],
    totalTimeBooked: DEFAULT_TOTAL_TIME_BOOKED,
    pricingType: "FLAT_RATE",
    totalRevenue: DEFAULT_TOTAL_REVENUE,
    status: "ACTIVE",
    account: DEFAULT_ACCOUNT,
    currency: DEFAULT_CURRENCY,
  },
  {
    tag: "Connection Service",
    serviceType: "Flight Connection",
    description:
      "Structured support between flights, including wayfinding and timing coordination across terminals or concourses.",
    features: [
      "Guided movement in terminals",
      "Coordinating tight connections",
      "Live awareness of flight updates",
      "Luggage Handling",
    ],
    totalTimeBooked: DEFAULT_TOTAL_TIME_BOOKED,
    pricingType: "HOURS",
    totalRevenue: DEFAULT_TOTAL_REVENUE,
    status: "ACTIVE",
    account: DEFAULT_ACCOUNT,
    currency: DEFAULT_CURRENCY,
  },
  {
    tag: "Curbside Assistance Service",
    serviceType: "Curbside Assistance",
    description:
      "Coordination between terminal exit and vehicle access, emphasizing location clarity, timing alignment, and continuity.",
    features: [
      "Correct curbside pickup zones",
      "Reduced confusion and congestion",
      "Help with personal items as allowed",
      "Luggage Handling",
    ],
    totalTimeBooked: DEFAULT_TOTAL_TIME_BOOKED,
    pricingType: "ROUND_TRIP",
    totalRevenue: DEFAULT_TOTAL_REVENUE,
    status: "ACTIVE",
    account: DEFAULT_ACCOUNT,
    currency: DEFAULT_CURRENCY,
  },
  {
    tag: "Coordinated Ground Transportation Service",
    serviceType: "Ground Transportation",
    description:
      "Ground transportation is managed with timing accuracy and clear pickup procedures, as a program component.",
    features: [
      "Coordinating ground transport",
      "Professional driver alignment",
      "Reliable city and airport transfers",
      "Luggage Handling",
    ],
    totalTimeBooked: DEFAULT_TOTAL_TIME_BOOKED,
    pricingType: "HOURS",
    totalRevenue: DEFAULT_TOTAL_REVENUE,
    status: "ACTIVE",
    account: DEFAULT_ACCOUNT,
    currency: DEFAULT_CURRENCY,
  },
  {
    tag: "VIP Lounge Service",
    serviceType: "VIP Lounge",
    description: "Access to premium airport lounges with complimentary refreshments and quiet spaces.",
    features: [
      "Comfortable seating area",
      "Complimentary snacks and drinks",
      "High-speed Wi-Fi",
      "Business facilities"
    ],
    totalTimeBooked: DEFAULT_TOTAL_TIME_BOOKED,
    pricingType: "FLAT_RATE",
    totalRevenue: DEFAULT_TOTAL_REVENUE,
    status: "ACTIVE",
    account: DEFAULT_ACCOUNT,
    currency: DEFAULT_CURRENCY,
  },
  {
    tag: "Fast Track Service",
    serviceType: "Fast Track",
    description: "Priority access through airport formalities to save time and ensure a stress-free experience.",
    features: [
      "Priority security lanes",
      "Expedited immigration",
      "Terminal escort service"
    ],
    totalTimeBooked: DEFAULT_TOTAL_TIME_BOOKED,
    pricingType: "RESERVATION",
    totalRevenue: DEFAULT_TOTAL_REVENUE,
    status: "ACTIVE",
    account: DEFAULT_ACCOUNT,
    currency: DEFAULT_CURRENCY,
  },
];

export async function seedPricing() {
  if (!PRICING_SEED.length) return;

  try {
    const bulkOps = PRICING_SEED.map(({ tag, serviceType, ...rest }) => ({
      updateOne: {
        filter: { tag },
        update: { $set: { serviceType }, $setOnInsert: { tag, ...rest } },
        upsert: true,
      },
    }));

    const result = await PricingModel.bulkWrite(bulkOps, { ordered: false });

    logger.log("✅ Pricing seed complete", {
      matched: result.matchedCount,
      modified: result.modifiedCount,
      upserted: result.upsertedCount,
    });
  } catch (error) {
    logger.error("❌ Pricing seed failed", error);
  }
}
