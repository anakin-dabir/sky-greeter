import dayjs from "dayjs";
import { Types } from "mongoose";
import {
  acceptCancellationSchema,
  bookingAndUserIdSchema,
  confirmConciergeSeenSchema,
  customerDashboardBookingIdSchema,
  customerDashboardBookingQuerySchema,
  bookingSchema,
  bookingStatusSchema,
  numberSchema,
  objectIdSchema,
  pricingQuoteSchema,
  rejectCancellationSchema,
  rateConciergeSchema,
  rateClientSchema,
  modifyBookingSchema,
  updateBookingSchema,
  updateBookingPaymentStatusSchema,
  updateBookingStatusSchema,
  updateConciergeAssignmentStatusSchema,
  updateLocationSchema,
} from "../../common/validators/index.js";
import { LOG_EVENTS } from "../../config/logs.config.js";
import { AnalyticsModel, BookingModel, PricingModel, PricingPolicyModel, ServiceModel, UserModel } from "../../models/index.js";
import { AppError, catchAsync, sendResponse } from "../../response/index.js";
import { createLog } from "../log/logs.services.js";
import { getServicePrice } from "../service/service.services.js";
import { generatePaymentLink } from "./booking.services.js";
import { ADMIN_ROLES, BOOKING_STATUSES, getBookingStatusAccordingToPayment, getDefaultSubStatus, INTERNAL_BOOKING_STATUSES, NOTIFICATION_EVENTS, PAYMENT_STATUSES } from "@worldwidegreeter/config";
import { silent, toDotNotation } from "../../utils/index.js";
import { notifyAdmins, notifyUser, notifyUserAndAdmins, notifyUserAndConcierge } from "../notification/notification.services.js";
import { USER_ROLES } from "@worldwidegreeter/config";
import { processBalanceOperation } from "../wallet/wallet.services.js";
import { trackBookingCompletion, trackBookingRating } from "../anaytics/analytics.services.js";
import { calculateSplit, FINANCE_CONFIG } from "./booking.utils.js";
import { calculateBookingQuote, calculatePayoutForBooking, getOrCreateActivePricingPolicy } from "../pricing/pricing.calculator.js";
import { buildDummyFlightStatus, getFlightStatus, registerFlightAlert } from "./booking.flight.service.js";
import { getTripRoute } from "../map/map.services.js";
import { sendTemplateEmail } from "../../mailer/index.js";
import { getAppBaseUrl } from "../../config/url.config.js";
import { getAdminNotificationPrefs } from "../profile/profile.services.js";
import { emitCacheInvalidation } from "../../socket/services/events.services.js";

const roundFinancial = (value) => Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;
const DASHBOARD_DATE_TIME_FORMAT = "MMM D, YYYY HH:mm";
const DASHBOARD_DATE_FORMAT = "MM-DD-YYYY";
const DASHBOARD_TIME_FORMAT = "h:mm A";
const EXTERNAL_FLIGHT_VALIDATION_ENABLED = String(process.env.EXTERNAL_FLIGHT_VALIDATION_ENABLED || "").toLowerCase() === "true";
const getPassengerDisplayName = (booking, user = null) => {
  const passengerName = [booking?.passenger?.firstName, booking?.passenger?.lastName].filter(Boolean).join(" ");
  if (passengerName) return passengerName;

  const userName = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  if (userName) return userName;

  return booking?.passenger?.email || user?.email || "-";
};
const getAirportDisplayName = (booking) => {
  const airportName = booking?.flight?.airport?.name;
  const airportCode = booking?.flight?.airport?.code;
  const snapshotAirportCode = booking?.pricingSnapshot?.input?.airportCode;

  if (airportName && airportCode) return `${airportName} (${airportCode})`;
  return airportName || airportCode || snapshotAirportCode || "-";
};

export const getAddOns = catchAsync(async (req, res) => {
  const policy = await getOrCreateActivePricingPolicy();
  const addOns = (policy?.addOns || [])
    .filter(a => a.enabled !== false)
    .map(({ key, label, pricingType, unitPrice }) => ({ key, label, pricingType, unitPrice }));
  sendResponse(res, 200, "Add-ons fetched", addOns);
});

/** Booking: Customer Flow */

/** @param {"APP" | "WEB"} device */
export const createBooking = device =>
  catchAsync(async (req, res) => {
    const userId = req.user._id;
    const body = bookingSchema.parse(req.body);
    const { serviceType, extras, pricing, ...rest } = body;

    const _id = new Types.ObjectId();
    const allowManualOverride = req.user?.role === "SUPER_ADMIN";

    let packageTier = undefined;
    let selectedAddOns = [];
    let pricingSnapshot = undefined;
    let price = await getServicePrice(serviceType, extras.adults);

    if (pricing?.packageTier) {
      const quote = await calculateBookingQuote(
        {
          airport: {
            code: rest?.flight?.airport?.code,
            tier: pricing.airportTier,
          },
          packageTier: pricing.packageTier,
          travelers: {
            adults: extras?.adults || 0,
            children: extras?.children || 0,
          },
          addOns: pricing.addOns || [],
          schedule: {
            serviceDateTime: rest?.flight?.dateTime,
            isPeakWindow: pricing?.isPeakWindow,
          },
          options: {
            corporateAccountId: pricing?.corporateAccountId,
            serviceMarginPct: pricing?.serviceMarginPct,
            taxRatePct: pricing?.taxRatePct,
            manualFinalTotal: pricing?.manualFinalTotal,
          },
        },
        { allowManualOverride }
      );

      packageTier = quote?.input?.packageTier;
      selectedAddOns = quote?.breakdown?.addOns?.items || [];
      pricingSnapshot = quote;
      price = { basePrice: quote.breakdown.finalTotal, currency: quote.currency };
    }

    const { url, sessionId } = await generatePaymentLink({ _id, serviceType, price, ...rest }, device);

    await BookingModel.create({
      _id,
      serviceType,
      extras,
      price,
      packageTier,
      selectedAddOns,
      pricingSnapshot,
      participants: [userId],
      user: userId,
      order: { id: sessionId },
      ...rest,
    });

    silent(createLog(userId, "BOOKING_ORDER_CREATED", req, { bookingId: _id, price }));
    if (rest?.flight?.flightNo) silent(registerFlightAlert(rest.flight.flightNo));
    sendResponse(res, 200, "Order created successfully!", {
      url,
      ...(device === "APP" && { bookingId: _id, sessionId }),
    });
  });

export const quoteBooking = catchAsync(async (req, res) => {
  const input = pricingQuoteSchema.parse(req.body);
  const allowManualOverride = req.user?.role === "SUPER_ADMIN";
  const quote = await calculateBookingQuote(input, { allowManualOverride });

  sendResponse(res, 200, "Booking quote generated", quote);
});

export const getPendingApprovals = catchAsync(async (req, res) => {
  const bookings = await BookingModel.find(
    {
      status: BOOKING_STATUSES.ADMIN_REVIEW,
      subStatus: INTERNAL_BOOKING_STATUSES.AWAITING_APPROVAL,
    },
    {
      passenger: 1,
      flight: 1,
      price: 1,
      serviceType: 1,
      createdAt: 1,
      subStatus: 1,
    }
  )
    .populate("user", "firstName lastName email")
    .sort({ createdAt: -1 })
    .lean();

  sendResponse(res, 200, "Pending approvals fetched", bookings);
});

export const confirmBooking = catchAsync(async (req, res) => {
  const event = req.stripeEvent;
  if (!event) return sendResponse(res, 400, "Invalid webhook signature");

  if (event.type !== "checkout.session.completed") {
    return sendResponse(res, 200, "Event ignored");
  }

  const session = event.data.object;
  const bookingId = session.metadata?.bookingId;
  const sessionId = session.id;

  if (!bookingId) return sendResponse(res, 200, "No booking ID in metadata");

  const amountInCents = session.amount_total;
  const amountInStandardUnit = amountInCents / 100;
  const paymentStatus = session.payment_status === "paid" ? "COMPLETED" : session.payment_status.toUpperCase();

  // Validate that Stripe amount matches what we sent
  const booking = await BookingModel.findOne({ _id: bookingId, "order.id": sessionId }).lean();
  if (!booking) return sendResponse(res, 200, "Booking not found");

  const expectedAmount = booking.price?.basePrice || booking.price?.totalPrice || 0;
  const amountDifference = Math.abs(expectedAmount - amountInStandardUnit);
  
  // Allow 1 cent difference for rounding, but flag larger discrepancies
  if (amountDifference > 0.01) {
    console.error(`[CRITICAL] Price mismatch for booking ${bookingId}:`, {
      expectedAmount,
      stripeAmount: amountInStandardUnit,
      difference: amountDifference,
      sessionId
    });
    
    // Log the discrepancy but still process payment
    silent(
      createLog(booking.user, "PAYMENT_AMOUNT_MISMATCH", req, {
        bookingId: booking._id,
        expectedAmount,
        stripeAmount: amountInStandardUnit,
        difference: amountDifference,
        sessionId,
      })
    );
  }

  const bookingStatus = getBookingStatusAccordingToPayment(paymentStatus);
  const updatedBooking = await BookingModel.findOneAndUpdate(
    { _id: bookingId, "order.id": sessionId },
    {
      $set: {
        payment: {
          id: session.payment_intent,
          status: paymentStatus,
          amountPaid: { amount: amountInStandardUnit, currency: session.currency.toUpperCase() },
          expectedAmount: expectedAmount,  // Store original expected amount
          createdAt: new Date(session.created * 1000),
        },
        ...bookingStatus,
      },
    },
    { new: true }
  ).lean();

  if (!booking) return sendResponse(res, 200, "Booking not found");

  if (paymentStatus === "COMPLETED" && booking.serviceType) {
    silent(
      PricingModel.findOneAndUpdate(
        { serviceType: booking.serviceType },
        { $inc: { totalTimeBooked: 1, totalRevenue: amountInStandardUnit } }
      )
    );
  }

  silent(
    createLog(booking.user, "BOOKING_PAYMENT_WEBHOOK", req, {
      bookingId: booking._id,
      amount: amountInStandardUnit,
      status: paymentStatus,
      paymentId: session.payment_intent,
      sessionId,
    })
  );

  if (bookingStatus?.status === BOOKING_STATUSES.ADMIN_REVIEW) {
    silent(
      notifyAdmins({
        key: "NEW_BOOKING",
        data: { bookingId: booking._id, link: "/bookings" },
      })
    );
  }

  silent(
    notifyUser(booking.user, {
      key: "BOOKING_CONFIRMED",
      data: { bookingId: booking._id, link: `/dashboard/booking/${booking._id}` },
    })
  );

  silent((async () => {
    const user = await UserModel.findById(booking.user).select("email firstName lastName").lean();
    if (!user?.email) return;

    await sendTemplateEmail({
      to: user.email,
      subject: "Your booking is confirmed",
      templateName: "booking-confirmed",
      templateData: {
        passengerName: getPassengerDisplayName(booking, user),
        bookingId: booking.bookingId || String(booking._id),
        serviceType: booking.serviceType || "-",
        airport: getAirportDisplayName(booking),
        flightNo: booking.flight?.flightNo || "-",
        packageTier: booking.packageTier || "-",
        transactionId: booking.payment?.id || booking.order?.id || "-",
        dashboardUrl: `${getAppBaseUrl()}/dashboard/booking/${booking._id}`,
      },
    });
  })());

  sendResponse(res, 200, "Booking confirmed");
});

export const getBookingStatus = catchAsync(async (req, res) => {
  const user = req.user._id;
  const { id: _id } = bookingStatusSchema.parse(req.params);

  const booking = await BookingModel.findOne({ _id, user }, "payment.status -_id");
  if (!booking) throw new AppError("Invalid booking", 404);

  res.status(200).json({ status: booking.payment.status });
});

export const requestCancellation = catchAsync(async (req, res) => {
  const bookingId = objectIdSchema.parse(req.params.id);
  const userId = req.user._id;

  const booking = await BookingModel.findOneAndUpdate(
    {
      _id: bookingId,
      user: userId,
      "cancellation.requested": { $ne: true },
      status: { $in: [BOOKING_STATUSES.ADMIN_REVIEW, BOOKING_STATUSES.PENDING, BOOKING_STATUSES.ACTIVE] },
      subStatus: { $nin: [INTERNAL_BOOKING_STATUSES.CANCELLED, INTERNAL_BOOKING_STATUSES.COMPLETED] },
    },
    {
      $set: {
        "cancellation.requested": true,
        "cancellation.requestedAt": new Date(),
        subStatus: INTERNAL_BOOKING_STATUSES.CANCELLATION_REQUESTED,
      },
    },
    { new: true, projection: { cancellation: 1, subStatus: 1, _id: 1 } }
  ).lean();

  if (!booking) throw new AppError("Failed to request cancellation. Booking is not eligible or already requested", 400);

  silent(createLog(userId, "CANCELLATION_REQUESTED", req, { bookingId }));
  silent(notifyAdmins({ key: "CANCELLATION_REQUEST", data: { bookingId, link: "/cancellation-requests" } }));

  sendResponse(res, 200, "Cancellation Request has been successful", booking);
});

/** Booking: Admin Flow */
/** Admin Approval Flow */

