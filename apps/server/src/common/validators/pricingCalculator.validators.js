import { z } from "zod";
import { ADD_ON_PRICING_TYPES, AIRPORT_TIERS, PACKAGE_TIERS } from "../../models/pricingPolicy.model.js";

const packageTierEnum = z.enum(PACKAGE_TIERS);
const airportTierEnum = z.enum(AIRPORT_TIERS);
const addOnPricingTypeEnum = z.enum(ADD_ON_PRICING_TYPES);

const rateTierSchema = z.object({
  SILVER: z.number().min(0),
  GOLD: z.number().min(0),
  PLATINUM: z.number().min(0),
  DIAMOND: z.number().min(0),
});

const airportTierMultiplierSchema = z.object({
  TIER_1: z.number().min(0),
  TIER_2: z.number().min(0),
  TIER_3: z.number().min(0),
  TIER_4: z.number().min(0),
});

const addOnSelectionSchema = z.object({
  key: z.string().trim().min(1),
  quantity: z.number().int().positive().optional(),
  travelers: z.number().int().positive().optional(),
});

const addOnPolicySchema = z.object({
  key: z.string().trim().min(1),
  label: z.string().trim().min(1),
  pricingType: addOnPricingTypeEnum,
  unitPrice: z.number().min(0),
  conciergePayout: z.number().min(0).optional(),
  enabled: z.boolean().optional(),
});

const airportTierMappingSchema = z.object({
  airportCode: z.string().trim().min(1),
  tier: airportTierEnum,
});

const airportOverrideSchema = z.object({
  airportCode: z.string().trim().min(1),
  tier: airportTierEnum.optional(),
  packageFlatRates: rateTierSchema.partial().optional(),
  packagePayoutOverrides: rateTierSchema.partial().optional(),
  enabled: z.boolean().optional(),
});

const corporateRateSchema = z.object({
  accountId: z.string().trim().min(1),
  airportCode: z.string().trim().optional(),
  airportTier: airportTierEnum.optional(),
  packageTier: packageTierEnum,
  baseRate: z.number().min(0).optional(),
  flatTotal: z.number().min(0).optional(),
  conciergeFlatPayout: z.number().min(0).optional(),
  enabled: z.boolean().optional(),
});

export const pricingQuoteSchema = z.object({
  airport: z.object({
    code: z.string().trim().optional(),
    tier: airportTierEnum.optional(),
  }),
  packageTier: packageTierEnum,
  travelers: z.object({
    adults: z.number().int().min(0).default(1),
    children: z.number().int().min(0).default(0),
  }),
  addOns: z.array(addOnSelectionSchema).optional(),
  schedule: z
    .object({
      serviceDateTime: z.coerce.date().optional(),
      bookingDateTime: z.coerce.date().optional(),
      isPeakWindow: z.boolean().optional(),
    })
    .optional(),
  options: z
    .object({
      corporateAccountId: z.string().trim().optional(),
      serviceMarginPct: z.number().min(0).optional(),
      taxRatePct: z.number().min(0).optional(),
      manualFinalTotal: z.number().min(0).optional(),
    })
    .optional(),
});

export const payoutQuoteSchema = z.object({
  packageTier: packageTierEnum,
  airportTier: airportTierEnum.optional(),
  airportCode: z.string().trim().optional(),
  corporateAccountId: z.string().trim().optional(),
  travelers: z
    .object({
      total: z.number().int().positive(),
    })
    .optional(),
  addOns: z.array(addOnSelectionSchema).optional(),
  bookedWithinHours: z.number().optional(),
  performance: z
    .object({
      fiveStarReview: z.boolean().optional(),
      repeatVipClient: z.boolean().optional(),
      corporateExecutiveClient: z.boolean().optional(),
    })
    .optional(),
  cancellation: z
    .object({
      cancelled: z.boolean().optional(),
      onSite: z.boolean().optional(),
      hoursBeforeService: z.number().optional(),
    })
    .optional(),
  manualPayout: z.number().min(0).optional(),
});

export const updatePricingPolicySchema = z.object({
  name: z.string().trim().min(1).optional(),
  currency: z.string().trim().length(3).optional(),
  packageBaseRates: rateTierSchema.partial().optional(),
  airportTierMultipliers: airportTierMultiplierSchema.partial().optional(),
  defaultAirportTier: airportTierEnum.optional(),
  airportTierMappings: z.array(airportTierMappingSchema).optional(),
  airportOverrides: z.array(airportOverrideSchema).optional(),
  travelerRules: z
    .object({
      childRateFactor: z.number().min(0).max(1).optional(),
      childAgeMin: z.number().int().min(0).optional(),
      childAgeMax: z.number().int().min(0).optional(),
    })
    .optional(),
  addOns: z.array(addOnPolicySchema).optional(),
  groupDiscountRules: z
    .object({
      smallGroupMin: z.number().int().min(0).optional(),
      smallGroupMax: z.number().int().min(0).optional(),
      smallGroupDiscountPct: z.number().min(0).max(1).optional(),
      largeGroupMin: z.number().int().min(0).optional(),
      largeGroupDiscountPct: z.number().min(0).max(1).optional(),
    })
    .optional(),
  timeAdjustments: z
    .object({
      lastMinuteWindowHours: z.number().min(0).optional(),
      lastMinutePct: z.number().min(0).optional(),
      peakWindowPct: z.number().min(0).optional(),
    })
    .optional(),
  serviceMargin: z
    .object({
      minPct: z.number().min(0).optional(),
      maxPct: z.number().min(0).optional(),
      defaultPct: z.number().min(0).optional(),
    })
    .optional(),
  taxRatePct: z.number().min(0).optional(),
  corporateRates: z.array(corporateRateSchema).optional(),
  payoutRules: z
    .object({
      packageBasePayouts: rateTierSchema.partial().optional(),
      tierAdjustmentPct: airportTierMultiplierSchema.partial().optional(),
      urgentBookingBonus: z
        .object({
          enabled: z.boolean().optional(),
          withinHours: z.number().min(0).optional(),
          amount: z.number().min(0).optional(),
        })
        .optional(),
      performanceBonuses: z
        .object({
          fiveStarReview: z.number().min(0).optional(),
          repeatVipClient: z.number().min(0).optional(),
          corporateExecutiveClient: z.number().min(0).optional(),
        })
        .optional(),
      cancellationPolicy: z
        .object({
          noPayoutWindowHours: z.number().min(0).optional(),
          lateCancellationPct: z.number().min(0).max(1).optional(),
          onSiteCancellationPct: z.number().min(0).max(1).optional(),
        })
        .optional(),
    })
    .optional(),
});
