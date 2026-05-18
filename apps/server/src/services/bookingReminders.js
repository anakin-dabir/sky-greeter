import { BookingModel } from "../models/index.js";
import { sendTemplateEmail } from "../mailer/index.js";
import { logger } from "../utils/index.js";
import { getAppBaseUrl } from "../config/index.js";
import { USER_ROLES } from "@worldwidegreeter/config";

/**
 * Calculate time until service in a human-readable format
 */
function getTimeUntilService(dateTime) {
  const now = new Date();
  const service = new Date(dateTime);
  const diffMs = service - now;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  if (diffHours >= 24) {
    const days = Math.floor(diffHours / 24);
    return `${days} day${days > 1 ? 's' : ''}`;
  } else if (diffHours > 0) {
    return `${diffHours} hour${diffHours > 1 ? 's' : ''}`;
  } else {
    return `${diffMins} minute${diffMins > 1 ? 's' : ''}`;
  }
}

/**
 * Get passenger display name
 */
function getPassengerDisplayName(booking, user) {
  if (booking.passenger?.firstName || booking.passenger?.lastName) {
    return `${booking.passenger.title || ''} ${booking.passenger.firstName || ''} ${booking.passenger.lastName || ''}`.trim();
  }
  return `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Valued Customer';
}

/**
 * Get airport display name
 */
function getAirportDisplayName(booking) {
  if (booking.flight?.airport?.name) {
    return `${booking.flight.airport.name} (${booking.flight.airport.code || ''})`.trim();
  }
  return booking.flight?.airport?.code || booking.airport || 'Airport';
}

/**
 * Send booking reminder emails
 * @param {number} hoursAhead - How many hours ahead to check (default: 2)
 */
export async function sendBookingReminders(hoursAhead = 2) {
  try {
    const now = new Date();
    const targetTime = new Date(now.getTime() + hoursAhead * 60 * 60 * 1000);
    const windowStart = new Date(targetTime.getTime() - 30 * 60 * 1000); // 30 min before
    const windowEnd = new Date(targetTime.getTime() + 30 * 60 * 1000); // 30 min after

    logger.log(`[BOOKING_REMINDERS] Checking for bookings between ${windowStart.toISOString()} and ${windowEnd.toISOString()}`);

    // Find bookings that:
    // 1. Are in PENDING or ASSIGNED status
    // 2. Have service time in the target window
    // 3. Haven't been reminded for this time window
    const bookings = await BookingModel.find({
      status: { $in: ["PENDING", "ASSIGNED", "ACTIVE"] },
      "flight.dateTime": { $gte: windowStart, $lte: windowEnd },
      [`reminders.${hoursAhead}h`]: { $ne: true },
    })
      .populate("user", "email firstName lastName")
      .populate("concierge", "email firstName lastName")
      .lean();

    logger.log(`[BOOKING_REMINDERS] Found ${bookings.length} bookings to remind`);

    for (const booking of bookings) {
      try {
        const serviceDateTime = new Date(booking.flight.dateTime);
        const timeUntil = getTimeUntilService(serviceDateTime);
        const serviceDate = serviceDateTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        const serviceTime = serviceDateTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        const conciergeName = booking.concierge
          ? `${booking.concierge.firstName || ''} ${booking.concierge.lastName || ''}`.trim()
          : null;

        const emailsSent = [];

        // Send to customer
        const user = booking.user;
        if (user?.email) {
          await sendTemplateEmail({
            to: user.email,
            subject: `Reminder: Your airport service is in ${timeUntil}`,
            templateName: "booking-reminder",
            templateData: {
              bookingId: booking.bookingId || String(booking._id),
              passengerName: getPassengerDisplayName(booking, user),
              serviceType: booking.serviceType || "Airport Concierge Service",
              airport: getAirportDisplayName(booking),
              flightNo: booking.flight?.flightNo || "-",
              packageTier: booking.packageTier || "-",
              conciergeName,
              serviceDate,
              serviceTime,
              timeUntilService: timeUntil,
              meetingPoint: booking.pickupLocation || booking.flight?.gate || "Check your booking details",
              dashboardUrl: `${getAppBaseUrl(USER_ROLES.CUSTOMER)}/dashboard/booking/${booking._id}`,
              trackingUrl: booking.status === "ACTIVE"
                ? `${getAppBaseUrl(USER_ROLES.CUSTOMER)}/dashboard/booking/${booking._id}?view=tracking`
                : null,
            },
          });
          emailsSent.push(user.email);
        }

        // Send to concierge if assigned
        const concierge = booking.concierge;
        if (concierge?.email) {
          await sendTemplateEmail({
            to: concierge.email,
            subject: `Upcoming Assignment Reminder: ${timeUntil}`,
            templateName: "booking-reminder",
            templateData: {
              bookingId: booking.bookingId || String(booking._id),
              passengerName: getPassengerDisplayName(booking, user),
              serviceType: booking.serviceType || "Airport Concierge Service",
              airport: getAirportDisplayName(booking),
              flightNo: booking.flight?.flightNo || "-",
              packageTier: booking.packageTier || "-",
              conciergeName,
              serviceDate,
              serviceTime,
              timeUntilService: timeUntil,
              meetingPoint: booking.pickupLocation || booking.flight?.gate || "Check your booking details",
              dashboardUrl: `${getAppBaseUrl(USER_ROLES.CONCIERGE)}/assignments/${booking._id}`,
              trackingUrl: null,
            },
          });
          emailsSent.push(concierge.email);
        }

        if (!emailsSent.length) {
          logger.log(`[BOOKING_REMINDERS] Skipping booking ${booking.bookingId} - no emails found`);
          continue;
        }

        await BookingModel.updateOne(
          { _id: booking._id },
          { $set: { [`reminders.${hoursAhead}h`]: true, [`reminders.${hoursAhead}h_sentAt`]: new Date() } }
        );

        logger.log(`[BOOKING_REMINDERS] ✅ Sent reminder(s) to [${emailsSent.join(', ')}] for booking ${booking.bookingId}`);
      } catch (error) {
        logger.error(`[BOOKING_REMINDERS] ❌ Error sending reminder for booking ${booking.bookingId}:`, error);
      }
    }

    return { sent: bookings.length };
  } catch (error) {
    logger.error("[BOOKING_REMINDERS] Error in sendBookingReminders:", error);
    throw error;
  }
}