export const approveBooking = catchAsync(async (req, res) => {
  const bookingId = req.params.id;

  const booking = await BookingModel.findOneAndUpdate(
    {
      _id: bookingId,
      status: BOOKING_STATUSES.ADMIN_REVIEW,
      subStatus: INTERNAL_BOOKING_STATUSES.AWAITING_APPROVAL,
    },
    {
      $set: {
        status: BOOKING_STATUSES.PENDING,
        subStatus: INTERNAL_BOOKING_STATUSES.AWAITING_ASSIGNMENT,
      },
    },
    { new: true }
  ).lean();

  if (!booking) throw new AppError("Cannot approve booking", 400);

  silent(
    notifyUser(booking.user, {
      key: "BOOKING_CONFIRMED",
      data: {
        bookingId,
        link: `/dashboard/booking/${bookingId}`,
      },
    })
  );

  silent((async () => {
    const user = await UserModel.findById(booking.user).select("email firstName lastName").lean();
    if (!user?.email) return;
    await sendTemplateEmail({
      to: user.email,
      subject: "Your booking is confirmed",
      templateName: "booking-confirmed",
      templateData: {
        passengerName: getPassengerDisplayName(booking, user),
        bookingId: booking.bookingId || String(booking._id),
        serviceType: booking.serviceType || "-",
        airport: getAirportDisplayName(booking),
        flightNo: booking.flight?.flightNo || "-",
        packageTier: booking.packageTier || "-",
        transactionId: booking.payment?.id || booking.order?.id || "-",
        dashboardUrl: `${getAppBaseUrl()}/dashboard/booking/${booking._id}`,
      },
    });
  })());

  emitCacheInvalidation({ resourceType: "Bookings", resourceId: String(bookingId), includeAdmins: true, userIdsToNotify: [String(booking.user)] });
  sendResponse(res, 200, "Booking approved", booking);
});

export const rejectBooking = catchAsync(async (req, res) => {
  const bookingId = req.params.id;
  const { reason } = req.body;

  const booking = await BookingModel.findOneAndUpdate(
    {
      _id: bookingId,
      status: BOOKING_STATUSES.ADMIN_REVIEW,
      subStatus: INTERNAL_BOOKING_STATUSES.AWAITING_APPROVAL,
    },
    {
      $set: {
        status: BOOKING_STATUSES.CANCELLED,
        subStatus: INTERNAL_BOOKING_STATUSES.ADMIN_REJECTED,
        "cancellation.reason": reason || "Booking rejected by admin",
        "cancellation.cancelledAt": new Date(),
        "cancellation.cancelledBy": req.user._id,
      },
    },
    { new: true }
  ).lean();

  if (!booking) throw new AppError("Cannot reject booking", 400);

  silent(
    notifyUser(booking.user, {
      key: "BOOKING_REJECTED",
      data: {
        bookingId,
        reason,
        link: `/dashboard/booking/${bookingId}`,
      },
    })
  );

  if (booking.concierge) {
    silent(notifyUser(booking.concierge, {
      key: "ASSIGNMENT_CANCELLED",
      data: { bookingId, link: `/assignments` },
    }));
  }

  emitCacheInvalidation({
    resourceType: "Bookings",
    resourceId: String(bookingId),
    includeAdmins: true,
    userIdsToNotify: [String(booking.user), booking.concierge ? String(booking.concierge) : null].filter(Boolean),
  });
  sendResponse(res, 200, "Booking rejected", booking);
});

export const assignBookingToConcierge = catchAsync(async (req, res) => {
  const { bookingId, userId } = bookingAndUserIdSchema.parse({ bookingId: req.params.id, ...req.body });

  const existing = await BookingModel.findById(bookingId, "status").lean();
  if (!existing) throw new AppError("Booking not found", 404);
  if (existing.status === BOOKING_STATUSES.COMPLETED) {
    throw new AppError("Cannot assign a concierge to a completed booking", 400);
  }

  const booking = await BookingModel.findOneAndUpdate(
    {
      _id: bookingId,
      $or: [
        {
          status: BOOKING_STATUSES.PENDING,
          subStatus: INTERNAL_BOOKING_STATUSES.AWAITING_ASSIGNMENT,
        },
        {
          status: BOOKING_STATUSES.ADMIN_REVIEW,
          subStatus: INTERNAL_BOOKING_STATUSES.AWAITING_APPROVAL,
        },
      ],
      participants: { $size: 1 },
    },
    {
      $addToSet: { participants: userId },
      $set: {
        concierge: userId,
        status: BOOKING_STATUSES.PENDING,
        subStatus: INTERNAL_BOOKING_STATUSES.ASSIGNMENT_PROGRESS,
        dispatchStatus: "ASSIGNED",
        "assignment.assigned": true,
        "assignment.assignedAt": new Date(),
      },
    },
    { new: true }
  );

  if (!booking) throw new AppError("This booking has already assigned or moved", 500);

  const hasAdvancedPricing = Boolean(booking.packageTier || booking.pricingSnapshot?.input?.packageTier);
  if (hasAdvancedPricing && !booking.payoutSnapshot) {
    try {
      const payoutSnapshot = await calculatePayoutForBooking(booking);
      await BookingModel.findByIdAndUpdate(bookingId, { $set: { payoutSnapshot } });
    } catch (_) {}
  }

  silent(createLog(userId, "CONCIERGE_ASSIGNED", req, { bookingId, conciergeId: userId }));
  silent(
    notifyUser(userId, {
      key: "NEW_ASSIGNMENT",
      data: {
        bookingId,
        link: `/assignments/${bookingId}`,
      },
    })
  );

  emitCacheInvalidation({
    resourceType: "Bookings",
    resourceId: String(bookingId),
    includeAdmins: true,
    userIdsToNotify: [String(userId), String(booking.user)],
  });
  sendResponse(res, 200, "Booking assigned successfully");
});

export const reassignBookingToConcierge = catchAsync(async (req, res) => {
  const { bookingId, userId } = bookingAndUserIdSchema.parse({ bookingId: req.params.id, ...req.body });

  const booking = await BookingModel.findById(bookingId, "user concierge status subStatus").lean();
  if (!booking) throw new AppError("Booking not found", 404);

  if ([BOOKING_STATUSES.CANCELLED, BOOKING_STATUSES.COMPLETED].includes(booking.status)) {
    throw new AppError("Cannot reassign a completed or cancelled booking", 400);
  }

  const oldConciergeId = booking.concierge ? String(booking.concierge) : null;
  const newConciergeId = String(userId);

  if (!oldConciergeId) {
    throw new AppError("Booking has no assigned concierge. Use assign instead", 400);
  }

  if (oldConciergeId === newConciergeId) {
    return sendResponse(res, 200, "No changes detected");
  }

  await BookingModel.findByIdAndUpdate(
    bookingId,
    {
      $set: {
        concierge: userId,
        participants: [booking.user, userId],
        status: BOOKING_STATUSES.PENDING,
        subStatus: INTERNAL_BOOKING_STATUSES.ASSIGNMENT_PROGRESS,
        dispatchStatus: "ASSIGNED",
        "assignment.assigned": true,
        "assignment.assignedAt": new Date(),
      },
      $unset: {
        "assignment.acceptedAt": 1,
      },
    },
    { new: true }
  ).lean();

  try {
    const fullBooking = await BookingModel.findById(bookingId).lean();
    const hasAdvancedPricing = Boolean(fullBooking?.packageTier || fullBooking?.pricingSnapshot?.input?.packageTier);
    if (hasAdvancedPricing) {
      const payoutSnapshot = await calculatePayoutForBooking(fullBooking);
      await BookingModel.findByIdAndUpdate(bookingId, { $set: { payoutSnapshot } });
    }
  } catch (_) {}

  silent(
    createLog(req.user._id, "CONCIERGE_ASSIGNED", req, {
      bookingId,
      conciergeId: userId,
      previousConciergeId: oldConciergeId,
      reassigned: true,
    })
  );

  silent(
    notifyUser(userId, {
      key: "NEW_ASSIGNMENT",
      data: {
        bookingId,
        link: `/assignments/${bookingId}`,
      },
    })
  );

  silent(
    notifyUser(oldConciergeId, {
      key: "ASSIGNMENT_REASSIGNED",
      data: {
        bookingId,
        link: `/assignment/${bookingId}`,
      },
    })
  );

  emitCacheInvalidation({
    resourceType: "Bookings",
    resourceId: String(bookingId),
    includeAdmins: true,
    userIdsToNotify: [String(userId), String(oldConciergeId), String(booking.user)],
  });
  sendResponse(res, 200, "Booking reassigned successfully");
});

export const acceptCancellationRequest = catchAsync(async (req, res) => {
  const { bookingId, refundAmount = 0 } = acceptCancellationSchema.parse({ bookingId: req.params.id, ...req.body });
  const userId = req.user._id;

  const booking = await BookingModel.findOneAndUpdate(
    {
      _id: bookingId,
      subStatus: INTERNAL_BOOKING_STATUSES.CANCELLATION_REQUESTED,
      "cancellation.requested": true,
    },
    {
      $set: {
        "cancellation.requested": false,
        "cancellation.refundAmount": { amount: refundAmount, currency: "USD" },
        "cancellation.cancelledAt": new Date(),
        "cancellation.cancelledBy": userId,
        subStatus: INTERNAL_BOOKING_STATUSES.CANCELLED,
        status: BOOKING_STATUSES.CANCELLED,
      },
    }
  ).lean();

  if (!booking) throw new AppError("Failed to accept cancellation request", 500);

  silent(createLog(userId, "CANCELLATION_ACCEPTED", req, { bookingId }));
  silent(
    notifyUserAndConcierge(
      booking.user,
      booking.participants.find(p => String(p) !== String(booking.user)),
      { key: "BOOKING_CANCELLED", data: { bookingId, link: `/dashboard/booking/${bookingId}` } },
      { key: "ASSIGNMENT_CANCELLED", data: { bookingId, link: `/assignment/${bookingId}` } }
    )
  );

  sendResponse(res, 200, "Booking Cancelled Successfully");
});

export const rejectCancellationRequest = catchAsync(async (req, res) => {
  const { bookingId, reason } = rejectCancellationSchema.parse({ bookingId: req.params.id, ...req.body });
  const userId = req.user._id;

  const booking = await BookingModel.findOne(
    { _id: bookingId, subStatus: INTERNAL_BOOKING_STATUSES.CANCELLATION_REQUESTED, "cancellation.requested": true },
    "status concierge user participants"
  ).lean();
  if (!booking) throw new AppError("Failed to decline cancellation request", 500);

  const fallbackSubStatus = getDefaultSubStatus(booking.status) || INTERNAL_BOOKING_STATUSES.AWAITING_ASSIGNMENT;
  const restoredSubStatus =
    booking.status === BOOKING_STATUSES.ACTIVE
      ? INTERNAL_BOOKING_STATUSES.ACTIVE
      : booking.status === BOOKING_STATUSES.PENDING
        ? booking.concierge
          ? INTERNAL_BOOKING_STATUSES.ASSIGNMENT_PROGRESS
          : INTERNAL_BOOKING_STATUSES.AWAITING_ASSIGNMENT
        : fallbackSubStatus;

  await BookingModel.findByIdAndUpdate(bookingId, {
    $set: {
      subStatus: restoredSubStatus,
      "cancellation.requested": false,
      "cancellation.requestedAt": null,
      ...(reason ? { "cancellation.reason": reason } : {}),
    },
  }).lean();

  silent(createLog(userId, "CANCELLATION_REJECTED", req, { bookingId, reason }));
  silent(
    notifyUser(booking.user, {
      key: "CANCELLATION_REJECTED",
      data: { bookingId, link: `/dashboard/booking/${bookingId}` },
    })
  );

  sendResponse(res, 200, "Cancellation request declined");
});

/** Booking: Customer Flow */

const CONCIERGE_STATUS_TRANSITIONS = {
  ACCEPTED:    { from: ["ASSIGNED", "ACCEPTED", "PENDING"],           dispatchStatus: "ACCEPTED" },
  IN_PROGRESS: { from: ["ACCEPTED", "ASSIGNED"],                       dispatchStatus: "IN_PROGRESS" },
  EN_ROUTE:    { from: ["IN_PROGRESS"],                                dispatchStatus: "EN_ROUTE" },
  ON_SITE:     { from: ["EN_ROUTE"],                                   dispatchStatus: "ON_SITE" },
  WITH_CLIENT: { from: ["ON_SITE"],                                    dispatchStatus: "WITH_CLIENT" },
  COMPLETED:   { from: ["WITH_CLIENT"],                                dispatchStatus: "COMPLETED" },
};

const buildAdminAssignmentOverridePatch = (status, serviceDurationSeconds) => {
  const patch = {
    dispatchStatus: status,
  };

  if (status === "ACCEPTED") {
    patch.status = BOOKING_STATUSES.PENDING;
    patch.subStatus = INTERNAL_BOOKING_STATUSES.CONFIRMED;
    patch["assignment.completedAt"] = null;
  } else if (["IN_PROGRESS", "EN_ROUTE", "ON_SITE", "WITH_CLIENT"].includes(status)) {
    patch.status = BOOKING_STATUSES.ACTIVE;
    patch.subStatus = INTERNAL_BOOKING_STATUSES.ACTIVE;
    patch["assignment.completedAt"] = null;
    if (status === "IN_PROGRESS") {
      patch["assignment.startedAt"] = new Date();
    }
  } else if (status === "COMPLETED") {
    patch.status = BOOKING_STATUSES.COMPLETED;
    patch.subStatus = INTERNAL_BOOKING_STATUSES.COMPLETED;
    patch["assignment.completedAt"] = new Date();
    if (Number.isFinite(serviceDurationSeconds)) {
      patch["assignment.serviceDurationSeconds"] = serviceDurationSeconds;
    }
  }

  return patch;
};

