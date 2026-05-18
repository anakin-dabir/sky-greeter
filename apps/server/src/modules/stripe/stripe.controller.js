import { stripeConfig } from "./stripe.config.js";
import { catchAsync, sendResponse } from "../../response/index.js";

export const getStatus = catchAsync(async (req, res) => {
  const isConfigured = !!(stripeConfig.secretKey && stripeConfig.webhookSecret);
  sendResponse(res, 200, "Stripe status", { configured: isConfigured });
});
