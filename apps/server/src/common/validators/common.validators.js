import { Types } from "mongoose";
import { z } from "zod";

export const objectIdSchema = z.string().refine(val => Types.ObjectId.isValid(val), {
  message: "Invalid id",
});

export const objectIdVerifyAndConvert = objectIdSchema.transform(val => new Types.ObjectId(val));

export const enforcedEmptySchema = z.object({}).strict();

export const numberSchema = z.coerce.number().gt(0, "Must be greater than 0");
export const emailSchema = z.string().trim().toLowerCase().email().min(1).max(255);
export const passwordSchema = z.string().trim().min(6).max(255);

export const ssnRegex = /^(?:\d{3}-\d{2}-\d{4}|\d{9})$/;

export const coordinateSchema = z.object({
  latitude: z.number().min(-90, { message: "Latitude must be between -90 and 90" }).max(90, { message: "Latitude must be between -90 and 90" }),
  longitude: z.number().min(-180, { message: "Longitude must be between -180 and 180" }).max(180, { message: "Longitude must be between -180 and 180" }),
});