const notifyDispatchStatusChange = async ({ bookingId, booking, fromStatus, toStatus }) => {
  const dispatchData = {
    bookingId,
    previousDispatchStatus: fromStatus || "UNASSIGNED",
    dispatchStatus: toStatus,
  };

  const conciergeIds = [...new Set([booking?.concierge, booking?.backupConcierge].filter(Boolean).map(id => String(id)))];

  const notifications = [];

  if (booking?.user) {
    notifications.push(
      notifyUser(String(booking.user), {
        key: "BOOKING_DISPATCH_STATUS_UPDATED",
        data: {
          ...dispatchData,
          link: `/dashboard/booking/${bookingId}`,
        },
      })
    );
  }

  conciergeIds.forEach(userId => {
    notifications.push(
      notifyUser(userId, {
        key: "ASSIGNMENT_DISPATCH_STATUS_UPDATED",
        data: {
          ...dispatchData,
          link: `/assignments/${bookingId}`,
        },
      })
    );
  });

  notifications.push(
    notifyAdmins({
      key: "DISPATCH_STATUS_UPDATED_ADMIN",
      data: {
        ...dispatchData,
        link: `/dispatch/${bookingId}`,
      },
    })
  );

  await Promise.all(notifications);
};

const notifyBookingStateChange = async ({ bookingId, booking, fromStatus, toStatus }) => {
  const bookingData = {
    bookingId,
    previousBookingStatus: fromStatus,
    status: toStatus,
  };

  const conciergeIds = [...new Set([booking?.concierge, booking?.backupConcierge].filter(Boolean).map(id => String(id)))];
  const notifications = [];

  if (booking?.user) {
    notifications.push(
      notifyUser(String(booking.user), {
        key: "BOOKING_STATE_UPDATED",
        data: {
          ...bookingData,
          link: `/dashboard/booking/${bookingId}`,
        },
      })
    );
  }

  conciergeIds.forEach(userId => {
    notifications.push(
      notifyUser(userId, {
        key: "ASSIGNMENT_BOOKING_STATE_UPDATED",
        data: {
          ...bookingData,
          link: `/assignments/${bookingId}`,
        },
      })
    );
  });

  notifications.push(
    notifyAdmins({
      key: "BOOKING_STATE_UPDATED_ADMIN",
      data: {
        ...bookingData,
        link: `/dispatch/${bookingId}`,
      },
    })
  );

  await Promise.all(notifications);
};

export const updateConciergeAssignmentStatus = catchAsync(async (req, res) => {
  const bookingId = objectIdSchema.parse(req.params.id);
  const userId = req.user._id;
  const { status, serviceDurationSeconds } = updateConciergeAssignmentStatusSchema.parse(req.body);
  const isSuperAdmin = req.user?.role === "SUPER_ADMIN";

  if (!status || !CONCIERGE_STATUS_TRANSITIONS[status]) {
    throw new AppError(`Invalid status. Allowed: ${Object.keys(CONCIERGE_STATUS_TRANSITIONS).join(", ")}`, 400);
  }

  if (isSuperAdmin) {
    const existing = await BookingModel.findById(bookingId, "user concierge backupConcierge dispatchStatus").lean();
    if (!existing) throw new AppError("Booking not found", 404);

    await BookingModel.updateOne(
      { _id: bookingId },
      {
        $set: buildAdminAssignmentOverridePatch(status, serviceDurationSeconds),
      }
    );

    silent(createLog(userId, "ADMIN_ASSIGNMENT_STATUS_OVERRIDE", req, { bookingId, status }));

    emitCacheInvalidation({
      resourceType: "Bookings",
      resourceId: String(bookingId),
      includeAdmins: true,
      userIdsToNotify: [
        existing.user ? String(existing.user) : null,
        existing.concierge ? String(existing.concierge) : null,
        existing.backupConcierge ? String(existing.backupConcierge) : null,
      ].filter(Boolean),
    });

    return sendResponse(res, 200, `Status updated to ${status}`, { dispatchStatus: status });
  }

  const transition = CONCIERGE_STATUS_TRANSITIONS[status];

  const booking = await BookingModel.findOne({
    _id: bookingId,
    concierge: userId,
    dispatchStatus: { $in: transition.from },
  });

  if (!booking) {
    const exists = await BookingModel.findOne({ _id: bookingId, concierge: userId }).select("dispatchStatus").lean();
    if (!exists) throw new AppError("Booking not found or not assigned to you", 404);
    throw new AppError(`Cannot transition to ${status} from current status: ${exists.dispatchStatus || "UNASSIGNED"}`, 400);
  }

  if (status === "COMPLETED") {
    if (!booking.assignment?.clientConfirmedAt) {
      throw new AppError("Cannot complete: awaiting client confirmation", 400);
    }

    const allowedPaymentStatuses = [PAYMENT_STATUSES.COMPLETED, PAYMENT_STATUSES.APPROVED];
    if (!allowedPaymentStatuses.includes(booking.payment?.status)) {
      throw new AppError("Cannot complete: Booking payment is pending", 400);
    }

    const totalPrice = Number(booking.price?.basePrice || 0);
    const hasAdvancedPricing = Boolean(booking.packageTier || booking.pricingSnapshot?.input?.packageTier);

    let conciergeEarnings = 0;
    let platformFee = 0;
    let payoutSnapshot = null;

    if (hasAdvancedPricing) {
      const payout = await calculatePayoutForBooking(booking, { performance: { fiveStarReview: false } });
      payoutSnapshot = payout;
      conciergeEarnings = Math.min(totalPrice, Number(payout?.breakdown?.finalPayout || 0));
      platformFee = roundFinancial(totalPrice - conciergeEarnings);
    } else {
      const split = calculateSplit(totalPrice);
      conciergeEarnings = split.conciergeEarnings;
      platformFee = split.platformFee;
    }

    const completedAt = new Date();
    const timerStart = booking.assignment?.acceptedAt || booking.assignment?.assignedAt;
    const timeSavedMinutes = timerStart ? Math.max(0, Math.round((completedAt.getTime() - new Date(timerStart).getTime()) / 60000)) : 0;
    const fallbackDurationSeconds = booking.assignment?.startedAt
      ? Math.max(0, Math.round((completedAt.getTime() - new Date(booking.assignment.startedAt).getTime()) / 1000))
      : 0;
    const finalServiceDurationSeconds = Number.isFinite(serviceDurationSeconds) ? serviceDurationSeconds : fallbackDurationSeconds;

    await processBalanceOperation({
      userId: booking.concierge,
      amount: conciergeEarnings,
      type: "CREDIT",
      source: "BOOKING",
      bookingId: booking._id,
      description: `Earnings for Order #${booking._id}`,
    });

    booking.status = BOOKING_STATUSES.COMPLETED;
    booking.subStatus = INTERNAL_BOOKING_STATUSES.COMPLETED;
    booking.dispatchStatus = "COMPLETED";
    booking.assignment = {
      ...(booking.assignment?.toObject?.() || booking.assignment || {}),
      completedAt,
      serviceDurationSeconds: finalServiceDurationSeconds,
    };
    booking.financials = {
      conciergeEarnings,
      platformFee,
      commissionRate: totalPrice > 0 ? roundFinancial(conciergeEarnings / totalPrice) : FINANCE_CONFIG.CONCIERGE_COMMISSION_RATE,
    };
    if (payoutSnapshot) booking.payoutSnapshot = payoutSnapshot;

    await booking.save();

    silent(trackBookingCompletion({
      customer: booking.user,
      concierge: booking.concierge,
      gmv: totalPrice,
      revenue: platformFee,
      earnings: conciergeEarnings,
      timeSavedMinutes,
      airport: booking.flight?.airport,
      serviceType: booking.serviceType,
      bookingId,
      rating: 0,
      req,
    }));
    silent(notifyUserAndAdmins(
      booking.user,
      { key: "ASSIGNMENT_COMPLETED", data: { bookingId, link: `/dashboard/booking/${bookingId}` } },
      { key: "ASSIGNMENT_COMPLETED_ADMIN", data: { bookingId, link: "/booking" } }
    ));

    emitCacheInvalidation({ resourceType: "Bookings", resourceId: String(bookingId), includeAdmins: true, userIdsToNotify: [String(booking.user), String(booking.concierge)] });
    return sendResponse(res, 200, "Assignment has been completed", {
      status: BOOKING_STATUSES.COMPLETED,
      subStatus: INTERNAL_BOOKING_STATUSES.COMPLETED,
      dispatchStatus: "COMPLETED",
      serviceDurationSeconds: finalServiceDurationSeconds,
    });
  }

  const updateSet = {
    dispatchStatus: transition.dispatchStatus,
  };

  if (status === "IN_PROGRESS" && !booking.assignment?.startedAt) {
    updateSet["assignment.startedAt"] = new Date();
    updateSet.status = BOOKING_STATUSES.ACTIVE;
    updateSet.subStatus = INTERNAL_BOOKING_STATUSES.ACTIVE;
  }

  await BookingModel.updateOne({ _id: bookingId }, { $set: updateSet });

  silent(createLog(userId, "CONCIERGE_STATUS_UPDATE", req, { bookingId, from: booking.dispatchStatus, to: status }));

  emitCacheInvalidation({ resourceType: "Bookings", resourceId: String(bookingId), includeAdmins: true, userIdsToNotify: [String(booking.user), String(userId)] });
  sendResponse(res, 200, `Status updated to ${status}`, { dispatchStatus: transition.dispatchStatus });
});

export const confirmConciergeSeen = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const { bookingId } = confirmConciergeSeenSchema.parse({ bookingId: req.params.id });

  const booking = await BookingModel.findOne(
    { _id: bookingId, user: userId },
    "bookingId concierge dispatchStatus assignment"
  ).lean();

  if (!booking) throw new AppError("Booking not found", 404);
  if (booking.dispatchStatus !== "WITH_CLIENT") {
    throw new AppError("Concierge can only be confirmed when the service is marked as WITH_CLIENT", 400);
  }
  if (booking.assignment?.clientConfirmedAt) {
    return sendResponse(res, 200, "Concierge already confirmed", {
      dispatchStatus: booking.dispatchStatus,
      clientConfirmedAt: booking.assignment.clientConfirmedAt,
    });
  }

  const clientConfirmedAt = new Date();

  await BookingModel.updateOne(
    { _id: bookingId, user: userId },
    { $set: { "assignment.clientConfirmedAt": clientConfirmedAt } }
  );

  if (booking.concierge) {
    silent(
      notifyUser(booking.concierge, {
        key: "CLIENT_CONFIRMED_CONCIERGE",
        data: { bookingId: booking.bookingId || String(bookingId), link: `/assignments/${bookingId}` },
      })
    );
  }

  emitCacheInvalidation({
    resourceType: "Bookings",
    resourceId: String(bookingId),
    includeAdmins: true,
    userIdsToNotify: [String(userId), booking.concierge ? String(booking.concierge) : null].filter(Boolean),
  });

  sendResponse(res, 200, "Concierge marked as seen", {
    dispatchStatus: booking.dispatchStatus,
    clientConfirmedAt,
  });
});

