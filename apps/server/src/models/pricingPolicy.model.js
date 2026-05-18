import { Schema, model } from "mongoose";

export const PACKAGE_TIERS = ["SILVER", "GOLD", "PLATINUM", "DIAMOND"];
export const AIRPORT_TIERS = ["TIER_1", "TIER_2", "TIER_3", "TIER_4"];
export const ADD_ON_PRICING_TYPES = ["PER_TRAVELER", "PER_BOOKING"];

const DEFAULT_PACKAGE_BASE_RATES = {
  SILVER: 125,
  GOLD: 350,
  PLATINUM: 750,
  DIAMOND: 2000,
};

const DEFAULT_AIRPORT_TIER_MULTIPLIERS = {
  TIER_1: 1.5,
  TIER_2: 1.3,
  TIER_3: 1.1,
  TIER_4: 0.9,
};

const DEFAULT_GROUP_DISCOUNT_RULES = {
  smallGroupMin: 3,
  smallGroupMax: 4,
  smallGroupDiscountPct: 0.1,
  largeGroupMin: 5,
  largeGroupDiscountPct: 0.15,
};

const DEFAULT_TIME_ADJUSTMENTS = {
  lastMinuteWindowHours: 24,
  lastMinutePct: 0.2,
  peakWindowPct: 0.15,
  earlyBirdDiscountPct: 0.1,
};

const DEFAULT_SERVICE_MARGIN = {
  minPct: 0.08,
  maxPct: 0.12,
  defaultPct: 0.1,
};

const DEFAULT_PAYOUT_BASE = {
  SILVER: 75,
  GOLD: 200,
  PLATINUM: 320,
  DIAMOND: 600,
};

const DEFAULT_PAYOUT_TIER_ADJUSTMENT = {
  TIER_1: 0.2,
  TIER_2: 0.1,
  TIER_3: 0,
  TIER_4: -0.1,
};

const DEFAULT_ADD_ONS = [
  {
    key: "CHILD_TRAVEL_SUPPORT",
    label: "Child Travel Support",
    pricingType: "PER_TRAVELER",
    unitPrice: 75,
    conciergePayout: 35,
    enabled: true,
  },
  {
    key: "EXTRA_SECURITY_FAST_TRACK",
    label: "Extra Security Fast Track",
    pricingType: "PER_TRAVELER",
    unitPrice: 180,
    conciergePayout: 60,
    enabled: true,
  },
  {
    key: "WHEELCHAIR_MOBILITY_ESCORT",
    label: "Wheelchair / Mobility Escort",
    pricingType: "PER_TRAVELER",
    unitPrice: 75,
    conciergePayout: 35,
    enabled: true,
  },
  {
    key: "AIRPORT_LOUNGE_ACCESS",
    label: "Airport Lounge Access",
    pricingType: "PER_TRAVELER",
    unitPrice: 120,
    conciergePayout: 0,
    enabled: true,
  },
  {
    key: "PRIVATE_BAGGAGE_PORTER",
    label: "Private Baggage Porter",
    pricingType: "PER_BOOKING",
    unitPrice: 50,
    conciergePayout: 20,
    enabled: true,
  },
  {
    key: "PRIVATE_SUV_LIMO_TRANSFER",
    label: "Private SUV / Limo Transfer",
    pricingType: "PER_BOOKING",
    unitPrice: 250,
    conciergePayout: 75,
    enabled: true,
  },
  {
    key: "UNACCOMPANIED_MINOR_ESCORT",
    label: "Unaccompanied Minor Escort",
    pricingType: "PER_BOOKING",
    unitPrice: 250,
    conciergePayout: 125,
    enabled: true,
  },
];

