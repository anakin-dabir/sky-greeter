// @ts-check
import { z } from "zod";
import { JOB_ENUMS } from "./job.model.js";

const { JOB_STATUSES, JOB_LOCATIONS, JOB_TYPES } = JOB_ENUMS;

export const jobCreateSchema = z.object({
  category: z.string().min(1),
  title: z.string().min(1),

  description: z.string().min(1).max(500),
  jobDescription: z.string().min(1).max(2000),

  location: z.enum(JOB_LOCATIONS),
  type: z.enum(JOB_TYPES),
  salaryType: z.string().min(1),

  responsibilities: z.array(z.string()).optional().default([]),
  requiredQualifications: z.array(z.string()).optional().default([]),
  preferredQualifications: z.array(z.string()).optional().default([]),

  // allow draft/publish flow from admin
  status: z.enum(JOB_STATUSES).optional().default("Draft"),
});

export const jobUpdateSchema = jobCreateSchema.partial();

export const jobStatusSchema = z.object({
  status: z.enum(JOB_STATUSES),
});

export const jobAdminQuerySchema = z.object({
  search: z.string().optional(),
  status: z.enum(JOB_STATUSES).optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export const jobPublicQuerySchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});
