import {
  PACKAGE_TIERS,
  AIRPORT_TIERS,
  ADD_ON_PRICING_TYPES,
  createDefaultPricingPolicy,
} from "../../models/pricingPolicy.model.js";
import PricingPolicyModel from "../../models/pricingPolicy.model.js";

const DEFAULT_POLICY_KEY = "WORLDWIDE_GREETER_DEFAULT";

const round2 = (value) => Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const normalizeAirportCode = (value = "") => String(value || "").trim().toUpperCase();
const asNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const isPlainObject = (value) => value && typeof value === "object" && !Array.isArray(value);

const mergeDeep = (target, source) => {
  if (!isPlainObject(target) || !isPlainObject(source)) return source;

  const output = { ...target };
  for (const [key, value] of Object.entries(source)) {
    if (isPlainObject(value) && isPlainObject(output[key])) {
      output[key] = mergeDeep(output[key], value);
    } else {
      output[key] = value;
    }
  }
  return output;
};

function getDefaultPolicy() {
  return createDefaultPricingPolicy();
}

function normalizePolicy(policy) {
  return policy || getDefaultPolicy();
}

function findAirportOverride(policy, airportCode) {
  const code = normalizeAirportCode(airportCode);
  return (policy.airportOverrides || []).find((item) => item?.enabled !== false && normalizeAirportCode(item.airportCode) === code);
}

function resolveAirportTier(policy, airportCode, requestedTier) {
  if (requestedTier && AIRPORT_TIERS.includes(requestedTier)) return requestedTier;

  const code = normalizeAirportCode(airportCode);
  if (code) {
    const mappedTier = (policy.airportTierMappings || []).find((item) => normalizeAirportCode(item.airportCode) === code)?.tier;
    if (mappedTier && AIRPORT_TIERS.includes(mappedTier)) return mappedTier;

    const overrideTier = findAirportOverride(policy, code)?.tier;
    if (overrideTier && AIRPORT_TIERS.includes(overrideTier)) return overrideTier;
  }

  return policy.defaultAirportTier || "TIER_3";
}

function findCorporateRate(policy, corporateAccountId, packageTier, airportCode, airportTier) {
  if (!corporateAccountId) return null;
  const code = normalizeAirportCode(airportCode);

  const candidates = (policy.corporateRates || []).filter((item) => {
    if (item?.enabled === false) return false;
    if (item.accountId !== corporateAccountId) return false;
    if (item.packageTier !== packageTier) return false;
    if (item.airportCode && normalizeAirportCode(item.airportCode) !== code) return false;
    if (item.airportTier && item.airportTier !== airportTier) return false;
    return true;
  });

  if (!candidates.length) return null;

  return candidates.sort((a, b) => {
    const aScore = (a.airportCode ? 2 : 0) + (a.airportTier ? 1 : 0);
    const bScore = (b.airportCode ? 2 : 0) + (b.airportTier ? 1 : 0);
    return bScore - aScore;
  })[0];
}

function resolveAddOnMap(policy) {
  const map = new Map();
  (policy.addOns || []).forEach((item) => {
    if (!item?.key || item.enabled === false) return;
    map.set(item.key, item);
  });
  return map;
}

export async function getOrCreateActivePricingPolicy() {
  let policy = await PricingPolicyModel.findOne({ key: DEFAULT_POLICY_KEY }).lean();
  if (policy) return normalizePolicy(policy);

  const fallback = getDefaultPolicy();
  policy = await PricingPolicyModel.create(fallback);
  return policy.toObject();
}

export async function updatePricingPolicy(payload, userId) {
  const current = await getOrCreateActivePricingPolicy();
  const merged = mergeDeep(current, payload);
  const next = { ...merged, key: DEFAULT_POLICY_KEY, updatedBy: userId, status: "ACTIVE" };

  const updated = await PricingPolicyModel.findOneAndUpdate(
    { key: DEFAULT_POLICY_KEY }, 
    { $set: next }, 
    { new: true, upsert: true, runValidators: false }
  );
  return updated.toObject();
}

