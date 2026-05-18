import "../../config/env.config.js";
import mongoose from "mongoose";
import dotenv from "dotenv";
import PricingPolicyModel, { createDefaultPricingPolicy } from "../../models/pricingPolicy.model.js";

dotenv.config({ path: new URL("../../../.env", import.meta.url).pathname });

const DEFAULT_POLICY_KEY = "WORLDWIDE_GREETER_DEFAULT";

const args = process.argv.slice(2);
const options = args.reduce(
  (acc, arg) => {
    if (arg === "--replace") acc.replace = true;
    if (arg.startsWith("--mongo=")) acc.mongo = arg.split("=")[1]?.trim() || "";
    return acc;
  },
  { replace: false, mongo: "" }
);

const DEFAULT_AIRPORT_TIER_MAPPINGS = [
  // Tier 1 — Major Hubs
  { airportCode: "JFK", tier: "TIER_1" },
  { airportCode: "LHR", tier: "TIER_1" },
  { airportCode: "DXB", tier: "TIER_1" },
  { airportCode: "CDG", tier: "TIER_1" },
  { airportCode: "HND", tier: "TIER_1" },
  { airportCode: "SIN", tier: "TIER_1" },
  { airportCode: "FRA", tier: "TIER_1" },
  { airportCode: "AMS", tier: "TIER_1" },
  { airportCode: "DOH", tier: "TIER_1" },

  // Tier 2 — Large International
  { airportCode: "LAX", tier: "TIER_2" },
  { airportCode: "DEN", tier: "TIER_2" },
  { airportCode: "ORD", tier: "TIER_2" },
  { airportCode: "ATL", tier: "TIER_2" },
  { airportCode: "DFW", tier: "TIER_2" },
  { airportCode: "SFO", tier: "TIER_2" },
  { airportCode: "IAD", tier: "TIER_2" },
  { airportCode: "MIA", tier: "TIER_2" },
  { airportCode: "YYZ", tier: "TIER_2" },
  { airportCode: "SYD", tier: "TIER_2" },
  { airportCode: "MAD", tier: "TIER_2" },
  { airportCode: "BCN", tier: "TIER_2" },
  { airportCode: "MUC", tier: "TIER_2" },
  { airportCode: "IST", tier: "TIER_2" },
  { airportCode: "DEL", tier: "TIER_2" },
  { airportCode: "BOM", tier: "TIER_2" },

  // Tier 3 — Standard International
  { airportCode: "SEA", tier: "TIER_3" },
  { airportCode: "BOS", tier: "TIER_3" },
  { airportCode: "PHX", tier: "TIER_3" },
  { airportCode: "MSP", tier: "TIER_3" },
  { airportCode: "CLT", tier: "TIER_3" },
  { airportCode: "PHL", tier: "TIER_3" },
  { airportCode: "MCO", tier: "TIER_3" },
  { airportCode: "LAS", tier: "TIER_3" },
  { airportCode: "DUB", tier: "TIER_3" },
  { airportCode: "CPH", tier: "TIER_3" },

  // Tier 4 — Small Regional / Limited Fast Track
  { airportCode: "LGA", tier: "TIER_4" },
  { airportCode: "DAL", tier: "TIER_4" },
  { airportCode: "SNA", tier: "TIER_4" },
  { airportCode: "BUR", tier: "TIER_4" },
  { airportCode: "AUS", tier: "TIER_4" },
  { airportCode: "BNA", tier: "TIER_4" },
  { airportCode: "SAN", tier: "TIER_4" },
  { airportCode: "PDX", tier: "TIER_4" },
];

function resolveMongoUri() {
  return options.mongo || process.env.MONGO || process.env.MONGO_URI || process.env.MONG_URI || process.env.MONGODB_URI || process.env.DATABASE_URL;
}

function normalizeCode(value = "") {
  return String(value || "").trim().toUpperCase();
}

async function run() {
  const mongoUri = resolveMongoUri();
  if (!mongoUri) {
    throw new Error("Mongo URI not provided. Set MONGO, MONGO_URI, MONG_URI, MONGODB_URI, or DATABASE_URL.");
  }

  await mongoose.connect(mongoUri);

  let policy = await PricingPolicyModel.findOne({ key: DEFAULT_POLICY_KEY });
  if (!policy) {
    policy = await PricingPolicyModel.create(createDefaultPricingPolicy());
  }

  const existingMap = new Map((policy.airportTierMappings || []).map((item) => [normalizeCode(item.airportCode), item.tier]));
  let added = 0;
  let updated = 0;
  let skipped = 0;

  for (const item of DEFAULT_AIRPORT_TIER_MAPPINGS) {
    const airportCode = normalizeCode(item.airportCode);
    const currentTier = existingMap.get(airportCode);
    if (!currentTier) {
      existingMap.set(airportCode, item.tier);
      added += 1;
      continue;
    }

    if (options.replace && currentTier !== item.tier) {
      existingMap.set(airportCode, item.tier);
      updated += 1;
      continue;
    }

    skipped += 1;
  }

  policy.airportTierMappings = [...existingMap.entries()]
    .map(([airportCode, tier]) => ({ airportCode, tier }))
    .sort((a, b) => a.airportCode.localeCompare(b.airportCode));

  await policy.save();

  console.log("[seed-airport-tier-mappings] completed", {
    policyKey: policy.key,
    replaceMode: options.replace,
    totalMappings: policy.airportTierMappings.length,
    added,
    updated,
    skipped,
  });
}

run()
  .catch((error) => {
    console.error("[seed-airport-tier-mappings] failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      await mongoose.disconnect();
    } catch (_) {}
  });
