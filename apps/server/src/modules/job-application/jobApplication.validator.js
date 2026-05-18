// @ts-check
import { z } from "zod";
import { JOB_APPLICATION_ENUMS } from "./jobApplication.model.js";

const { APPLICATION_STATUSES } = JOB_APPLICATION_ENUMS;

const workExperienceSchema = z.object({
  title: z.string().min(1),
  company: z.string().optional(),
  duration: z.string().optional(),
  details: z.array(z.string()).default([]),
});

export const createJobApplicationSchema = z.object({
  jobCode: z.string().min(1, "Job code is required"),
  name: z.string().min(1, "Name is required"),
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  phone: z.string().min(5, "Phone number is too short"),

  residentialAddress: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  country: z.string().min(1, "Country is required"),

  languagesSpoken: z.array(z.string()).default([]),
  availability: z.string().min(1, "Availability is required"),
  proofOfWork: z.array(z.string()).default([]),

  workExperience: z.array(workExperienceSchema).default([]),

  // These are set by our controller, not the frontend
  resumeUrl: z.string().min(1, "Resume path is missing"),
  professionalPhotoUrl: z.string().optional().nullable(),
});

export const listApplicationsQuerySchema = z.object({
  jobCode: z.string().optional(),
  status: z.enum(APPLICATION_STATUSES).optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export const updateApplicationStatusSchema = z.object({
  status: z.enum(APPLICATION_STATUSES),
  decisionNote: z.string().optional().nullable(),
});
