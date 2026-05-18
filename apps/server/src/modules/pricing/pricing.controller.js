import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Types } from "mongoose";
import { z } from "zod";
import { PAYMENT_STATUSES } from "@worldwidegreeter/config";
import { BookingModel } from "../../models/index.js";
import PricingModel from "../../models/pricing.model.js";
import PricingPolicyModel, { AIRPORT_TIERS } from "../../models/pricingPolicy.model.js";
import { catchAsync, sendResponse, AppError } from "../../response/index.js";
import { createPricingSchema, updatePricingSchema, pricingIdSchema } from "../../common/validators/pricing.validators.js";
import { payoutQuoteSchema, pricingQuoteSchema, updatePricingPolicySchema } from "../../common/validators/pricingCalculator.validators.js";
import {
  calculateBookingQuote,
  calculateConciergePayout,
  getOrCreateActivePricingPolicy,
  updatePricingPolicy,
} from "./pricing.calculator.js";
import { getAirportCities, getAirportCountries, getAirportStates } from "./pricing.location.data.js";

const airportTierUpsertSchema = z.object({
  airportName: z.string().trim().min(1).optional(),
  country: z.string().trim().min(1).optional(),
  state: z.string().trim().min(1).optional(),
  city: z.string().trim().min(1).optional(),
  tier: z.enum(AIRPORT_TIERS).optional(),
  multiplier: z.number().min(0).optional(),
  fastTrack: z.boolean().optional(),
  privateTerminal: z.boolean().optional(),
});

const SERVICE_STATUSES = [PAYMENT_STATUSES.COMPLETED, PAYMENT_STATUSES.APPROVED];
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const AIRPORTS_FILE_PATH = path.join(__dirname, "..", "..", "public", "airports", "US.json");
let cachedLocalAirports = null;

function getLocalAirports() {
  if (Array.isArray(cachedLocalAirports)) return cachedLocalAirports;
  const raw = fs.readFileSync(AIRPORTS_FILE_PATH, "utf8");
  const parsed = JSON.parse(raw);
  cachedLocalAirports = Array.isArray(parsed) ? parsed : [];
  return cachedLocalAirports;
}

async function decoratePricingWithLiveStats(pricingList) {
  if (!Array.isArray(pricingList) || pricingList.length === 0) return pricingList;

  const serviceKeys = pricingList
    .flatMap(item => [item?.serviceType, item?.tag])
    .filter(Boolean);

  if (serviceKeys.length === 0) return pricingList;

  const stats = await BookingModel.aggregate([
    {
      $match: {
        "payment.status": { $in: SERVICE_STATUSES },
        serviceType: { $in: serviceKeys },
      },
    },
    {
      $group: {
        _id: "$serviceType",
        totalTimeBooked: { $sum: 1 },
        totalRevenue: { $sum: { $ifNull: ["$payment.amountPaid.amount", 0] } },
      },
    },
  ]);

  const statsByService = new Map(
    stats.map(item => [
      item._id,
      {
        totalTimeBooked: item.totalTimeBooked || 0,
        totalRevenue: item.totalRevenue || 0,
      },
    ])
  );

  return pricingList.map(item => {
    const liveStats = statsByService.get(item?.serviceType) || statsByService.get(item?.tag) || {};
    return {
      ...item,
      totalTimeBooked: liveStats.totalTimeBooked ?? item.totalTimeBooked ?? 0,
      totalRevenue: liveStats.totalRevenue ?? item.totalRevenue ?? 0,
    };
  });
}

export const createPricing = catchAsync(async (req, res) => {
  const body = createPricingSchema.parse(req.body);
  const pricing = await PricingModel.create({
    _id: new Types.ObjectId(),
    ...body,
    totalTimeBooked: 0,
    totalRevenue: 0,
    createdBy: req.user._id,
  });

  sendResponse(res, 201, "Pricing created", pricing);
});

export const getAllPricing = catchAsync(async (req, res) => {
  const pricing = await PricingModel.find().sort({ createdAt: -1 }).lean();
  const decoratedPricing = await decoratePricingWithLiveStats(pricing);
  sendResponse(res, 200, "Pricing fetched", decoratedPricing);
});

export const getActivePricing = catchAsync(async (req, res) => {
  const pricing = await PricingModel.find({ status: "ACTIVE" }).sort({ createdAt: -1 }).lean();
  const decoratedPricing = await decoratePricingWithLiveStats(pricing);
  sendResponse(res, 200, "Active pricing fetched", decoratedPricing);
});

