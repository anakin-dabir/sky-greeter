import crypto from "crypto";
import axios from "axios";
import { stripeConfig, getStripeHeaders } from "./stripe.config.js";
import { AppError } from "../../response/index.js";

export async function createCheckoutSession({ amount, currency, bookingId, customerEmail, redirectUrl, lineItemName }) {
  const params = new URLSearchParams();
  params.append("mode", "payment");
  params.append("success_url", redirectUrl);
  params.append("cancel_url", redirectUrl);
  params.append("line_items[0][price_data][currency]", currency.toLowerCase());
  params.append("line_items[0][price_data][unit_amount]", String(amount));
  params.append("line_items[0][price_data][product_data][name]", lineItemName);
  params.append("line_items[0][quantity]", "1");
  params.append("metadata[bookingId]", String(bookingId));
  if (customerEmail) params.append("customer_email", customerEmail);

  try {
    const { data } = await axios.post(`${stripeConfig.apiBase}/checkout/sessions`, params.toString(), {
      headers: getStripeHeaders(),
    });
    return data;
  } catch (err) {
    console.error("Stripe checkout error:", err.response?.data || err.message);
    throw new AppError("Failed to create payment session", 500);
  }
}

export function verifyWebhookSignature(payload, signature) {
  if (!signature) return null;

  const parts = signature.split(",").reduce((acc, part) => {
    const [key, val] = part.split("=");
    acc[key] = val;
    return acc;
  }, {});

  const timestamp = parts.t;
  const sig = parts.v1;
  if (!timestamp || !sig) return null;

  const signedPayload = `${timestamp}.${payload}`;
  const expected = crypto.createHmac("sha256", stripeConfig.webhookSecret).update(signedPayload).digest("hex");

  if (crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return JSON.parse(payload);
  }
  return null;
}

export async function getCheckoutSession(sessionId) {
  try {
    const { data } = await axios.get(`${stripeConfig.apiBase}/checkout/sessions/${sessionId}`, {
      headers: getStripeHeaders(),
    });
    return data;
  } catch (err) {
    console.error("Stripe get session error:", err.response?.data || err.message);
    throw new AppError("Failed to retrieve payment session", 500);
  }
}