export const createDefaultPricingPolicy = () => ({
  key: "WORLDWIDE_GREETER_DEFAULT",
  name: "Worldwide Greeter Default Pricing Policy",
  status: "ACTIVE",
  currency: "USD",
  packageBaseRates: DEFAULT_PACKAGE_BASE_RATES,
  airportTierMultipliers: DEFAULT_AIRPORT_TIER_MULTIPLIERS,
  defaultAirportTier: "TIER_3",
  travelerRules: {
    childRateFactor: 0.7,
    childAgeMin: 2,
    childAgeMax: 12,
  },
  addOns: DEFAULT_ADD_ONS,
  groupDiscountRules: DEFAULT_GROUP_DISCOUNT_RULES,
  timeAdjustments: DEFAULT_TIME_ADJUSTMENTS,
  serviceMargin: DEFAULT_SERVICE_MARGIN,
  taxRatePct: 0,
  payoutRules: {
    packageBasePayouts: DEFAULT_PAYOUT_BASE,
    tierAdjustmentPct: DEFAULT_PAYOUT_TIER_ADJUSTMENT,
    urgentBookingBonus: {
      enabled: true,
      withinHours: 24,
      amount: 60,
    },
    performanceBonuses: {
      fiveStarReview: 20,
      repeatVipClient: 30,
      corporateExecutiveClient: 50,
    },
    cancellationPolicy: {
      noPayoutWindowHours: 24,
      lateCancellationPct: 0.5,
      onSiteCancellationPct: 1,
    },
  },
});

const TierRateSchema = {
  SILVER: { type: Number, required: true },
  GOLD: { type: Number, required: true },
  PLATINUM: { type: Number, required: true },
  DIAMOND: { type: Number, required: true },
};

const TierMultiplierSchema = {
  TIER_1: { type: Number, required: true },
  TIER_2: { type: Number, required: true },
  TIER_3: { type: Number, required: true },
  TIER_4: { type: Number, required: true },
};