export const getPricingById = catchAsync(async (req, res) => {
  const { id } = pricingIdSchema.parse(req.params);
  const pricing = await PricingModel.findById(id).lean();

  if (!pricing) throw new AppError("Pricing not found", 404);
  sendResponse(res, 200, "Pricing fetched", pricing);
});

export const updatePricing = catchAsync(async (req, res) => {
  const { id } = pricingIdSchema.parse(req.params);
  const body = updatePricingSchema.parse(req.body);

  const pricing = await PricingModel.findByIdAndUpdate(
    id,
    { $set: { ...body, updatedAt: new Date() } },
    { new: true, runValidators: true }
  ).lean();

  if (!pricing) throw new AppError("Pricing not found", 404);
  sendResponse(res, 200, "Pricing updated", pricing);
});

export const deletePricing = catchAsync(async (req, res) => {
  const { id } = pricingIdSchema.parse(req.params);
  const pricing = await PricingModel.findByIdAndDelete(id).lean();

  if (!pricing) throw new AppError("Pricing not found", 404);
  sendResponse(res, 200, "Pricing deleted");
});

export const getActivePricingPolicy = catchAsync(async (req, res) => {
  const policy = await getOrCreateActivePricingPolicy();
  sendResponse(res, 200, "Pricing policy fetched", policy);
});

export const upsertActivePricingPolicy = catchAsync(async (req, res) => {
  const payload = updatePricingPolicySchema.parse(req.body);
  const policy = await updatePricingPolicy(payload, req.user?._id);
  sendResponse(res, 200, "Pricing policy updated", policy);
});

export const createPricingQuote = catchAsync(async (req, res) => {
  const input = pricingQuoteSchema.parse(req.body);
  const allowManualOverride = req.user?.role === "SUPER_ADMIN";

  const quote = await calculateBookingQuote(input, { allowManualOverride });
  sendResponse(res, 200, "Pricing quote generated", quote);
});

export const createPayoutQuote = catchAsync(async (req, res) => {
  const input = payoutQuoteSchema.parse(req.body);
  const allowManualOverride = req.user?.role === "SUPER_ADMIN";

  const quote = await calculateConciergePayout(input, { allowManualOverride });
  sendResponse(res, 200, "Payout quote generated", quote);
});