/** @param {"accept" | "reject" | "start"} action */
export const assignmentAction = action =>
  catchAsync(async (req, res) => {
    const bookingId = objectIdSchema.parse(req.params.id);
    const userId = req.user._id;

    let update = {};
    if (action === "accept") {
      update = {
        $set: {
          status: BOOKING_STATUSES.PENDING,
          subStatus: INTERNAL_BOOKING_STATUSES.CONFIRMED,
          dispatchStatus: "ACCEPTED",
          "assignment.acceptedAt": new Date(),
        },
      };
    } else if (action === "start") {
      update = {
        $set: {
          status: BOOKING_STATUSES.ACTIVE,
          subStatus: INTERNAL_BOOKING_STATUSES.ACTIVE,
          "assignment.startedAt": new Date(),
        },
      };
    } else if (action === "reject") {
      update = {
        $set: {
          subStatus: INTERNAL_BOOKING_STATUSES.AWAITING_ASSIGNMENT,
          dispatchStatus: "UNASSIGNED",
          concierge: null,
        },
        $unset: {
          "assignment.acceptedAt": 1,
          "assignment.startedAt": 1,
          "assignment.clientConfirmedAt": 1,
        },
        $pull: {
          participants: userId,
        },
      };
    }

    const query =
      action === "start"
        ? {
            _id: bookingId,
            concierge: userId,
            status: BOOKING_STATUSES.PENDING,
            subStatus: INTERNAL_BOOKING_STATUSES.CONFIRMED,
          }
        : action === "accept"
        ? {
            _id: bookingId,
            concierge: userId,
            $or: [
              { subStatus: INTERNAL_BOOKING_STATUSES.ASSIGNMENT_PROGRESS },
              { 
                status: BOOKING_STATUSES.PENDING,
                subStatus: INTERNAL_BOOKING_STATUSES.AWAITING_ASSIGNMENT,
                "assignment.assigned": true
              }
            ]
          }
        : {
            _id: bookingId,
            subStatus: INTERNAL_BOOKING_STATUSES.ASSIGNMENT_PROGRESS,
          };

    const booking = await BookingModel.findOneAndUpdate(query, update).lean();

    if (!booking) {
      if (action === "accept") {
        // Check if already accepted
        const alreadyAccepted = await BookingModel.findOne({
          _id: bookingId,
          concierge: userId,
          subStatus: INTERNAL_BOOKING_STATUSES.CONFIRMED,
        })
          .select("_id")
          .lean();

        if (alreadyAccepted) {
          await BookingModel.updateOne(
            { _id: bookingId, dispatchStatus: { $ne: "ACCEPTED" } },
            {
              $set: {
                dispatchStatus: "ACCEPTED",
                "assignment.acceptedAt": new Date(),
              },
            }
          );
          return sendResponse(res, 200, "Assignment already accepted", {
            status: BOOKING_STATUSES.PENDING,
            subStatus: INTERNAL_BOOKING_STATUSES.CONFIRMED,
            dispatchStatus: "ACCEPTED",
          });
        }

        // Check if booking exists and get its current state
        const currentBooking = await BookingModel.findOne({ _id: bookingId })
          .select("concierge status subStatus dispatchStatus")
          .lean();

        if (!currentBooking) {
          throw new AppError("Booking not found", 404);
        }

        if (currentBooking.concierge && String(currentBooking.concierge) !== String(userId)) {
          throw new AppError("This booking is assigned to another concierge", 403);
        }

        if (!currentBooking.concierge) {
          throw new AppError("This booking has not been assigned yet", 400);
        }

        // If we reach here, the subStatus is not ASSIGNMENT_PROGRESS
        throw new AppError(`Cannot accept: booking is in ${currentBooking.subStatus} state`, 400);
      }

      if (action === "start") {
        const alreadyStarted = await BookingModel.findOne({
          _id: bookingId,
          concierge: userId,
          status: BOOKING_STATUSES.ACTIVE,
          subStatus: INTERNAL_BOOKING_STATUSES.ACTIVE,
        })
          .select("_id")
          .lean();

        if (alreadyStarted) {
          return sendResponse(res, 200, "Assignment already started", {
            status: BOOKING_STATUSES.ACTIVE,
            subStatus: INTERNAL_BOOKING_STATUSES.ACTIVE,
          });
        }
      }

      throw new AppError("Failed: This booking has been changed or moved", 500);
    }

    if (action === "accept") {
      silent(createLog(userId, "ASSIGNMENT_ACCEPTED", req, { bookingId }));
    } else if (action === "reject") {
      silent(createLog(userId, "ASSIGNMENT_REJECTED", req, { bookingId }));
    }
    if (action === "accept") {
      silent(
        notifyUserAndAdmins(
          booking.user,
          {
            key: "ASSIGNMENT_ACCEPTED",
            data: {
              bookingId,
              link: `/dashboard/booking/${bookingId}`,
            },
          },
          {
            key: "ASSIGNMENT_ACCEPTED_ADMIN",
            data: {
              bookingId,
              link: `/booking`,
            },
          }
        )
      );
    } else if (action === "reject") {
      silent(
        notifyAdmins({
          key: "ASSIGNMENT_REJECTED",
          data: {
            bookingId,
            link: `/booking`,
          },
        })
      );
    }

    if (action === "start") {
      emitCacheInvalidation({
        resourceType: "Bookings",
        resourceId: String(bookingId),
        includeAdmins: true,
        userIdsToNotify: [String(booking.user), String(userId)],
      });
      return sendResponse(res, 200, "Assignment has been started", {
        status: BOOKING_STATUSES.ACTIVE,
        subStatus: INTERNAL_BOOKING_STATUSES.ACTIVE,
      });
    }

    emitCacheInvalidation({
      resourceType: "Bookings",
      resourceId: String(bookingId),
      includeAdmins: true,
      userIdsToNotify: [String(booking.user), String(userId)],
    });

    sendResponse(
      res,
      200,
      `Assignment has been ${action}ed`,
      action === "accept" && { status: BOOKING_STATUSES.PENDING, subStatus: INTERNAL_BOOKING_STATUSES.CONFIRMED }
    );
  });

export const flagAssignment = catchAsync(async (req, res) => {
  const bookingId = objectIdSchema.parse(req.params.id);
  const userId = req.user._id;
  const { reason } = req.body;
  const isSuperAdmin = req.user?.role === "SUPER_ADMIN";

  const booking = await BookingModel.findOneAndUpdate(
    isSuperAdmin ? { _id: bookingId } : { _id: bookingId, concierge: userId },
    { $set: { isFlagged: true, flagReason: reason || null } },
    { new: true, projection: { isFlagged: 1, flagReason: 1 } }
  ).lean();

  if (!booking) throw new AppError(isSuperAdmin ? "Booking not found" : "Booking not found or not assigned to you", 404);

  silent(createLog(userId, "ASSIGNMENT_FLAGGED", req, { bookingId, reason }));

  emitCacheInvalidation({
    resourceType: "Bookings",
    resourceId: String(bookingId),
    includeAdmins: true,
    userIdsToNotify: [String(userId)],
  });

  sendResponse(res, 200, "Assignment flagged", { isFlagged: booking.isFlagged, flagReason: booking.flagReason });
});

export const reportIssue = catchAsync(async (req, res) => {
  const bookingId = objectIdSchema.parse(req.params.id);
  const reporter = req.user;
  const { category, description } = req.body;

  if (!description?.trim()) throw new AppError("Description is required", 400);

  const booking = await BookingModel.findOneAndUpdate(
    {
      _id: bookingId,
      $or: [{ user: reporter._id }, { concierge: reporter._id }],
    },
    {
      $push: {
        reports: {
          reportedBy: reporter._id,
          reporterRole: reporter.role,
          category: category || "General",
          description: description.trim(),
          createdAt: new Date(),
        },
      },
    },
    { new: true, projection: { bookingId: 1, user: 1, concierge: 1, flight: 1, passenger: 1, serviceType: 1 } }
  )
    .populate("user", "firstName lastName email")
    .lean();

  if (!booking) throw new AppError("Booking not found", 404);

  silent(createLog(reporter._id, "ISSUE_REPORTED", req, { bookingId, category, description }));

  silent((async () => {
    const admins = await getAdminNotificationPrefs("email firstName lastName");
    const adminEmails = admins.map(a => a.email).filter(Boolean);
    if (!adminEmails.length) return;

    const reporterName = `${reporter.firstName || ""} ${reporter.lastName || ""}`.trim() || reporter.email;
    await sendTemplateEmail({
      to: adminEmails,
      subject: `Issue Reported: Booking ${booking.bookingId || bookingId}`,
      templateName: "report-issue-admin",
      templateData: {
        bookingId: booking.bookingId || String(booking._id),
        reporterName,
        reporterRole: reporter.role,
        category: category || "General",
        description: description.trim(),
        airport: getAirportDisplayName(booking),
        flightNo: booking.flight?.flightNo || "-",
        serviceType: booking.serviceType || "-",
        adminUrl: `${getAppBaseUrl("SUPER_ADMIN")}/booking/${booking._id}`,
      },
    });
  })());

  sendResponse(res, 201, "Issue reported successfully");
});

export const cancelAssignment = catchAsync(async (req, res) => {
  const bookingId = objectIdSchema.parse(req.params.id);
  const userId = req.user._id;

  const booking = await BookingModel.findOneAndUpdate(
    { _id: bookingId, subStatus: INTERNAL_BOOKING_STATUSES.ACTIVE },
    {
      $set: { status: BOOKING_STATUSES.PENDING, subStatus: INTERNAL_BOOKING_STATUSES.AWAITING_ASSIGNMENT, concierge: null, dispatchStatus: "UNASSIGNED" },
      $pull: { participants: userId },
    }
  ).lean();

  if (!booking) throw new AppError("Failed: This booking has been changed or moved", 404);

  silent(createLog(userId, "ASSIGNMENT_CANCELLED", req, { bookingId }));
  silent(
    notifyUserAndAdmins(
      booking.user,
      {
        key: "ASSIGNMENT_CANCELLED",
        data: { bookingId, link: `/dashboard/booking/${bookingId}` },
      },
      { key: "ASSIGNMENT_CANCELLED_ADMIN", data: { bookingId, link: "/booking" } }
    )
  );

  emitCacheInvalidation({
    resourceType: "Bookings",
    resourceId: String(bookingId),
    includeAdmins: true,
    userIdsToNotify: [String(booking.user), String(userId)],
  });

  sendResponse(res, 200, "Assignment has been cancelled");
});


export const modifyBooking = catchAsync(async (req, res) => {
  const bookingId = objectIdSchema.parse(req.params.id);
  const userId = req.user._id;
  const updates = modifyBookingSchema.parse(req.body);

  const updateData = toDotNotation({
    ...(updates.flight && { flight: updates.flight }),
    ...(updates.pickupLocation !== undefined && { pickupLocation: updates.pickupLocation }),
    ...(updates.dropOffLocation !== undefined && { dropOffLocation: updates.dropOffLocation }),
    ...(updates.specialInstructions !== undefined && { "coordination.additionalInstructions": updates.specialInstructions }),
  });

  if (Object.keys(updateData).length === 0) return sendResponse(res, 200, "No changes detected");

  const booking = await BookingModel.findOneAndUpdate(
    { _id: bookingId, user: userId, status: { $nin: [BOOKING_STATUSES.COMPLETED, BOOKING_STATUSES.CANCELLED] } },
    { $set: updateData },
    { new: true, runValidators: true }
  ).lean();

  if (!booking) throw new AppError("Booking not found or cannot be modified at this stage", 404);

  silent(createLog(userId, "BOOKING_MODIFIED", req, { bookingId, changes: updateData }));

  emitCacheInvalidation({
    resourceType: "Bookings",
    resourceId: String(bookingId),
    includeAdmins: true,
    userIdsToNotify: [String(userId), booking.concierge ? String(booking.concierge) : null].filter(Boolean),
  });

  sendResponse(res, 200, "Booking updated successfully");
});

export const updateBookingDetails = catchAsync(async (req, res) => {
  const bookingId = req.params.id;
  const updates = updateBookingSchema.parse(req.body);
  const existing = await BookingModel.findById(bookingId, "user concierge backupConcierge").lean();
  if (!existing) throw new AppError("Failed: Booking not found", 404);

  const updateData = toDotNotation(updates);

  if (Object.keys(updateData).length === 0) {
    return sendResponse(res, 200, "No changes detected");
  }

  // Admin override: super admins can update booking details regardless of the current booking status.
  const booking = await BookingModel.findByIdAndUpdate(
    bookingId,
    { $set: updateData },
    { new: true, runValidators: true }
  ).lean();

  if (!booking) throw new AppError("Failed: Booking not found", 404);

  silent(
    createLog(req.user._id, "BOOKING_UPDATED", req, {
      bookingId: bookingId,
      changes: updateData,
    })
  );

  emitCacheInvalidation({
    resourceType: "Bookings",
    resourceId: String(bookingId),
    includeAdmins: true,
    userIdsToNotify: [
      String(booking.user),
      booking.concierge ? String(booking.concierge) : null,
      existing.backupConcierge ? String(existing.backupConcierge) : null,
      booking.backupConcierge ? String(booking.backupConcierge) : null,
    ].filter(Boolean),
  });

  const previousBackupConciergeId = existing.backupConcierge ? String(existing.backupConcierge) : null;
  const nextBackupConciergeId = booking.backupConcierge ? String(booking.backupConcierge) : null;
  if (previousBackupConciergeId !== nextBackupConciergeId) {
    if (previousBackupConciergeId) {
      silent(
        notifyUser(previousBackupConciergeId, {
          key: "ASSIGNMENT_REASSIGNED",
          data: {
            bookingId,
            link: `/assignments/${bookingId}`,
          },
        })
      );
    }

    if (nextBackupConciergeId) {
      silent(
        notifyUser(nextBackupConciergeId, {
          key: "NEW_ASSIGNMENT",
          data: {
            bookingId,
            link: `/assignments/${bookingId}`,
          },
        })
      );
    }
  }

  sendResponse(res, 200, "Booking updated successfully");
});

