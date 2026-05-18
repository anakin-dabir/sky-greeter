import express from "express";
import { roleCheck } from "../../middleware/roleCheck.js";
import { verifyJWTToken } from "../../middleware/verifyToken.js";
import { getCallToken, voiceWebhook } from "./call.controller.js";

const isTwilioEnabled = () => process.env.TWILIO_ENABLED === "true";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const callRouter = (router) => {
  const disabledHandler = (_req, res) => res.status(503).json({ success: false, message: "Call feature is disabled" });

  router.post("/token", isTwilioEnabled() ? [verifyJWTToken, roleCheck(["CUSTOMER"]), getCallToken] : disabledHandler);
  router.post("/voice", isTwilioEnabled() ? [express.urlencoded({ extended: false }), voiceWebhook] : disabledHandler);

  return router;
};
