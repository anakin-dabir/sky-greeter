import { getAppBaseUrl } from "../../config/url.config.js";
import { createCheckoutSession } from "../stripe/stripe.services.js";

export async function generatePaymentLink(booking, device) {
  const amountInCents = Math.round(booking.price.basePrice * 100);
  const redirectUrl = device === "WEB" ? `${getAppBaseUrl()}/booking/thank-you/${booking._id}` : `worldwidegreeter://booking/thank-you/${booking._id}`;

  const session = await createCheckoutSession({
    amount: amountInCents,
    currency: booking.price.currency,
    bookingId: booking._id,
    customerEmail: booking.passenger.email,
    redirectUrl,
    lineItemName: booking.serviceType,
  });

  return { url: session.url, sessionId: session.id };
}
