import rateLimit from "express-rate-limit";

export const rateLimiter = (noOfRequests = 100, timeWindow = 60 * 1000 /** 1 Minute */) =>
  rateLimit({
    windowMs: timeWindow,
    max: noOfRequests,
    message: "Too many requests, please slow down.",
    standardHeaders: true,
    legacyHeaders: false,
  });
