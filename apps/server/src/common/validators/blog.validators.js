import { z } from "zod";

const trimToUndefined = value => {
  if (value === null || value === undefined) return undefined;
  if (typeof value !== "string") return value;

  const trimmed = value.trim();
  return trimmed.length ? trimmed : undefined;
};

export const blogListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    search: z.preprocess(trimToUndefined, z.string().max(120).optional()),
    tag: z.preprocess(trimToUndefined, z.string().max(60).optional()),
  })
  .strict();

export const blogRecentQuerySchema = z
  .object({
    limit: z.coerce.number().int().min(1).max(12).optional(),
  })
  .strict();

export const blogSlugParamSchema = z
  .object({
    slug: z.string().trim().min(1).max(160),
  })
  .strict();
