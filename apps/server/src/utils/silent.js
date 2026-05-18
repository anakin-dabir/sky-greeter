import { logger } from "./logger.js";

export const silent = (promiseOrFn, context = {}) => {
  const fn = typeof promiseOrFn === "function" ? promiseOrFn : () => Promise.resolve(promiseOrFn);
  failsafe(fn, context);
};

export const failsafe = async (fn, context = {}) => {
  try {
    await fn();
  } catch (error) {
    logger.error("FAILSAFE", error, context);
  }
};
