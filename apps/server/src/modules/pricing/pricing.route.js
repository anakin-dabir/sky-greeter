import { verifyJWTToken, roleCheck } from "../../middleware/index.js";
import {
  createPayoutQuote,
  createPricing,
  createPricingQuote,
  deletePricing,
  getAviationStackAirports,
  getActivePricing,
  getAirportLocationOptions,
  getActivePricingPolicy,
  getAllPricing,
  getPricingById,
  upsertAirportTier,
  updatePricing,
  updatePricingPolicySection,
  upsertActivePricingPolicy,
} from "./pricing.controller.js";
import { ADMIN_ROLES } from "@worldwidegreeter/config";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const pricingRouter = router => {
  router.get("/calculator/policy", getActivePricingPolicy);
  router.get("/calculator/policy/airport-locations", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), getAirportLocationOptions);
  router.get("/airport-locations", getAviationStackAirports);
  router.put("/calculator/policy/airport-tiers/:airportCode", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), upsertAirportTier);
  router.post("/calculator/quote", verifyJWTToken, roleCheck(["CUSTOMER", "CONCIERGE", ...ADMIN_ROLES]), createPricingQuote);
  router.post("/calculator/payout", verifyJWTToken, roleCheck(["CUSTOMER", "CONCIERGE", ...ADMIN_ROLES]), createPayoutQuote);
  router.put("/calculator/policy", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), upsertActivePricingPolicy);
  router.patch("/calculator/policy/:section", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), updatePricingPolicySection);

  router.get("/", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), getAllPricing);
  router.get("/active", getActivePricing);
  router.get("/:id", verifyJWTToken, getPricingById);
  router.post("/", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), createPricing);
  router.patch("/:id", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), updatePricing);
  router.delete("/:id", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), deletePricing);

  return router;
};