export function calculateBookingQuoteFromPolicy(input, policy, { allowManualOverride = false } = {}) {
  const activePolicy = normalizePolicy(policy);
  const packageTier = String(input?.packageTier || "").trim().toUpperCase();
  if (!PACKAGE_TIERS.includes(packageTier)) throw new Error("Invalid package tier");

  const travelers = input?.travelers || {};
  const adults = Math.max(0, Math.floor(asNumber(travelers.adults, 1)));
  const children = Math.max(0, Math.floor(asNumber(travelers.children, 0)));
  const totalTravelers = adults + children;
  if (totalTravelers <= 0) throw new Error("At least one traveler is required");

  const airportCode = normalizeAirportCode(input?.airport?.code);
  const airportTier = resolveAirportTier(activePolicy, airportCode, input?.airport?.tier);
  const airportMultiplier = asNumber(activePolicy.airportTierMultipliers?.[airportTier], 1);

  const corporateRate = findCorporateRate(activePolicy, input?.options?.corporateAccountId, packageTier, airportCode, airportTier);
  const airportOverride = findAirportOverride(activePolicy, airportCode);

  const baseRateFromPolicy = asNumber(activePolicy.packageBaseRates?.[packageTier], 0);
  const baseRateFromCorporate = asNumber(corporateRate?.baseRate, 0);
  const flatRateOverride = asNumber(airportOverride?.packageFlatRates?.[packageTier], 0);

  const effectiveAdultRate =
    baseRateFromCorporate > 0
      ? baseRateFromCorporate
      : flatRateOverride > 0
        ? flatRateOverride
        : round2(baseRateFromPolicy * airportMultiplier);

  const childRateFactor = asNumber(activePolicy.travelerRules?.childRateFactor, 0.7);
  const effectiveChildRate = round2(effectiveAdultRate * childRateFactor);

  const adultTotal = round2(effectiveAdultRate * adults);
  const childTotal = round2(effectiveChildRate * children);

  const corporateFlatTotal = asNumber(corporateRate?.flatTotal, 0);
  const packageSubtotal = corporateFlatTotal > 0 ? corporateFlatTotal : round2(adultTotal + childTotal);

  const smallGroupMin = asNumber(activePolicy.groupDiscountRules?.smallGroupMin, 3);
  const smallGroupMax = asNumber(activePolicy.groupDiscountRules?.smallGroupMax, 4);
  const smallGroupDiscountPct = asNumber(activePolicy.groupDiscountRules?.smallGroupDiscountPct, 0.1);
  const largeGroupMin = asNumber(activePolicy.groupDiscountRules?.largeGroupMin, 5);
  const largeGroupDiscountPct = asNumber(activePolicy.groupDiscountRules?.largeGroupDiscountPct, 0.15);

  let groupDiscountPct = 0;
  if (totalTravelers >= largeGroupMin) groupDiscountPct = largeGroupDiscountPct;
  else if (totalTravelers >= smallGroupMin && totalTravelers <= smallGroupMax) groupDiscountPct = smallGroupDiscountPct;

  const packageDiscountAmount = round2(packageSubtotal * groupDiscountPct);
  const packageAfterDiscount = round2(packageSubtotal - packageDiscountAmount);

  const addOnMap = resolveAddOnMap(activePolicy);
  const addOnSelections = Array.isArray(input?.addOns) ? input.addOns : [];
  let addOnTotal = 0;
  const appliedAddOns = [];

  for (const addOn of addOnSelections) {
    const key = String(addOn?.key || "").trim();
    if (!key || !addOnMap.has(key)) continue;

    const definition = addOnMap.get(key);
    const quantity = Math.max(1, Math.floor(asNumber(addOn?.quantity, 1)));
    const travelersForAddOn = Math.max(1, Math.floor(asNumber(addOn?.travelers, totalTravelers)));
    const units = definition.pricingType === ADD_ON_PRICING_TYPES[0] ? travelersForAddOn * quantity : quantity;
    const total = round2(units * asNumber(definition.unitPrice, 0));
    addOnTotal = round2(addOnTotal + total);

    appliedAddOns.push({
      key: definition.key,
      label: definition.label,
      pricingType: definition.pricingType,
      unitPrice: round2(definition.unitPrice),
      quantity,
      travelers: definition.pricingType === ADD_ON_PRICING_TYPES[0] ? travelersForAddOn : undefined,
      total,
    });
  }

  const subtotalBeforeTime = round2(packageAfterDiscount + addOnTotal);

  const now = input?.schedule?.bookingDateTime ? new Date(input.schedule.bookingDateTime) : new Date();
  const serviceDate = input?.schedule?.serviceDateTime ? new Date(input.schedule.serviceDateTime) : null;
  const bookedWithinHours = serviceDate ? (serviceDate.getTime() - now.getTime()) / 3600000 : Number.POSITIVE_INFINITY;
  const isLastMinute = bookedWithinHours <= asNumber(activePolicy.timeAdjustments?.lastMinuteWindowHours, 24);
  const isPeakWindow = Boolean(input?.schedule?.isPeakWindow);

  const lastMinutePct = isLastMinute ? asNumber(activePolicy.timeAdjustments?.lastMinutePct, 0.2) : 0;
  const peakWindowPct = isPeakWindow ? asNumber(activePolicy.timeAdjustments?.peakWindowPct, 0.15) : 0;
  const timeAdjustmentPct = lastMinutePct + peakWindowPct;
  const timeAdjustmentAmount = round2(subtotalBeforeTime * timeAdjustmentPct);
  const subtotalAfterTime = round2(subtotalBeforeTime + timeAdjustmentAmount);

  const marginDefaults = activePolicy.serviceMargin || {};
  const minMarginPct = asNumber(marginDefaults.minPct, 0.08);
  const maxMarginPct = asNumber(marginDefaults.maxPct, 0.12);
  const fallbackMarginPct = asNumber(marginDefaults.defaultPct, 0.1);
  const requestedMarginPct = asNumber(input?.options?.serviceMarginPct, fallbackMarginPct);
  const serviceMarginPct = clamp(requestedMarginPct, minMarginPct, maxMarginPct);
  const serviceMarginAmount = round2(subtotalAfterTime * serviceMarginPct);

  const requestedTaxRate = asNumber(input?.options?.taxRatePct, activePolicy.taxRatePct || 0);
  const taxRatePct = Math.max(0, requestedTaxRate);
  const taxAmount = round2((subtotalAfterTime + serviceMarginAmount) * taxRatePct);

  let finalTotal = round2(subtotalAfterTime + serviceMarginAmount + taxAmount);
  const manualFinalTotal = asNumber(input?.options?.manualFinalTotal, 0);
  const appliedManualOverride = allowManualOverride && manualFinalTotal > 0;
  if (appliedManualOverride) finalTotal = round2(manualFinalTotal);

  return {
    currency: activePolicy.currency || "USD",
    policy: {
      key: activePolicy.key,
      id: activePolicy._id ? String(activePolicy._id) : null,
      updatedAt: activePolicy.updatedAt || null,
    },
    input: {
      airportCode,
      airportTier,
      packageTier,
      travelers: { adults, children, total: totalTravelers },
      schedule: {
        isPeakWindow,
        bookedWithinHours: Number.isFinite(bookedWithinHours) ? round2(bookedWithinHours) : null,
      },
      corporateAccountId: input?.options?.corporateAccountId || null,
    },
    breakdown: {
      package: {
        baseRate: round2(baseRateFromPolicy),
        airportMultiplier: round2(airportMultiplier),
        effectiveAdultRate,
        effectiveChildRate,
        adultTotal,
        childTotal,
        subtotal: round2(packageSubtotal),
        discountPct: round2(groupDiscountPct),
        discountAmount: packageDiscountAmount,
        subtotalAfterDiscount: packageAfterDiscount,
        source:
          corporateFlatTotal > 0
            ? "CORPORATE_FLAT_TOTAL"
            : baseRateFromCorporate > 0
              ? "CORPORATE_BASE_RATE"
              : flatRateOverride > 0
                ? "AIRPORT_FLAT_RATE"
                : "POLICY_BASE_RATE",
      },
      addOns: {
        items: appliedAddOns,
        total: addOnTotal,
      },
      timeAdjustments: {
        isLastMinute,
        isPeakWindow,
        pct: round2(timeAdjustmentPct),
        amount: timeAdjustmentAmount,
      },
      serviceMargin: {
        pct: round2(serviceMarginPct),
        amount: serviceMarginAmount,
      },
      tax: {
        pct: round2(taxRatePct),
        amount: taxAmount,
      },
      subtotalBeforeTime,
      subtotalAfterTime,
      finalTotal,
    },
    overrides: {
      corporateRateApplied: Boolean(corporateRate),
      airportOverrideApplied: Boolean(airportOverride),
      manualTotalOverrideApplied: appliedManualOverride,
      corporateRate,
    },
  };
}

