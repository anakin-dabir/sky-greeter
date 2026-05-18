import { z } from "zod";
import { objectIdSchema } from "./common.validators.js";

export const getConciergesToAssignQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  "address._city": z.string().trim().optional(),
});

export const customerProfilesQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  search: z.string().trim().optional(),
  userId: objectIdSchema.optional(),
});

export const customerIdParamSchema = z.object({
  id: objectIdSchema,
});

export const customerBookingsQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
});

export const customerModerationActionBodySchema = z.object({
  reason: z.string().trim().max(300).optional(),
});