const addOnSchema = new Schema(
  {
    key: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    pricingType: { type: String, enum: ADD_ON_PRICING_TYPES, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    conciergePayout: { type: Number, default: 0, min: 0 },
    enabled: { type: Boolean, default: true },
  },
  { _id: false }
);

const airportTierMappingSchema = new Schema(
  {
    airportCode: { type: String, required: true, uppercase: true, trim: true },
    tier: { type: String, enum: AIRPORT_TIERS, required: true },
  },
  { _id: false }
);

const airportOverrideSchema = new Schema(
  {
    airportCode: { type: String, required: true, uppercase: true, trim: true },
    airportName: { type: String, trim: true },
    country: { type: String, trim: true },
    state: { type: String, trim: true },
    city: { type: String, trim: true },
    tier: { type: String, enum: AIRPORT_TIERS },
    fastTrack: { type: Boolean, default: false },
    privateTerminal: { type: Boolean, default: false },
    packageFlatRates: {
      SILVER: { type: Number },
      GOLD: { type: Number },
      PLATINUM: { type: Number },
      DIAMOND: { type: Number },
    },
    packagePayoutOverrides: {
      SILVER: { type: Number },
      GOLD: { type: Number },
      PLATINUM: { type: Number },
      DIAMOND: { type: Number },
    },
    enabled: { type: Boolean, default: true },
  },
  { _id: false }
);

const corporateRateSchema = new Schema(
  {
    accountId: { type: String, required: true, trim: true },
    airportCode: { type: String, uppercase: true, trim: true },
    airportTier: { type: String, enum: AIRPORT_TIERS },
    packageTier: { type: String, enum: PACKAGE_TIERS, required: true },
    baseRate: { type: Number, min: 0 },
    flatTotal: { type: Number, min: 0 },
    conciergeFlatPayout: { type: Number, min: 0 },
    enabled: { type: Boolean, default: true },
  },
  { _id: false }
);

const PricingPolicySchema = new Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" },
    currency: { type: String, default: "USD", uppercase: true, trim: true },
    packageBaseRates: { type: TierRateSchema, default: DEFAULT_PACKAGE_BASE_RATES },
    airportTierMultipliers: { type: TierMultiplierSchema, default: DEFAULT_AIRPORT_TIER_MULTIPLIERS },
    defaultAirportTier: { type: String, enum: AIRPORT_TIERS, default: "TIER_3" },
    airportTierMappings: { type: [airportTierMappingSchema], default: [] },
    airportOverrides: { type: [airportOverrideSchema], default: [] },
    travelerRules: {
      childRateFactor: { type: Number, default: 0.7, min: 0, max: 1 },
      childAgeMin: { type: Number, default: 2, min: 0 },
      childAgeMax: { type: Number, default: 12, min: 0 },
    },
    addOns: { type: [addOnSchema], default: DEFAULT_ADD_ONS },
    groupDiscountRules: {
      smallGroupMin: { type: Number, default: DEFAULT_GROUP_DISCOUNT_RULES.smallGroupMin, min: 0 },
      smallGroupMax: { type: Number, default: DEFAULT_GROUP_DISCOUNT_RULES.smallGroupMax, min: 0 },
      smallGroupDiscountPct: { type: Number, default: DEFAULT_GROUP_DISCOUNT_RULES.smallGroupDiscountPct, min: 0, max: 1 },
      largeGroupMin: { type: Number, default: DEFAULT_GROUP_DISCOUNT_RULES.largeGroupMin, min: 0 },
      largeGroupDiscountPct: { type: Number, default: DEFAULT_GROUP_DISCOUNT_RULES.largeGroupDiscountPct, min: 0, max: 1 },
    },
    timeAdjustments: {
      lastMinuteWindowHours: { type: Number, default: DEFAULT_TIME_ADJUSTMENTS.lastMinuteWindowHours, min: 0 },
      lastMinutePct: { type: Number, default: DEFAULT_TIME_ADJUSTMENTS.lastMinutePct, min: 0 },
      peakWindowPct: { type: Number, default: DEFAULT_TIME_ADJUSTMENTS.peakWindowPct, min: 0 },
      earlyBirdDiscountPct: { type: Number, default: DEFAULT_TIME_ADJUSTMENTS.earlyBirdDiscountPct, min: 0 },
    },
    serviceMargin: {
      minPct: { type: Number, default: DEFAULT_SERVICE_MARGIN.minPct, min: 0 },
      maxPct: { type: Number, default: DEFAULT_SERVICE_MARGIN.maxPct, min: 0 },
      defaultPct: { type: Number, default: DEFAULT_SERVICE_MARGIN.defaultPct, min: 0 },
    },
    taxRatePct: { type: Number, default: 0, min: 0 },
    corporateRates: { type: [corporateRateSchema], default: [] },
    payoutRules: {
      packageBasePayouts: { type: TierRateSchema, default: DEFAULT_PAYOUT_BASE },
      tierAdjustmentPct: { type: TierMultiplierSchema, default: DEFAULT_PAYOUT_TIER_ADJUSTMENT },
      urgentBookingBonus: {
        enabled: { type: Boolean, default: true },
        withinHours: { type: Number, default: 24, min: 0 },
        amount: { type: Number, default: 60, min: 0 },
      },
      lastMinuteCoverageBonus: {
        enabled: { type: Boolean, default: true },
        withinHours: { type: Number, default: 24, min: 0 },
        amount: { type: Number, default: 50, min: 0 },
      },
      taxRatePct: { type: Number, default: 0, min: 0 },
      performanceBonuses: {
        fiveStarReview: { type: Number, default: 20, min: 0 },
        repeatVipClient: { type: Number, default: 30, min: 0 },
        corporateExecutiveClient: { type: Number, default: 50, min: 0 },
      },
      cancellationPolicy: {
        noPayoutWindowHours: { type: Number, default: 24, min: 0 },
        lateCancellationPct: { type: Number, default: 0.5, min: 0, max: 1 },
        onSiteCancellationPct: { type: Number, default: 1, min: 0, max: 1 },
      },
    },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default model("PricingPolicy", PricingPolicySchema, "pricingPolicies");