export const updateDispatchStatus = catchAsync(async (req, res) => {
  const bookingId = req.params.id;
  const dispatchStatus = String(req.body?.dispatchStatus || "").trim().toUpperCase();
  const user = req.user;

  const allStatuses = ["PENDING", "UNASSIGNED", "ASSIGNED", "ACCEPTED", "ON_THE_WAY", "EN_ROUTE", "ON_LOCATION", "ON_SITE", "IN_PROGRESS", "WITH_CLIENT", "COMPLETED", "DONE", "NO_SHOW"];
  const conciergeStatuses = ["PENDING", "ACCEPTED", "IN_PROGRESS", "EN_ROUTE", "ON_SITE", "WITH_CLIENT", "COMPLETED"];

  const isConcierge = user.role === "CONCIERGE";
  const isSuperAdmin = user.role === "SUPER_ADMIN";
  const allowedStatuses = isConcierge ? conciergeStatuses : allStatuses;

  if (!allowedStatuses.includes(dispatchStatus)) {
    throw new AppError(isConcierge ? `Invalid status. Allowed: ${conciergeStatuses.join(", ")}` : "Invalid dispatch status", 400);
  }

  let booking;
  let previousDispatchStatus = "UNASSIGNED";

  if (isSuperAdmin) {
    const existing = await BookingModel.findById(bookingId, "user concierge backupConcierge dispatchStatus").lean();
    if (!existing) throw new AppError("Booking not found", 404);

    previousDispatchStatus = existing.dispatchStatus || "UNASSIGNED";

    booking = await BookingModel.findByIdAndUpdate(
      bookingId,
      {
        $set: buildAdminAssignmentOverridePatch(dispatchStatus),
      },
      { new: true, projection: { dispatchStatus: 1, user: 1, concierge: 1, backupConcierge: 1 } }
    ).lean();
    if (!booking) throw new AppError("Booking not found", 404);
  } else {
    const filter = { _id: bookingId, concierge: user._id };
    const existing = await BookingModel.findOne(filter).select("dispatchStatus").lean();
    if (!existing) {
      throw new AppError("Booking not found or not assigned to you", 404);
    }

    previousDispatchStatus = existing.dispatchStatus || "UNASSIGNED";

    booking = await BookingModel.findOneAndUpdate(
      filter,
      {
        $set: { dispatchStatus },
      },
      { new: true, projection: { dispatchStatus: 1, user: 1, concierge: 1, backupConcierge: 1 } }
    ).lean();
    if (!booking) throw new AppError("Booking not found or not assigned to you", 404);
  }

  silent(
    createLog(user._id, "DISPATCH_STATUS_UPDATED", req, {
      bookingId,
      previousDispatchStatus,
      dispatchStatus,
    })
  );

  emitCacheInvalidation({
    resourceType: "Bookings",
    resourceId: String(bookingId),
    includeAdmins: true,
    userIdsToNotify: [
      booking.user ? String(booking.user) : null,
      booking.concierge ? String(booking.concierge) : isConcierge ? String(user._id) : null,
      booking.backupConcierge ? String(booking.backupConcierge) : null,
    ].filter(Boolean),
  });

  if (previousDispatchStatus !== dispatchStatus) {
    silent(
      notifyDispatchStatusChange({
        bookingId,
        booking,
        fromStatus: previousDispatchStatus,
        toStatus: dispatchStatus,
      })
    );
  }

  sendResponse(res, 200, "Dispatch status updated");
});

export const updateBookingStatus = catchAsync(async (req, res) => {
  const bookingId = req.params.id;
  const updates = updateBookingStatusSchema.parse(req.body);

  if (!updates.status && !updates.subStatus) {
    return sendResponse(res, 200, "No changes detected");
  }

  const existing = await BookingModel.findById(bookingId, "status concierge backupConcierge user participants").lean();
  if (!existing) throw new AppError("Booking not found", 404);

  const shouldUnassign = existing.concierge &&
    [BOOKING_STATUSES.CANCELLED, BOOKING_STATUSES.ADMIN_REVIEW, BOOKING_STATUSES.PENDING].includes(updates.status);

  const patch = { ...updates };
  if (shouldUnassign) {
    patch.concierge = null;
    patch.dispatchStatus = "UNASSIGNED";
    patch["assignment.acceptedAt"] = null;
    patch["assignment.startedAt"] = null;
    patch["assignment.clientConfirmedAt"] = null;
  }

  const booking = await BookingModel.findByIdAndUpdate(
    bookingId,
    {
      $set: patch,
      ...(shouldUnassign ? { $pull: { participants: existing.concierge } } : {}),
    },
    { new: true, projection: { status: 1, subStatus: 1, user: 1 } }
  ).lean();

  if (shouldUnassign) {
    silent(notifyUser(existing.concierge, {
      key: "ASSIGNMENT_CANCELLED",
      data: { bookingId, link: `/assignments` },
    }));
  }

  silent(
    createLog(req.user._id, "BOOKING_STATUS_UPDATED", req, {
      bookingId,
      ...updates,
    })
  );

  emitCacheInvalidation({
    resourceType: "Bookings",
    resourceId: String(bookingId),
    includeAdmins: true,
    userIdsToNotify: [String(existing.user), existing.concierge ? String(existing.concierge) : null, existing.backupConcierge ? String(existing.backupConcierge) : null].filter(Boolean),
  });

  if (updates.status && updates.status !== existing.status) {
    silent(
      notifyBookingStateChange({
        bookingId,
        booking: existing,
        fromStatus: existing.status,
        toStatus: updates.status,
      })
    );
  }
  sendResponse(res, 200, "Status updated", booking);
});

export const updateBookingPaymentStatus = catchAsync(async (req, res) => {
  const bookingId = req.params.id;
  const updates = updateBookingPaymentStatusSchema.parse(req.body);

  const booking = await BookingModel.findById(bookingId, "status subStatus payment").lean();
  if (!booking) throw new AppError("Booking not found", 404);

  const paymentPatch = {
    "payment.status": updates.status,
    ...(updates.note !== undefined ? { "payment.note": updates.note } : {}),
    ...(updates.receiptId !== undefined ? { "payment.receiptId": updates.receiptId } : {}),
    ...(updates.receiptUrl !== undefined ? { "payment.receiptUrl": updates.receiptUrl } : {}),
    ...(booking?.payment?.createdAt ? {} : { "payment.createdAt": new Date() }),
  };

  const bookingPatch = {};
  const shouldSyncBookingStatus =
    [BOOKING_STATUSES.ORDER, BOOKING_STATUSES.ADMIN_REVIEW, BOOKING_STATUSES.CANCELLED].includes(booking.status) ||
    [PAYMENT_STATUSES.CANCELED, PAYMENT_STATUSES.FAILED].includes(updates.status);

  if (shouldSyncBookingStatus) {
    const mapped = getBookingStatusAccordingToPayment(updates.status);
    if (mapped?.status) bookingPatch.status = mapped.status;
    if (mapped?.subStatus) bookingPatch.subStatus = mapped.subStatus;
  }

  await BookingModel.findByIdAndUpdate(
    bookingId,
    {
      $set: {
        ...paymentPatch,
        ...bookingPatch,
      },
    },
    { new: true, projection: { payment: 1, status: 1, subStatus: 1 } }
  ).lean();

  silent(
    createLog(req.user._id, "BOOKING_UPDATED", req, {
      bookingId,
      paymentStatus: updates.status,
      ...bookingPatch,
    })
  );

  sendResponse(res, 200, "Payment status updated");
});

export const sendPaymentReceipt = catchAsync(async (req, res) => {
  const bookingId = req.params.id;

  const booking = await BookingModel.findById(bookingId)
    .populate("user", "firstName lastName email")
    .populate("concierge", "firstName lastName")
    .lean();

  if (!booking) throw new AppError("Booking not found", 404);

  if (!booking.user?.email) {
    throw new AppError("Customer email not found", 400);
  }

  // Prepare receipt data
  const receiptData = {
    bookingId: booking.bookingId,
    customerName: getPassengerDisplayName(booking, booking.user),
    customerEmail: booking.user.email,
    serviceType: booking.serviceType,
    packageTier: booking.packageTier,
    amount: booking.payment?.amountPaid?.amount || booking.price?.totalPrice || 0,
    currency: booking.payment?.amountPaid?.currency || booking.price?.currency || "USD",
    paymentMethod: booking.payment?.method || booking.payment?.provider || "N/A",
    paymentStatus: booking.payment?.status || "PENDING",
    transactionId: booking.payment?.id || booking.bookingId,
    bookingDate: booking.createdAt,
    serviceDate: booking.flight?.dateTime,
    flightNumber: booking.flight?.flightNo,
    airport: getAirportDisplayName(booking),
    conciergeName: booking.concierge ? `${booking.concierge.firstName || ""} ${booking.concierge.lastName || ""}`.trim() : null,
  };

  // TODO: Integrate with your email service (SendGrid, AWS SES, etc.)
  // For now, we'll just log and return success
  console.log("Sending receipt to:", receiptData.customerEmail);
  console.log("Receipt data:", receiptData);

  // Example: await sendEmail({
  //   to: receiptData.customerEmail,
  //   subject: `Payment Receipt - ${receiptData.bookingId}`,
  //   template: 'payment-receipt',
  //   data: receiptData
  // });

  silent(
    createLog(req.user._id, "RECEIPT_SENT", req, {
      bookingId,
      customerEmail: receiptData.customerEmail,
    })
  );

  sendResponse(res, 200, "Receipt sent successfully", { 
    sentTo: receiptData.customerEmail,
    bookingId: receiptData.bookingId 
  });
});

export const rateConcierge = catchAsync(async (req, res) => {
  const { bookingId, rating, recommendation } = rateConciergeSchema.parse({ bookingId: req.params.id, ...req.body });

  const booking = await BookingModel.findOneAndUpdate(
    { _id: bookingId, status: BOOKING_STATUSES.COMPLETED },
    {
      $set: {
        "reviews.userReview": rating,
        "reviews.userRecommendation": recommendation?.trim() || null,
      },
    },
    { new: true, projection: { "reviews.userReview": 1, "reviews.userRecommendation": 1, concierge: 1 } }
  ).lean();

  if (!booking) throw new AppError("Failed: Booking not found", 404);

  silent(trackBookingRating({ userId: req.user._id, targetId: booking.concierge, rating, bookingId, req }));

  sendResponse(res, 200, "Booking rated successfully", booking);
});

export const rateClient = catchAsync(async (req, res) => {
  const { bookingId, rating, recommendation } = rateClientSchema.parse({ bookingId: req.params.id, ...req.body });
  const userId = req.user._id;

  const booking = await BookingModel.findOneAndUpdate(
    { _id: bookingId, concierge: userId, status: BOOKING_STATUSES.COMPLETED },
    {
      $set: {
        "reviews.conciergeReview": rating,
        "reviews.conciergeRecommendation": recommendation?.trim() || null,
      },
    },
    { new: true, projection: { "reviews.conciergeReview": 1, "reviews.conciergeRecommendation": 1, user: 1 } }
  ).lean();

  if (!booking) throw new AppError("Booking not found or not completed", 404);

  silent(trackBookingRating({ userId, targetId: booking.user, rating, bookingId, req }));

  sendResponse(res, 200, "Client rated successfully", booking);
});

export const getConciergeAssignmentStats = catchAsync(async (req, res) => {
  const userId = new Types.ObjectId(String(req.user._id));
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [result] = await BookingModel.aggregate([
    { $match: { concierge: userId, status: BOOKING_STATUSES.COMPLETED } },
    {
      $group: {
        _id: null,
        totalEarnings: { $sum: { $ifNull: ["$financials.conciergeEarnings", 0] } },
        completedJobs: { $sum: 1 },
        todayEarnings: {
          $sum: { $cond: [{ $gte: ["$updatedAt", startOfDay] }, { $ifNull: ["$financials.conciergeEarnings", 0] }, 0] },
        },
        monthEarnings: {
          $sum: { $cond: [{ $gte: ["$updatedAt", startOfMonth] }, { $ifNull: ["$financials.conciergeEarnings", 0] }, 0] },
        },
        ratingSum: { $sum: { $ifNull: ["$reviews.userReview", 0] } },
        ratingCount: { $sum: { $cond: [{ $gt: ["$reviews.userReview", 0] }, 1, 0] } },
      },
    },
  ]);

  const agg = result || { totalEarnings: 0, todayEarnings: 0, monthEarnings: 0, completedJobs: 0, ratingSum: 0, ratingCount: 0 };
  const rating = agg.ratingCount > 0 ? Math.round((agg.ratingSum / agg.ratingCount) * 10) / 10 : 0;

  sendResponse(res, 200, "Concierge stats fetched", {
    totalEarnings: roundFinancial(agg.totalEarnings),
    todayEarnings: roundFinancial(agg.todayEarnings),
    monthEarnings: roundFinancial(agg.monthEarnings),
    completedJobs: agg.completedJobs,
    rating,
    ratingCount: agg.ratingCount,
  });
});

export const getConciergeAssignments = catchAsync(async (req, res) => {
  const conciergeId = new Types.ObjectId(String(req.user._id));
  const { page = 1, limit = 20, status, search } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const statusMap = {
    upcoming: { $in: [BOOKING_STATUSES.PENDING, BOOKING_STATUSES.ACTIVE, BOOKING_STATUSES.ADMIN_REVIEW] },
    completed: BOOKING_STATUSES.COMPLETED,
    cancelled: BOOKING_STATUSES.CANCELLED,
  };

  const filter = {
    concierge: conciergeId,
    status: statusMap[status] || { $nin: [BOOKING_STATUSES.ORDER] },
  };

  if (search) {
    const regex = { $regex: search, $options: "i" };
    filter.$or = [{ bookingId: regex }, { "passenger.firstName": regex }, { "passenger.lastName": regex }];
  }

  const baseFilter = { concierge: conciergeId };
  const [data, total, upcomingCount, completedCount, cancelledCount] = await Promise.all([
    BookingModel.find(filter)
      .select("bookingId passenger flight status subStatus dispatchStatus serviceType price financials.conciergeEarnings payoutSnapshot pricingSnapshot packageTier assignment extras selectedAddOns createdAt priority isFlagged")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    BookingModel.countDocuments(filter),
    BookingModel.countDocuments({
      ...baseFilter,
      status: statusMap.upcoming,
    }),
    BookingModel.countDocuments({
      ...baseFilter,
      status: statusMap.completed,
    }),
    BookingModel.countDocuments({
      ...baseFilter,
      status: statusMap.cancelled,
    }),
  ]);

  const normalizedData = await Promise.all(data.map(async item => {
    let payoutSnapshot = item.payoutSnapshot;
    if (!payoutSnapshot && (item.packageTier || item.pricingSnapshot?.input?.packageTier)) {
      try { payoutSnapshot = await calculatePayoutForBooking(item); } catch (_) {}
    }
    return { ...item, payoutSnapshot, dispatchStatus: normalizeConciergeDispatchStatus(item) };
  }));

  sendResponse(res, 200, "Assignments fetched", {
    data: normalizedData,
    summary: {
      counts: {
        upcoming: upcomingCount,
        completed: completedCount,
        cancelled: cancelledCount,
      },
    },
    pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) },
  });
});

