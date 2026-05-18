import { getAllowedOAuthOrigins } from "../config/index.js";
import { AppError } from "../response/index.js";

export function validateDomain(req, res, next) {
  const origin = req.headers.origin || "";

  const allowedDomains = getAllowedOAuthOrigins();
  const isAllowed = allowedDomains.includes(origin);

  if (!isAllowed) return next(new AppError("Unauthorized Auth request", 403));

  next();
}
