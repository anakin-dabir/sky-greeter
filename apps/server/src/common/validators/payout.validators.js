import { z } from "zod";
import { numberSchema, objectIdSchema } from "./common.validators.js";

export const requestPayoutSchema = z
  .object({
    amount: numberSchema,
    payoutMethod: z.string().trim().optional(),
    payoutMethodId: objectIdSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.payoutMethod && !data.payoutMethodId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["payoutMethod"],
        message: "Payout method is required",
      });
    }
  })
  .strict();

export const getPayoutRequestsSchema = z
  .object({
    page: z.string().optional(),
    status: z.string().optional(),
    after: z.coerce.date().optional(),
    limit: z.string().optional(),
    user: objectIdSchema.optional(),
  })
  .strict();

export const createPayoutMethodSchema = z
  .object({
    type: z.string().trim().nonempty("Type is required"),
    label: z.string().trim().nonempty("Label is required"),
    detail: z.string().trim().nonempty("Detail is required"),
    sub: z.string().trim().optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
    isDefault: z.boolean().optional(),
  })
  .strict();