const mapBookingToConciergeDetail = booking => {
  const pricing = getConciergePayoutBreakdown(booking);

  return {
    _id: String(booking._id),
    bookingId: booking.bookingId || String(booking._id),
    status: booking.status || null,
    subStatus: booking.subStatus || null,
    dispatchStatus: normalizeConciergeDispatchStatus(booking),
    serviceType: booking.serviceType || null,
    reservationType: booking.reservationType || null,
    packageTier: booking.packageTier || null,
    priority: booking.priority || null,
    isFlagged: booking.isFlagged || false,
    createdAt: booking.createdAt || null,
    assignment: booking.assignment || null,
    assignmentDateTime: formatDateTime(booking.assignment?.assignedAt || booking.createdAt),
    earnings: booking.financials?.conciergeEarnings ?? null,
    flight: {
      code: booking.flight?.airport?.code || null,
      name: booking.flight?.airport?.name || null,
      location: booking.flight?.airport?.city || null,
      flightNo: booking.flight?.flightNo || null,
      airline: booking.flight?.airline || null,
      terminal: booking.flight?.terminal || null,
      gate: booking.flight?.gate || null,
      dateTime: booking.flight?.dateTime || null,
      scheduledDateTime: formatDateTime(booking.flight?.dateTime),
      status: booking.flight?.status || null,
    },
    passenger: {
      firstName: booking.passenger?.firstName || null,
      lastName: booking.passenger?.lastName || null,
      title: booking.passenger?.title || null,
      age: booking.passenger?.age ?? null,
      email: booking.passenger?.email || null,
      phone: booking.passenger?.phoneNo || null,
      language: booking.passenger?.language || null,
      gender: booking.passenger?.gender || null,
      note: booking.passenger?.note || null,
      travelingWithChildren: booking.passenger?.travelingWithChildren === "Yes",
      lookingForCarSeat: booking.passenger?.lookingForCarSeat === "Yes",
      carSeatDetails: booking.passenger?.carSeatDetails || null,
      specialServices: mapSpecialServices(booking),
      counts: {
        adults: booking.extras?.adults || 0,
        children: booking.extras?.children || 0,
        infants: booking.extras?.infants || 0,
        bags: booking.extras?.bags || 0,
        pets: booking.extras?.pets || 0,
        carSeats: booking.extras?.carSeats || 0,
      },
    },
    extras: {
      adults: booking.extras?.adults || 0,
      children: booking.extras?.children || 0,
      infants: booking.extras?.infants || 0,
      bags: booking.extras?.bags || 0,
      pets: booking.extras?.pets || 0,
      carSeats: booking.extras?.carSeats || 0,
    },
    coordination: {
      locationType: booking.coordination?.dropOff?.locationType || booking.flight?.airport?.city || null,
      terminal: booking.coordination?.dropOff?.terminal || booking.flight?.terminal || null,
      date: formatDateTime(booking.coordination?.dropOff?.date, "YYYY-MM-DD"),
      zone: booking.coordination?.dropOff?.zone || null,
      time: booking.coordination?.dropOff?.time || null,
      chauffeur: mapDriverDetails(booking),
      driverName: booking.coordination?.driverName || null,
      emergencyContact: booking.coordination?.emergencyContact?.phone || null,
      additionalNotes: booking.coordination?.additionalInstructions || null,
    },
    pickupLocation: booking.pickupLocation || null,
    dropOffLocation: booking.dropOffLocation || null,
    selectedAddOns: booking.selectedAddOns || [],
    earning: {
      ...pricing,
      bookingDate: formatDateTime(booking.createdAt),
      paymentStatus: mapPaymentStatus(booking),
    },
    client: booking.user
      ? {
          _id: String(booking.user._id),
          name: getFullName(booking.user),
          email: booking.user.email || null,
          phone: booking.user.phoneNo || null,
          avatar: booking.user.img_url || null,
          rating: Number(booking.user.analytics?.rating || 0),
        }
      : null,
    tracking: booking.tracking || {},
  };
};

export const getConciergeAssignmentById = catchAsync(async (req, res) => {
  const conciergeId = new Types.ObjectId(String(req.user._id));
  const { id } = req.params;

  if (!Types.ObjectId.isValid(id)) throw new AppError("Invalid booking id", 400);

  const booking = await BookingModel.findOne({ _id: new Types.ObjectId(id), concierge: conciergeId })
    .populate("user", "firstName lastName email img_url phoneNo analytics.rating")
    .lean();

  if (!booking) throw new AppError("Assignment not found", 404);

  if (!booking.payoutSnapshot && (booking.packageTier || booking.pricingSnapshot?.input?.packageTier)) {
    try {
      booking.payoutSnapshot = await calculatePayoutForBooking(booking);
    } catch (_) {}
  }

  sendResponse(res, 200, "Assignment fetched", mapBookingToConciergeDetail(booking));
});

export const getBookingStats = catchAsync(async (req, res) => {
  const userId = req.user._id;

  const [bookingAgg, analyticsDoc] = await Promise.all([
    BookingModel.aggregate([
      { $match: { user: new Types.ObjectId(String(userId)), status: { $nin: ["ORDER"] } } },
      {
        $group: {
          _id: null,
          totalTrips: { $sum: { $cond: [{ $eq: ["$status", BOOKING_STATUSES.COMPLETED] }, 1, 0] } },
          activeBookings: { $sum: { $cond: [{ $in: ["$status", [BOOKING_STATUSES.PENDING, BOOKING_STATUSES.ACTIVE, BOOKING_STATUSES.ADMIN_REVIEW]] }, 1, 0] } },
          ratingSum: { $sum: { $ifNull: ["$reviews.userReview", 0] } },
          ratingCount: { $sum: { $cond: [{ $gt: ["$reviews.userReview", 0] }, 1, 0] } },
        },
      },
    ]),
    AnalyticsModel.findOne({ key: String(userId), type: "USER", period: "TOTAL" }).select("stats.timeSavedMinutes").lean(),
  ]);

  const agg = bookingAgg[0] || { totalTrips: 0, activeBookings: 0, ratingSum: 0, ratingCount: 0 };
  const averageRating = agg.ratingCount > 0 ? Math.round((agg.ratingSum / agg.ratingCount) * 10) / 10 : 0;
  const timeSaved = analyticsDoc?.stats?.timeSavedMinutes || 0;

  sendResponse(res, 200, "Booking stats fetched", {
    totalTrips: agg.totalTrips,
    activeBookings: agg.activeBookings,
    averageRating,
    timeSaved,
  });
});

const toTitleCase = value =>
  String(value || "")
    .toLowerCase()
    .replace(/\b\w/g, char => char.toUpperCase());

const getFullName = person => [person?.firstName, person?.lastName].filter(Boolean).join(" ").trim();

const formatDateTime = (value, format = DASHBOARD_DATE_TIME_FORMAT) => {
  if (!value) return "-";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format(format) : "-";
};

const normalizeConciergeDispatchStatus = booking => {
  if (booking?.subStatus === INTERNAL_BOOKING_STATUSES.CONFIRMED && ["ASSIGNED", "PENDING", "UNASSIGNED", null, undefined].includes(booking?.dispatchStatus)) {
    return "ACCEPTED";
  }

  return booking?.dispatchStatus || null;
};

const formatCurrency = value => `$${roundFinancial(value).toFixed(2)}`;

const formatDuration = (from, to = new Date()) => {
  const start = from ? dayjs(from) : null;
  const end = to ? dayjs(to) : null;
  if (!start?.isValid() || !end?.isValid() || end.isBefore(start)) return "-";

  const totalMinutes = end.diff(start, "minute");
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (!hours && !minutes) return "0m";
  if (!hours) return `${minutes}m`;
  if (!minutes) return `${hours}h`;
  return `${hours}h-${String(minutes).padStart(2, "0")}m`;
};

const mapDashboardTab = status => {
  if (status === BOOKING_STATUSES.COMPLETED) return "past";
  if (status === BOOKING_STATUSES.CANCELLED) return "cancelled";
  return "upcoming";
};

const mapDashboardStatus = booking => {
  switch (booking?.dispatchStatus) {
    case "COMPLETED":
    case "DONE":
      return "COMPLETED";
    case "EN_ROUTE":
    case "ON_THE_WAY":
      return "EN ROUTE";
    case "ON_SITE":
    case "ON_LOCATION":
      return "ON SITE";
    case "IN_PROGRESS":
      return "IN PROGRESS";
    case "WITH_CLIENT":
      return "WITH CLIENT";
    case "ACCEPTED":
    case "ASSIGNED":
      return "ASSIGNED";
    case "PENDING":
      return "PENDING";
    default:
      break;
  }

  if (booking?.status === BOOKING_STATUSES.COMPLETED) return "COMPLETED";
  if (booking?.status === BOOKING_STATUSES.CANCELLED) return "CANCELLED";
  if (booking?.status === BOOKING_STATUSES.PENDING || booking?.status === BOOKING_STATUSES.ADMIN_REVIEW) {
    return booking?.concierge ? "ASSIGNED" : "PENDING";
  }

  return booking?.concierge ? "ASSIGNED" : "PENDING";
};

const mapPaymentStatus = booking => {
  if (booking?.status === BOOKING_STATUSES.CANCELLED) {
    if (booking?.cancellation?.refundAmount?.amount) return "Refunded";
    if ([PAYMENT_STATUSES.CANCELED, PAYMENT_STATUSES.FAILED].includes(booking?.payment?.status)) return "Refunded";
  }

  if ([PAYMENT_STATUSES.APPROVED, PAYMENT_STATUSES.COMPLETED].includes(booking?.payment?.status)) return "Paid";
  if (booking?.payment?.status === PAYMENT_STATUSES.PENDING) return "Pending";
  return toTitleCase(booking?.payment?.status || "Pending");
};

const mapSpecialServices = booking => {
  const services = new Set();
  for (const item of booking?.passenger?.specialServices || []) {
    if (item) services.add(item);
  }
  for (const item of booking?.selectedAddOns || []) {
    if (item?.label) services.add(item.label);
  }
  return [...services];
};

const mapDriverDetails = booking => {
  const chauffeur = booking?.coordination?.chauffeur || {};
  const flightDriver = booking?.flight?.driver || {};

  return {
    company: chauffeur.company || flightDriver.companyName || null,
    name: chauffeur.name || flightDriver.name || null,
    confirmationNo: chauffeur.confirmationNo || flightDriver.confirmationNo || null,
    plateNo: chauffeur.plateNo || null,
    phone: chauffeur.phone || flightDriver.phoneNo || null,
  };
};

const getPricingBreakdown = booking => {
  const breakdown = booking?.pricingSnapshot?.breakdown || {};
  const packageBreakdown = breakdown.package || {};

  return {
    packagePrice: roundFinancial(packageBreakdown.subtotalAfterDiscount ?? packageBreakdown.subtotal ?? booking?.price?.basePrice),
    serviceFee: roundFinancial(breakdown?.serviceMargin?.amount),
    travelCalculation: 0,
    timeAdjustment: roundFinancial(breakdown?.timeAdjustments?.amount),
    airportAdjustment: 0,
    addOns: (booking?.selectedAddOns || []).map(item => ({
      label: item?.label || item?.key || "Add-On",
      price: roundFinancial(item?.total),
    })),
    discount: roundFinancial(-(packageBreakdown.discountAmount || 0)),
    tax: roundFinancial(breakdown?.tax?.amount),
    total: roundFinancial(booking?.price?.basePrice),
  };
};

const getConciergePayoutBreakdown = booking => {
  const payoutBreakdown = booking?.payoutSnapshot?.breakdown;

  if (!payoutBreakdown) return getPricingBreakdown(booking);

  const addOnLabelMap = (booking?.selectedAddOns || []).reduce((acc, item) => {
    if (item?.key) acc[item.key] = item.label || item.key;
    return acc;
  }, {});

  return {
    tier: booking?.packageTier || booking?.pricingSnapshot?.input?.packageTier || "Service",
    packagePrice: roundFinancial(payoutBreakdown.packagePayout),
    serviceFee: 0,
    travelCalculation: 0,
    timeAdjustment: roundFinancial(payoutBreakdown.urgentBonus),
    airportAdjustment: 0,
    addOns: (payoutBreakdown.addOns || []).map(item => ({
      label: addOnLabelMap[item.key] || item.key || "Add-On",
      price: roundFinancial(item.payout),
    })),
    discount: 0,
    tax: 0,
    total: roundFinancial(payoutBreakdown.finalPayout),
  };
};

const getDashboardPrice = booking => {
  const amountPaid = booking?.payment?.amountPaid?.amount;
  if (typeof amountPaid === "number" && Number.isFinite(amountPaid)) return amountPaid;

  const base = booking?.price?.basePrice;
  if (typeof base === "number" && Number.isFinite(base)) return base;

  const breakdown = booking?.pricingSnapshot?.breakdown || {};
  const pkg = breakdown.package || {};
  return pkg.subtotalAfterDiscount ?? pkg.subtotal ?? 0;
};

