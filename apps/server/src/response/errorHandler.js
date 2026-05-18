import { ZodError } from "zod";
import { AppError, sendResponse } from "./index.js";
import { logger } from "../utils/logger.js";

const formatZodError = (res, error) => {
  const errors = error?.issues?.map(err => ({ field: err.path.join("."), message: err.message }));
  return res.status(400).json({ message: "Validation failed", errors: errors });
};

const globalErrorHandler = (err, req, res, next) => {
  if (err?.statusCode !== 301) {
    logger.error("ERROR:", err);
  }

  if (err instanceof SyntaxError) return sendResponse(res, 400, "Invalid JSON format, please check your request body");
  if (err instanceof ZodError) return formatZodError(res, err);
  if (err instanceof AppError) return sendResponse(res, err.statusCode, err.message);
  return sendResponse(res, 500, "Internal Server Error");
};

export default globalErrorHandler;