export async function calculateBookingQuote(input, options = {}) {
  const policy = await getOrCreateActivePricingPolicy();
  return calculateBookingQuoteFromPolicy(input, policy, options);
}

export function calculateConciergePayoutFromPolicy(input, policy, { allowManualOverride = false } = {}) {
  const activePolicy = normalizePolicy(policy);
  const packageTier = String(input?.packageTier || "").trim().toUpperCase();
  if (!PACKAGE_TIERS.includes(packageTier)) throw new Error("Invalid package tier");

  const airportTier = input?.airportTier && AIRPORT_TIERS.includes(input.airportTier) ? input.airportTier : activePolicy.defaultAirportTier || "TIER_3";
  const totalTravelers = Math.max(1, Math.floor(asNumber(input?.travelers?.total, 1)));
  const addOnMap = resolveAddOnMap(activePolicy);
  const addOnSelections = Array.isArray(input?.addOns) ? input.addOns : [];

  const baseFromPolicy = asNumber(activePolicy.payoutRules?.packageBasePayouts?.[packageTier], 0);
  const airportOverride = findAirportOverride(activePolicy, input?.airportCode);
  const baseFromAirportOverride = asNumber(airportOverride?.packagePayoutOverrides?.[packageTier], 0);
  const corporateRate = findCorporateRate(activePolicy, input?.corporateAccountId, packageTier, input?.airportCode, airportTier);
  const corporateFlatPayout = asNumber(corporateRate?.conciergeFlatPayout, 0);

  const tierPct = asNumber(activePolicy.payoutRules?.tierAdjustmentPct?.[airportTier], 0);
  const packageBasePayout = baseFromAirportOverride > 0 ? baseFromAirportOverride : baseFromPolicy;
  const packagePayout = corporateFlatPayout > 0 ? corporateFlatPayout : round2(packageBasePayout * (1 + tierPct));

  let addOnPayout = 0;
  const addOnBreakdown = [];
  for (const addOn of addOnSelections) {
    const key = String(addOn?.key || "").trim();
    if (!key || !addOnMap.has(key)) continue;
    const definition = addOnMap.get(key);
    const quantity = Math.max(1, Math.floor(asNumber(addOn?.quantity, 1)));
    const travelersForAddOn = Math.max(1, Math.floor(asNumber(addOn?.travelers, totalTravelers)));
    const units = definition.pricingType === ADD_ON_PRICING_TYPES[0] ? travelersForAddOn * quantity : quantity;
    const payout = round2(units * asNumber(definition.conciergePayout, 0));
    addOnPayout = round2(addOnPayout + payout);
    addOnBreakdown.push({
      key: definition.key,
      pricingType: definition.pricingType,
      conciergeUnitPayout: round2(definition.conciergePayout),
      quantity,
      travelers: definition.pricingType === ADD_ON_PRICING_TYPES[0] ? travelersForAddOn : undefined,
      payout,
    });
  }

  const urgentBonusRules = activePolicy.payoutRules?.urgentBookingBonus || {};
  const bookedWithinHours = asNumber(input?.bookedWithinHours, Number.POSITIVE_INFINITY);
  const urgentBonus =
    urgentBonusRules.enabled !== false && bookedWithinHours <= asNumber(urgentBonusRules.withinHours, 24)
      ? round2(asNumber(urgentBonusRules.amount, 0))
      : 0;

  const bonusRules = activePolicy.payoutRules?.performanceBonuses || {};
  const performanceBonuses = {
    fiveStarReview: input?.performance?.fiveStarReview ? round2(asNumber(bonusRules.fiveStarReview, 20)) : 0,
    repeatVipClient: input?.performance?.repeatVipClient ? round2(asNumber(bonusRules.repeatVipClient, 30)) : 0,
    corporateExecutiveClient: input?.performance?.corporateExecutiveClient ? round2(asNumber(bonusRules.corporateExecutiveClient, 50)) : 0,
  };
  const performanceBonusTotal = round2(performanceBonuses.fiveStarReview + performanceBonuses.repeatVipClient + performanceBonuses.corporateExecutiveClient);

  const preCancellationTotal = round2(packagePayout + addOnPayout + urgentBonus + performanceBonusTotal);

  const cancellationPolicy = activePolicy.payoutRules?.cancellationPolicy || {};
  const cancellation = input?.cancellation || {};
  let cancellationMultiplier = 1;
  if (cancellation?.cancelled) {
    if (cancellation?.onSite) {
      cancellationMultiplier = asNumber(cancellationPolicy.onSiteCancellationPct, 1);
    } else {
      const hoursBeforeService = asNumber(cancellation.hoursBeforeService, Number.POSITIVE_INFINITY);
      cancellationMultiplier =
        hoursBeforeService <= asNumber(cancellationPolicy.noPayoutWindowHours, 24) ? asNumber(cancellationPolicy.lateCancellationPct, 0.5) : 0;
    }
  }
  cancellationMultiplier = clamp(cancellationMultiplier, 0, 1);

  let finalPayout = round2(preCancellationTotal * cancellationMultiplier);
  const manualPayout = asNumber(input?.manualPayout, 0);
  const manualOverrideApplied = allowManualOverride && manualPayout > 0;
  if (manualOverrideApplied) finalPayout = round2(manualPayout);

  return {
    packageTier,
    airportTier,
    breakdown: {
      packageBasePayout: round2(packageBasePayout),
      tierAdjustmentPct: round2(tierPct),
      packagePayout: round2(packagePayout),
      addOns: addOnBreakdown,
      addOnPayout: round2(addOnPayout),
      urgentBonus,
      performanceBonuses,
      performanceBonusTotal,
      preCancellationTotal,
      cancellationMultiplier: round2(cancellationMultiplier),
      finalPayout: round2(finalPayout),
    },
    overrides: {
      airportOverrideApplied: Boolean(baseFromAirportOverride > 0),
      corporateFlatPayoutApplied: Boolean(corporateFlatPayout > 0),
      manualPayoutOverrideApplied: manualOverrideApplied,
    },
  };
}