export const updatePricingPolicySection = catchAsync(async (req, res) => {
  const { section } = req.params;
  
  // Get or create current policy
  let current = await PricingPolicyModel.findOne({ key: "WORLDWIDE_GREETER_DEFAULT" });
  
  if (!current) {
    // Create default policy if it doesn't exist
    const defaultPolicy = await getOrCreateActivePricingPolicy();
    current = await PricingPolicyModel.findOne({ key: "WORLDWIDE_GREETER_DEFAULT" });
    
    if (!current) {
      throw new AppError("Failed to create pricing policy", 500);
    }
  }

  let updateFields = {};

  switch (section) {
    case "airport-tiers":
      if (req.body.airportTierMappings !== undefined) updateFields.airportTierMappings = req.body.airportTierMappings;
      if (req.body.airportTierMultipliers !== undefined) updateFields.airportTierMultipliers = req.body.airportTierMultipliers;
      if (req.body.defaultAirportTier !== undefined) updateFields.defaultAirportTier = req.body.defaultAirportTier;
      if (req.body.airportOverrides !== undefined) updateFields.airportOverrides = req.body.airportOverrides;
      break;

    case "base-packages":
      if (req.body.packageBaseRates !== undefined) {
        // Merge with existing rates
        const currentRates = current.packageBaseRates?.toObject ? current.packageBaseRates.toObject() : current.packageBaseRates || {};
        updateFields.packageBaseRates = { ...currentRates, ...req.body.packageBaseRates };
      }
      if (req.body.travelerRules !== undefined) {
        const currentRules = current.travelerRules?.toObject ? current.travelerRules.toObject() : current.travelerRules || {};
        updateFields.travelerRules = { ...currentRules, ...req.body.travelerRules };
      }
      break;

    case "add-ons":
      if (req.body.addOns !== undefined) updateFields.addOns = req.body.addOns;
      break;

    case "dynamic-rules":
      if (req.body.groupDiscountRules !== undefined) {
        const currentRules = current.groupDiscountRules?.toObject ? current.groupDiscountRules.toObject() : current.groupDiscountRules || {};
        updateFields.groupDiscountRules = { ...currentRules, ...req.body.groupDiscountRules };
      }
      if (req.body.timeAdjustments !== undefined) {
        const currentAdj = current.timeAdjustments?.toObject ? current.timeAdjustments.toObject() : current.timeAdjustments || {};
        updateFields.timeAdjustments = { ...currentAdj, ...req.body.timeAdjustments };
      }
      if (req.body.serviceMargin !== undefined) {
        const currentMargin = current.serviceMargin?.toObject ? current.serviceMargin.toObject() : current.serviceMargin || {};
        updateFields.serviceMargin = { ...currentMargin, ...req.body.serviceMargin };
      }
      if (req.body.taxRatePct !== undefined) updateFields.taxRatePct = req.body.taxRatePct;
      break;

    case "cancellation":
      if (req.body.cancellationPolicy !== undefined) {
        // Get current payoutRules
        const currentPayoutRules = current.payoutRules || {};
        const currentPayoutRulesObj = currentPayoutRules.toObject 
          ? currentPayoutRules.toObject() 
          : typeof currentPayoutRules === 'object'
            ? JSON.parse(JSON.stringify(currentPayoutRules))
            : {};
        
        // Get current cancellation policy
        const currentCancellationPolicy = currentPayoutRulesObj.cancellationPolicy || {};
        
        // Merge with new values
        const updatedCancellationPolicy = {
          ...currentCancellationPolicy,
          ...req.body.cancellationPolicy
        };
        
        // Update the entire payoutRules with the merged cancellation policy
        updateFields.payoutRules = {
          ...currentPayoutRulesObj,
          cancellationPolicy: updatedCancellationPolicy
        };
      }
      break;

    case "payouts":
      // Get current payoutRules as a plain object
      const currentPayoutRules = current.payoutRules || {};
      const currentPayoutRulesObj = currentPayoutRules.toObject 
        ? currentPayoutRules.toObject() 
        : typeof currentPayoutRules === 'object'
          ? JSON.parse(JSON.stringify(currentPayoutRules))
          : {};
      
      // Start with current payoutRules
      const updatedPayoutRules = { ...currentPayoutRulesObj };
      
      if (req.body.packageBasePayouts !== undefined) {
        updatedPayoutRules.packageBasePayouts = {
          ...(currentPayoutRulesObj.packageBasePayouts || {}),
          ...req.body.packageBasePayouts
        };
      }
      if (req.body.tierAdjustmentPct !== undefined) {
        updatedPayoutRules.tierAdjustmentPct = {
          ...(currentPayoutRulesObj.tierAdjustmentPct || {}),
          ...req.body.tierAdjustmentPct
        };
      }
      if (req.body.performanceBonuses !== undefined) {
        updatedPayoutRules.performanceBonuses = {
          ...(currentPayoutRulesObj.performanceBonuses || {}),
          ...req.body.performanceBonuses
        };
      }
      if (req.body.urgentBookingBonus !== undefined) {
        updatedPayoutRules.urgentBookingBonus = {
          ...(currentPayoutRulesObj.urgentBookingBonus || {}),
          ...req.body.urgentBookingBonus
        };
      }
      if (req.body.lastMinuteCoverageBonus !== undefined) {
        updatedPayoutRules.lastMinuteCoverageBonus = {
          ...(currentPayoutRulesObj.lastMinuteCoverageBonus || {}),
          ...req.body.lastMinuteCoverageBonus
        };
      }
      if (req.body.taxRatePct !== undefined) {
        updatedPayoutRules.taxRatePct = req.body.taxRatePct;
      }
      
      // Only update if we actually modified something
      if (req.body.packageBasePayouts !== undefined || 
          req.body.tierAdjustmentPct !== undefined || 
          req.body.performanceBonuses !== undefined || 
          req.body.urgentBookingBonus !== undefined ||
          req.body.lastMinuteCoverageBonus !== undefined ||
          req.body.taxRatePct !== undefined) {
        updateFields.payoutRules = updatedPayoutRules;
      }
      break;

    default:
      throw new AppError("Invalid policy section", 400);
  }

  if (Object.keys(updateFields).length === 0) {
    throw new AppError("No fields to update", 400);
  }

  // Add metadata
  updateFields.updatedBy = req.user?._id;
  updateFields.updatedAt = new Date();

  // Update the policy
  const updated = await PricingPolicyModel.findOneAndUpdate(
    { key: "WORLDWIDE_GREETER_DEFAULT" },
    { $set: updateFields },
    { new: true, runValidators: false }
  );

  if (!updated) {
    throw new AppError("Failed to update pricing policy", 500);
  }

  sendResponse(res, 200, "Policy section updated", updated);
});