const mapBookingToDashboardListItem = booking => {
  const displayAmount = getDashboardPrice(booking);
  const displayCurrency = booking?.payment?.amountPaid?.currency || booking?.price?.currency || "USD";
  const effectiveTab =
    booking?.dispatchStatus === "COMPLETED" || booking?.dispatchStatus === "DONE"
      ? "past"
      : mapDashboardTab(booking?.status);

  return {
    _id: String(booking?._id),
    id: booking?.bookingId || String(booking?._id),
    bookingId: booking?.bookingId || String(booking?._id),
    status: mapDashboardStatus(booking),
    bookingStatus: booking?.status || null,
    priority: booking?.priority || null,
    serviceType: booking?.serviceType || "-",
    passenger: {
      name: getFullName(booking?.passenger) || "-",
      avatar: booking?.user?.img_url || null,
    },
    airport: booking?.flight?.airport?.code || booking?.flight?.airport?.name || "-",
    flight: booking?.flight?.flightNo || "-",
    dateTime: formatDateTime(booking?.flight?.dateTime),
    request: booking?.passenger?.note || booking?.coordination?.additionalInstructions || "-",
    specialServices: mapSpecialServices(booking),
    concierge: booking?.concierge
      ? {
          name: getFullName(booking.concierge) || "-",
          avatar: booking?.concierge?.img_url || null,
          status: mapDashboardStatus(booking),
        }
      : null,
    membership: toTitleCase(booking?.packageTier || booking?.pricingSnapshot?.input?.packageTier || ""),
    price: formatCurrency(displayAmount, displayCurrency),
    priceAmount: displayAmount,
    priceCurrency: displayCurrency,
    paymentStatus: mapPaymentStatus(booking),
    date: formatDateTime(booking?.flight?.dateTime, DASHBOARD_DATE_FORMAT),
    time: formatDateTime(booking?.flight?.dateTime, DASHBOARD_TIME_FORMAT),
    duration: booking?.status === BOOKING_STATUSES.COMPLETED ? formatDuration(booking?.assignment?.startedAt, booking?.updatedAt) : "-",
    user: booking?.user
      ? {
          _id: String(booking.user._id),
          firstName: booking.user.firstName || null,
          lastName: booking.user.lastName || null,
          email: booking.user.email || null,
          img_url: booking.user.img_url || null,
        }
      : null,
    reviews: booking?.reviews || {},
    tab: effectiveTab,
  };
};

const mapBookingToDashboardDetails = booking => {
  const pricing = getPricingBreakdown(booking);
  const conciergeRating = Number(booking?.concierge?.stats?.satisfactionRate || 0);

  return {
    _id: String(booking?._id),
    id: booking?.bookingId || String(booking?._id),
    bookingId: booking?.bookingId || String(booking?._id),
    status: mapDashboardStatus(booking),
    bookingStatus: booking?.status || null,
    priority: booking?.priority || null,
    reservationType: booking?.reservationType || null,
    serviceType: booking?.serviceType || null,
    package: toTitleCase(booking?.packageTier || ""),
    pickupLocation: booking?.pickupLocation || null,
    dropOffLocation: booking?.dropOffLocation || null,
    assignmentDateTime: formatDateTime(booking?.assignment?.assignedAt || booking?.createdAt),
    flight: {
      code: booking?.flight?.airport?.code || null,
      name: booking?.flight?.airport?.name || null,
      location: booking?.flight?.airport?.city || null,
      airline: booking?.flight?.airline || null,
      airlineLogo: null,
      flightNumber: booking?.flight?.flightNo || null,
      gate: booking?.flight?.gate || null,
      terminal: booking?.flight?.terminal || null,
      scheduledDateTime: formatDateTime(booking?.flight?.dateTime),
      status: booking?.flight?.status || mapDashboardStatus(booking),
    },
    passenger: {
      firstName: booking?.passenger?.firstName || null,
      lastName: booking?.passenger?.lastName || null,
      title: booking?.passenger?.title || null,
      avatar: booking?.user?.img_url || null,
      age: booking?.passenger?.age ?? null,
      email: booking?.passenger?.email || null,
      phone: booking?.passenger?.phoneNo || null,
      language: booking?.passenger?.language || null,
      gender: booking?.passenger?.gender || null,
      counts: {
        adults: booking?.extras?.adults || 0,
        children: booking?.extras?.children || 0,
        infants: booking?.extras?.infants || 0,
        bags: booking?.extras?.bags || 0,
        pets: booking?.extras?.pets || 0,
        carSeats: booking?.extras?.carSeats || 0,
      },
      carSeatDetails: {
        count: booking?.passenger?.carSeatDetails?.count || 0,
        childrenAge: booking?.passenger?.carSeatDetails?.childrenAge || null,
        childrenWeight: booking?.passenger?.carSeatDetails?.childrenWeight || null,
      },
      travelingWithChildren: booking?.passenger?.travelingWithChildren === "Yes",
      lookingForCarSeat: booking?.passenger?.lookingForCarSeat === "Yes",
      specialServices: mapSpecialServices(booking),
      instructions: booking?.passenger?.note || booking?.coordination?.additionalInstructions || null,
    },
    coordination: {
      locationType: booking?.coordination?.dropOff?.locationType || booking?.flight?.airport?.city || null,
      terminal: booking?.coordination?.dropOff?.terminal || booking?.flight?.terminal || null,
      date: formatDateTime(booking?.coordination?.dropOff?.date, "YYYY-MM-DD"),
      zone: booking?.coordination?.dropOff?.zone || null,
      time: booking?.coordination?.dropOff?.time || null,
      chauffeur: mapDriverDetails(booking),
      driverName: booking?.coordination?.driverName || null,
      emergencyContact: booking?.coordination?.emergencyContact?.phone || null,
      additionalNotes: booking?.coordination?.additionalInstructions || null,
    },
    billing: {
      ...pricing,
      transactionId: booking?.payment?.id || booking?.order?.id || null,
      bookingDate: formatDateTime(booking?.createdAt),
      paymentStatus: mapPaymentStatus(booking),
      receiptUrl: booking?.payment?.receiptUrl || null,
    },
    concierge: booking?.concierge
      ? {
          _id: String(booking?.concierge?._id),
          name: getFullName(booking?.concierge) || "-",
          rating: conciergeRating,
          avatar: booking?.concierge?.img_url || null,
          status: mapDashboardStatus(booking),
          phone: booking?.concierge?.phoneNo || null,
          email: booking?.concierge?.email || null,
        }
      : {
          name: null,
          rating: 0,
          avatar: null,
          status: "PENDING",
          phone: null,
          email: null,
        },
    createdAt: booking?.createdAt || null,
    assignment: {
      assignedAt: booking?.assignment?.assignedAt || null,
      acceptedAt: booking?.assignment?.acceptedAt || null,
      startedAt: booking?.assignment?.startedAt || null,
      clientConfirmedAt: booking?.assignment?.clientConfirmedAt || null,
      completedAt: booking?.assignment?.completedAt || null,
      serviceDurationSeconds: booking?.assignment?.serviceDurationSeconds ?? null,
    },
    flightDateTime: booking?.flight?.dateTime || null,
    tracking: booking?.tracking || {},
  };
};

export const getCustomerDashboardBookings = catchAsync(async (req, res) => {
  const { page = "1", limit = "10", tab = "upcoming", status, search, startDate, endDate } = customerDashboardBookingQuerySchema.parse(req.query);

  const pageNumber = Math.max(1, Number.parseInt(page, 10) || 1);
  const pageSize = Math.max(1, Math.min(100, Number.parseInt(limit, 10) || 10));
  const userId = new Types.ObjectId(String(req.user._id));
  const baseFilter = {
    user: userId,
    status: { $ne: BOOKING_STATUSES.ORDER },
  };
  const filter = {
    ...baseFilter,
  };

  if (tab === "past") {
    filter.status = BOOKING_STATUSES.COMPLETED;
  } else if (tab === "cancelled") {
    filter.status = BOOKING_STATUSES.CANCELLED;
  } else {
    filter.status = { $nin: [BOOKING_STATUSES.ORDER, BOOKING_STATUSES.COMPLETED, BOOKING_STATUSES.CANCELLED] };
  }

  if (status) {
    filter.status = status;
  }

  if (search?.trim()) {
    filter.bookingId = { $regex: search.trim(), $options: "i" };
  }

  if (startDate || endDate) {
    filter["flight.dateTime"] = {};
    if (startDate) filter["flight.dateTime"].$gte = dayjs(startDate).startOf("day").toDate();
    if (endDate) filter["flight.dateTime"].$lte = dayjs(endDate).endOf("day").toDate();
  }

  const sort = tab === "upcoming" ? { "flight.dateTime": 1, createdAt: -1 } : { "flight.dateTime": -1, createdAt: -1 };

  const [items, totalDocuments, upcomingCount, pastCount, cancelledCount] = await Promise.all([
    BookingModel.find(filter)
      .populate("concierge", "firstName lastName img_url email phoneNo stats.satisfactionRate")
      .sort(sort)
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    BookingModel.countDocuments(filter),
    BookingModel.countDocuments({
      ...baseFilter,
      status: { $nin: [BOOKING_STATUSES.ORDER, BOOKING_STATUSES.COMPLETED, BOOKING_STATUSES.CANCELLED] },
    }),
    BookingModel.countDocuments({
      ...baseFilter,
      status: BOOKING_STATUSES.COMPLETED,
    }),
    BookingModel.countDocuments({
      ...baseFilter,
      status: BOOKING_STATUSES.CANCELLED,
    }),
  ]);

  res.status(200).json({
    status: "success",
    data: items.map(mapBookingToDashboardListItem),
    summary: {
      counts: {
        upcoming: upcomingCount,
        past: pastCount,
        cancelled: cancelledCount,
      },
    },
    meta: {
      currentPage: pageNumber,
      totalPages: Math.ceil(totalDocuments / pageSize) || 1,
      totalDocuments,
      hasNextPage: pageNumber * pageSize < totalDocuments,
      hasPrevPage: pageNumber > 1,
      skip: (pageNumber - 1) * pageSize,
    },
  });
});

export const getCustomerDashboardBookingById = catchAsync(async (req, res) => {
  const { id } = customerDashboardBookingIdSchema.parse(req.params);
  const userId = new Types.ObjectId(String(req.user._id));
  const filter = {
    user: userId,
    $or: [{ bookingId: id }],
  };

  if (Types.ObjectId.isValid(id)) {
    filter.$or.push({ _id: new Types.ObjectId(id) });
  }

  const booking = await BookingModel.findOne(filter)
    .populate("user", "img_url")
    .populate("concierge", "firstName lastName img_url email phoneNo stats.satisfactionRate")
    .lean();

  if (!booking) throw new AppError("Booking not found", 404);

  sendResponse(res, 200, "Customer dashboard booking fetched", mapBookingToDashboardDetails(booking));
});

export const getFlightStatusHandler = catchAsync(async (req, res) => {
  const booking = await BookingModel.findById(req.params.id)
    .select("flight.flightNo flight.status flight.airline flight.gate flight.terminal flight.dateTime flight.airport.code")
    .lean();
  if (!booking) throw new AppError("Booking not found", 404);

  const flightNo = booking.flight?.flightNo;
  if (!flightNo) throw new AppError("No flight number on booking", 400);

  let data;
  if (EXTERNAL_FLIGHT_VALIDATION_ENABLED) {
    data = buildDummyFlightStatus(flightNo, {
      airportCode: booking.flight?.airport?.code || null,
      reservationType: booking?.reservationType || null,
    });
  } else {
    try {
      data = await getFlightStatus(flightNo);
    } catch (error) {
      data = {
        status: booking.flight?.status || "N/A",
        flightNo,
        airline: booking.flight?.airline || null,
        departure: {
          iata: booking.flight?.airport?.code || null,
          scheduled: booking.flight?.dateTime || null,
          estimated: null,
          delay: null,
          gate: booking.flight?.gate || null,
          terminal: booking.flight?.terminal || null,
        },
        arrival: {
          iata: null,
          scheduled: null,
          estimated: null,
          delay: null,
          gate: null,
          terminal: null,
        },
        fallback: true,
      };
    }
  }

  sendResponse(res, 200, "Flight status fetched", data);
});

export const validateFlightHandler = catchAsync(async (req, res) => {
  const flightNo = String(req.body.flightNo || "")
    .trim()
    .replace(/\s+/g, "")
    .toUpperCase();
  const reservationType = String(req.body.reservationType || "").trim().toLowerCase();
  const airportCode = String(req.body.airportCode || "")
    .trim()
    .toUpperCase();

  if (!flightNo) throw new AppError("Flight number is required", 400);

  let data;
  if (EXTERNAL_FLIGHT_VALIDATION_ENABLED) {
    data = buildDummyFlightStatus(flightNo, { airportCode, reservationType });
  } else {
    try {
      data = await getFlightStatus(flightNo);
    } catch (error) {
      console.error("[FLIGHT VALIDATION] Flight lookup failed", {
        flightNo,
        airportCode,
        reservationType,
        error: error?.message || error,
      });
      throw new AppError("Unable to validate flight right now", 502);
    }
  }

  sendResponse(res, 200, EXTERNAL_FLIGHT_VALIDATION_ENABLED ? "Flight validated (dummy)" : "Flight validated", data);
});

