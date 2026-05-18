import { z } from "zod";
import { coordinateSchema } from "./common.validators.js";

export const routeRequestSchema = z.object({
  origin: coordinateSchema,
  destination: coordinateSchema,
  vehicleType: z.enum(["car", "bike"]).default("car"),
});
