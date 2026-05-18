import { z } from "zod";

export const servicePriceSchema = z.object({
  noOfAdults: z.coerce.number().min(1),
  serviceType: z.string().trim(),
});