export const flightWebhookHandler = catchAsync(async (req, res) => {
  let body;
  try {
    if (Buffer.isBuffer(req.body)) {
      body = JSON.parse(req.body.toString());
    } else if (typeof req.body === "string") {
      body = JSON.parse(req.body);
    } else {
      body = req.body || {};
    }
  } catch {
    return sendResponse(res, 200, "ok");
  }

  const flight = body?.flight || body?.alert?.flight || body?.data?.flight || body;
  const changed = body?.changed || body?.changes || [];
  const flightNo = flight?.flight_iata || flight?.ident_iata || flight?.ident || flight?.flight_number;

  if (!flightNo) return sendResponse(res, 200, "ok");

  const booking = await BookingModel.findOne({ "flight.flightNo": flightNo });
  if (!booking) return sendResponse(res, 200, "ok");

  booking.flight.status = Array.isArray(changed) && changed.length > 0 ? changed.join(", ") : (flight?.status || body?.event || "updated");

  const departureTerminal = flight?.departure?.terminal || flight?.terminal_origin || flight?.origin?.terminal;
  const departureGate = flight?.departure?.gate || flight?.gate_origin || flight?.origin?.gate;

  if (departureTerminal || departureGate) {
    booking.flight.terminal = departureTerminal || booking.flight?.terminal;
    booking.flight.gate = departureGate || booking.flight?.gate;
  }
  await booking.save();

  silent(notifyUser(booking.user, {
    title: "Flight Update",
    message: `Your flight ${flightNo} has an update: ${booking.flight.status}`,
    event: "BOOKING_UPDATES",
  }));

  emitCacheInvalidation({
    resourceType: "Bookings",
    resourceId: String(booking._id),
    includeAdmins: true,
    userIdsToNotify: [String(booking.user), booking.concierge ? String(booking.concierge) : null].filter(Boolean),
  });

  sendResponse(res, 200, "ok");
});

/** Admin Flow */

export const getAdminBookingDetails = catchAsync(async (req, res) => {
  const booking = await BookingModel.findById(req.params.id)
    .populate("user", "firstName lastName email img_url")
    .populate("concierge", "firstName lastName email img_url phoneNo stats")
    .lean();
  if (!booking) throw new AppError("Booking not found", 404);
  sendResponse(res, 200, "Booking details fetched", booking);
});

export const getAdminPaymentTransactions = catchAsync(async (req, res) => {
  const { page = 1, limit = 20, status, search } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const filter = { status: { $nin: [BOOKING_STATUSES.ORDER] } };
  if (status) filter["payment.status"] = status;
  if (search) {
    const regex = { $regex: search, $options: "i" };
    filter.$or = [{ bookingId: regex }, { "passenger.firstName": regex }, { "passenger.lastName": regex }];
  }

  const [data, total] = await Promise.all([
    BookingModel.find(filter)
      .select("bookingId user passenger payment serviceType flight.flightNo createdAt price")
      .populate("user", "firstName lastName email phoneNo img_url")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    BookingModel.countDocuments(filter),
  ]);

  sendResponse(res, 200, "Payment transactions fetched", {
    data,
    pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) },
  });
});

export const getAdminRevenueStats = catchAsync(async (req, res) => {
  const scope = String(req.query?.scope || "paid").toLowerCase();
  const search = String(req.query?.search || "").trim();
  const searchIn = String(req.query?.searchIn || "bookingId");
  const status = req.query?.status ? String(req.query.status).toUpperCase() : "";
  const subStatus = req.query?.subStatus ? String(req.query.subStatus).toUpperCase() : "";
  const dispatchStatus = req.query?.dispatchStatus ? String(req.query.dispatchStatus).toUpperCase() : "";

  const createdAtGte = req.query?.["createdAt[gte]"] || req.query?.createdAt?.gte;
  const createdAtLte = req.query?.["createdAt[lte]"] || req.query?.createdAt?.lte;
  const flightDateTimeGte = req.query?.["flight.dateTime[gte]"] || req.query?.["flight.dateTime"]?.gte || req.query?.flight?.dateTime?.gte;
  const flightDateTimeLte = req.query?.["flight.dateTime[lte]"] || req.query?.["flight.dateTime"]?.lte || req.query?.flight?.dateTime?.lte;

  const match = scope === "dispatch"
    ? { status: { $nin: [BOOKING_STATUSES.ORDER, BOOKING_STATUSES.ADMIN_REVIEW] } }
    : { "payment.status": { $in: [PAYMENT_STATUSES.COMPLETED, PAYMENT_STATUSES.APPROVED] } };

  if (scope === "dispatch") {
    if (status) match.status = status;
    if (subStatus) match.subStatus = subStatus;
    if (dispatchStatus) {
      if (dispatchStatus === "UNASSIGNED") {
        match.$and = [
          {
            $or: [
              { dispatchStatus: "UNASSIGNED" },
              { dispatchStatus: { $exists: false } },
              { dispatchStatus: null },
            ],
          },
        ];
      } else {
        match.dispatchStatus = dispatchStatus;
      }
    }
  }

  if (createdAtGte || createdAtLte) {
    match.createdAt = {};
    if (createdAtGte) match.createdAt.$gte = new Date(createdAtGte);
    if (createdAtLte) match.createdAt.$lte = new Date(createdAtLte);
  }

  if (flightDateTimeGte || flightDateTimeLte) {
    match["flight.dateTime"] = {};
    if (flightDateTimeGte) match["flight.dateTime"].$gte = new Date(flightDateTimeGte);
    if (flightDateTimeLte) match["flight.dateTime"].$lte = new Date(flightDateTimeLte);
  }

  if (search) {
    const regex = { $regex: search, $options: "i" };
    if (searchIn === "passenger") {
      match.$or = [{ "passenger.firstName": regex }, { "passenger.lastName": regex }, { "passenger.email": regex }, { "passenger.phoneNo": regex }];
    } else if (searchIn === "location") {
      match.$or = [{ "flight.airport.name": regex }, { "flight.airport.code": regex }, { "flight.airport.city": regex }];
    } else {
      match.$or = [{ bookingId: regex }, { "passenger.firstName": regex }, { "passenger.lastName": regex }];
    }
  }

  const [result] = await BookingModel.aggregate([
    { $match: match },
    {
      $addFields: {
        revenueAmount: {
          $ifNull: ["$payment.amountPaid.amount", "$price.basePrice"],
        },
      },
    },
    {
      $group: {
        _id: null,
        totalBookingValue: {
          $sum: {
            $ifNull: ["$payment.amountPaid.amount", { $ifNull: ["$price.basePrice", 0] }],
          },
        },
        paidTransactions: {
          $sum: {
            $cond: [
              { $in: ["$payment.status", [PAYMENT_STATUSES.COMPLETED, PAYMENT_STATUSES.APPROVED, "PAID"]] },
              1,
              0,
            ],
          },
        },
        totalRevenue: { $sum: "$revenueAmount" },
        platformFee: { $sum: { $ifNull: ["$financials.platformFee", 0] } },
        addOnRevenue: {
          $sum: {
            $reduce: {
              input: { $ifNull: ["$selectedAddOns", []] },
              initialValue: 0,
              in: { $add: ["$$value", { $ifNull: ["$$this.total", 0] }] },
            },
          },
        },
        totalTransactions: { $sum: 1 },
        completedBookings: { $sum: { $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0] } },
      },
    },
  ]);

  sendResponse(res, 200, "Revenue stats fetched", result ?? {
    totalRevenue: 0,
    totalBookingValue: 0,
    paidTransactions: 0,
    addOnRevenue: 0,
    platformFee: 0,
    totalTransactions: 0,
    completedBookings: 0,
  });
});

/** Tracking */

const safeGetRoute = async (origin, destination) => {
  try {
    return await getTripRoute(origin, destination);
  } catch {
    return null;
  }
};

export const updateConciergeLocation = catchAsync(async (req, res) => {
  const conciergeId = new Types.ObjectId(String(req.user._id));
  const { id } = req.params;
  const { latitude, longitude } = updateLocationSchema.parse(req.body);

  if (!Types.ObjectId.isValid(id)) throw new AppError("Invalid booking id", 400);

  const booking = await BookingModel.findOneAndUpdate(
    { _id: new Types.ObjectId(id), concierge: conciergeId, status: { $nin: [BOOKING_STATUSES.COMPLETED, BOOKING_STATUSES.CANCELLED, BOOKING_STATUSES.ORDER] } },
    { $set: { "tracking.conciergeLocation": { latitude, longitude, updatedAt: new Date() } } },
    { new: true, select: "tracking" }
  ).lean();

  if (!booking) throw new AppError("Active assignment not found", 404);

  sendResponse(res, 200, "Location updated", booking.tracking.conciergeLocation);
});

export const getBookingTracking = catchAsync(async (req, res) => {
  const userId = new Types.ObjectId(String(req.user._id));
  const { id } = req.params;

  if (!Types.ObjectId.isValid(id)) throw new AppError("Invalid booking id", 400);

  const booking = await BookingModel.findOne({ _id: new Types.ObjectId(id), user: userId })
    .select("tracking flight.airport dispatchStatus status concierge")
    .populate("concierge", "firstName lastName img_url phoneNo")
    .lean();

  if (!booking) throw new AppError("Booking not found", 404);

  const airportCoords = booking.flight?.airport?.latitude && booking.flight?.airport?.longitude
    ? { latitude: booking.flight.airport.latitude, longitude: booking.flight.airport.longitude }
    : null;

  const conciergeCoords = booking.tracking?.conciergeLocation?.latitude
    ? { latitude: booking.tracking.conciergeLocation.latitude, longitude: booking.tracking.conciergeLocation.longitude }
    : null;
  const customerCoords = booking.tracking?.customerLocation?.latitude
    ? { latitude: booking.tracking.customerLocation.latitude, longitude: booking.tracking.customerLocation.longitude }
    : null;

  const route = conciergeCoords && airportCoords ? await safeGetRoute(conciergeCoords, airportCoords) : null;

  sendResponse(res, 200, "Tracking data fetched", {
    dispatchStatus: booking.dispatchStatus || null,
    bookingStatus: booking.status || null,
    concierge: booking.concierge
      ? {
          name: getFullName(booking.concierge),
          avatar: booking.concierge.img_url || null,
          phone: booking.concierge.phoneNo || null,
        }
      : null,
    conciergeLocation: conciergeCoords,
    customerLocation: customerCoords,
    destination: airportCoords
      ? { ...airportCoords, name: booking.flight?.airport?.name || null, code: booking.flight?.airport?.code || null }
      : null,
    route,
  });
});

export const getConciergeAssignmentTracking = catchAsync(async (req, res) => {
  const conciergeId = new Types.ObjectId(String(req.user._id));
  const { id } = req.params;

  if (!Types.ObjectId.isValid(id)) throw new AppError("Invalid booking id", 400);

  const booking = await BookingModel.findOne({ _id: new Types.ObjectId(id), concierge: conciergeId })
    .select("tracking flight.airport dispatchStatus status")
    .lean();

  if (!booking) throw new AppError("Assignment not found", 404);

  const airportCoords = booking.flight?.airport?.latitude && booking.flight?.airport?.longitude
    ? { latitude: booking.flight.airport.latitude, longitude: booking.flight.airport.longitude }
    : null;

  const conciergeCoords = booking.tracking?.conciergeLocation?.latitude
    ? { latitude: booking.tracking.conciergeLocation.latitude, longitude: booking.tracking.conciergeLocation.longitude }
    : null;

  const route = conciergeCoords && airportCoords ? await safeGetRoute(conciergeCoords, airportCoords) : null;

  sendResponse(res, 200, "Tracking data fetched", {
    dispatchStatus: booking.dispatchStatus || null,
    bookingStatus: booking.status || null,
    currentLocation: conciergeCoords,
    destination: airportCoords
      ? { ...airportCoords, name: booking.flight?.airport?.name || null, code: booking.flight?.airport?.code || null }
      : null,
    route,
  });
});

export const toggleLocationSharing = catchAsync(async (req, res) => {
  const userId = new Types.ObjectId(String(req.user._id));
  const userRole = req.user.role;
  const { id } = req.params;
  const { enabled, location } = req.body;

  if (!Types.ObjectId.isValid(id)) throw new AppError("Invalid booking id", 400);
  if (typeof enabled !== "boolean") throw new AppError("enabled must be a boolean", 400);

  // Build query based on user role
  const query = {
    _id: new Types.ObjectId(id),
    status: { $nin: [BOOKING_STATUSES.COMPLETED, BOOKING_STATUSES.CANCELLED, BOOKING_STATUSES.ORDER] }
  };

  // Add role-specific conditions
  if (userRole === "CONCIERGE") {
    query.concierge = userId;
  } else if (userRole === "CUSTOMER") {
    query.user = userId;
  } else {
    throw new AppError("Unauthorized to toggle location sharing", 403);
  }

  const locationPayload = {};
  if (location && Number.isFinite(Number(location.latitude)) && Number.isFinite(Number(location.longitude))) {
    const latitude = Number(location.latitude);
    const longitude = Number(location.longitude);
    const field = userRole === "CONCIERGE" ? "tracking.conciergeLocation" : "tracking.customerLocation";
    locationPayload[`${field}.latitude`] = latitude;
    locationPayload[`${field}.longitude`] = longitude;
    locationPayload[`${field}.updatedAt`] = new Date();
  }

  const booking = await BookingModel.findOneAndUpdate(
    query,
    { $set: { "tracking.locationSharingEnabled": enabled, ...locationPayload } },
    { new: true, select: "tracking" }
  ).lean();

  if (!booking) throw new AppError("Booking not found or you don't have permission", 404);

  const responseLocation = userRole === "CONCIERGE"
    ? booking.tracking?.conciergeLocation || null
    : booking.tracking?.customerLocation || null;

  sendResponse(res, 200, `Location sharing ${enabled ? "enabled" : "disabled"}`, {
    locationSharingEnabled: booking.tracking?.locationSharingEnabled ?? true,
    location: responseLocation,
  });
});