export async function calculateConciergePayout(input, options = {}) {
  const policy = await getOrCreateActivePricingPolicy();
  return calculateConciergePayoutFromPolicy(input, policy, options);
}

export async function calculatePayoutForBooking(booking, { allowManualOverride = false, performance = {}, cancellation = null } = {}) {
  const snapshot = booking?.pricingSnapshot || {};
  const quoteInput = snapshot?.input || {};
  const addOns = snapshot?.breakdown?.addOns?.items || [];

  const serviceDateTime = booking?.flight?.dateTime ? new Date(booking.flight.dateTime) : null;
  const bookingDateTime = booking?.createdAt ? new Date(booking.createdAt) : new Date();
  const bookedWithinHours = serviceDateTime ? (serviceDateTime.getTime() - bookingDateTime.getTime()) / 3600000 : Number.POSITIVE_INFINITY;

  const input = {
    packageTier: booking?.packageTier || quoteInput?.packageTier || snapshot?.input?.packageTier,
    airportTier: quoteInput?.airportTier,
    airportCode: quoteInput?.airportCode || booking?.flight?.airport?.code,
    corporateAccountId: quoteInput?.corporateAccountId,
    travelers: quoteInput?.travelers || {
      total: asNumber(booking?.extras?.adults, 0) + asNumber(booking?.extras?.children, 0),
    },
    addOns: addOns.map((item) => ({
      key: item.key,
      quantity: item.quantity,
      travelers: item.travelers,
    })),
    bookedWithinHours,
    performance,
    cancellation: cancellation || { cancelled: false },
    manualPayout: booking?.payoutSnapshot?.manualPayout,
  };

  return calculateConciergePayout(input, { allowManualOverride });
}
