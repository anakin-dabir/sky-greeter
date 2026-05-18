import { z } from "zod";
import { objectIdSchema } from "./common.validators.js";
import { PRICING_TYPES_KEYS_ENUM } from "../../models/pricing.model.js";

const pricingTypes = Object.keys(PRICING_TYPES_KEYS_ENUM);

export const createPricingSchema = z.object({
  tag: z.string().min(1).max(100),
  description: z.string().min(1).max(500),
  features: z.array(z.string()).min(1),
  pricingType: z.enum(pricingTypes),
  account: z.number().positive(),
  currency: z.string().length(3),
});

export const updatePricingSchema = createPricingSchema.partial().extend({
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  isPriority: z.boolean().optional(),
  totalTimeBooked: z.number().optional(),
  totalRevenue: z.number().optional(),
});

export const pricingIdSchema = z.object({
  id: objectIdSchema,
});