export const getAirportLocationOptions = catchAsync(async (req, res) => {
  const country = typeof req.query.country === "string" ? req.query.country : undefined;
  const state = typeof req.query.state === "string" ? req.query.state : undefined;

  sendResponse(res, 200, "Airport location options fetched", {
    countries: getAirportCountries(),
    states: country ? getAirportStates(country) : [],
    cities: country && state ? getAirportCities(country, state) : [],
  });
});

export const getAviationStackAirports = catchAsync(async (req, res) => {
  const search = String(req.query.search || "").trim().toLowerCase();
  const airports = getLocalAirports();
  const filtered = search
    ? airports.filter(item =>
        [item.name, item.city, item.country, item.iata, item.icao].some(value =>
          String(value || "").toLowerCase().includes(search)
        )
      )
    : airports;

  sendResponse(res, 200, "Airports fetched successfully", {
    data: filtered,
    meta: {
      total: airports.length,
      filtered: filtered.length,
      source: "local-static",
    },
  });
});

export const upsertAirportTier = catchAsync(async (req, res) => {
  const airportCode = String(req.params.airportCode || "").trim().toUpperCase();
  if (!airportCode) throw new AppError("Airport code is required", 400);

  const payload = airportTierUpsertSchema.parse(req.body);
  let policy = await PricingPolicyModel.findOne({ key: "WORLDWIDE_GREETER_DEFAULT" });
  if (!policy) {
    await getOrCreateActivePricingPolicy();
    policy = await PricingPolicyModel.findOne({ key: "WORLDWIDE_GREETER_DEFAULT" });
  }
  if (!policy) throw new AppError("Pricing policy not found", 404);

  const currentMappings = policy.airportTierMappings?.toObject ? policy.airportTierMappings.toObject() : policy.airportTierMappings || [];
  const currentOverrides = policy.airportOverrides?.toObject ? policy.airportOverrides.toObject() : policy.airportOverrides || [];
  const currentMultipliers = policy.airportTierMultipliers?.toObject ? policy.airportTierMultipliers.toObject() : policy.airportTierMultipliers || {};

  let nextMappings = [...currentMappings];
  if (payload.tier) {
    const existingIndex = nextMappings.findIndex(item => item.airportCode === airportCode);
    if (existingIndex >= 0) nextMappings[existingIndex] = { ...nextMappings[existingIndex], airportCode, tier: payload.tier };
    else nextMappings.push({ airportCode, tier: payload.tier });
  }

  let nextOverrides = [...currentOverrides];
  const existingOverrideIndex = nextOverrides.findIndex(item => item.airportCode === airportCode);
  const existingOverride = existingOverrideIndex >= 0 ? nextOverrides[existingOverrideIndex] : { airportCode, enabled: true };
  const nextOverride = {
    ...existingOverride,
    airportCode,
    ...(payload.airportName !== undefined ? { airportName: payload.airportName } : {}),
    ...(payload.country !== undefined ? { country: payload.country } : {}),
    ...(payload.state !== undefined ? { state: payload.state } : {}),
    ...(payload.city !== undefined ? { city: payload.city } : {}),
    ...(payload.tier !== undefined ? { tier: payload.tier } : {}),
    ...(payload.fastTrack !== undefined ? { fastTrack: payload.fastTrack } : {}),
    ...(payload.privateTerminal !== undefined ? { privateTerminal: payload.privateTerminal } : {}),
    enabled: true,
  };
  if (existingOverrideIndex >= 0) nextOverrides[existingOverrideIndex] = nextOverride;
  else nextOverrides.push(nextOverride);

  const nextMultipliers = payload.tier && payload.multiplier !== undefined
    ? { ...currentMultipliers, [payload.tier]: payload.multiplier }
    : currentMultipliers;

  const updated = await PricingPolicyModel.findOneAndUpdate(
    { key: "WORLDWIDE_GREETER_DEFAULT" },
    {
      $set: {
        airportTierMappings: nextMappings,
        airportOverrides: nextOverrides,
        airportTierMultipliers: nextMultipliers,
        updatedBy: req.user?._id,
        updatedAt: new Date(),
      },
    },
    { new: true, runValidators: false }
  );

  sendResponse(res, 200, "Airport tier updated", updated);
});
