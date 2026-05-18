import express from "express";
import { Types } from "mongoose";
import { ADMIN_ROLES, BOOKING_STATUSES, INTERNAL_BOOKING_STATUSES } from "@worldwidegreeter/config";
import { getAll } from "../../factory/index.js";
import { roleCheck } from "../../middleware/roleCheck.js";
import { parseRequest, verifyJWTToken } from "../../middleware/index.js";
import {
  assignmentAction,
  acceptCancellationRequest,
  assignBookingToConcierge,
  confirmBooking,
  confirmConciergeSeen,
  createBooking,
  getAddOns,
  getCustomerDashboardBookingById,
  getCustomerDashboardBookings,
  getBookingStats,
  getBookingStatus,
  requestCancellation,
  cancelAssignment,
  flagAssignment,
  reportIssue,
  rateClient,

  getConciergeAssignmentStats,
  getConciergeAssignments,
  getConciergeAssignmentById,
  updateBookingDetails,
  modifyBooking,
  rateConcierge,
  rejectCancellationRequest,
  quoteBooking,
  getPendingApprovals,
  approveBooking,
  rejectBooking,
  reassignBookingToConcierge,
  updateDispatchStatus,
  updateBookingPaymentStatus,
  sendPaymentReceipt,
  updateBookingStatus,
  getFlightStatusHandler,
  validateFlightHandler,
  flightWebhookHandler,
  getAdminBookingDetails,
  getAdminPaymentTransactions,
  getAdminRevenueStats,
  updateConciergeAssignmentStatus,
  updateConciergeLocation,
  getBookingTracking,
  getConciergeAssignmentTracking,
  toggleLocationSharing,
} from "./booking.controller.js";
import { bookingQuerySchema, customerDashboardBookingQuerySchema, flightValidationSchema, numericPaginationSchema } from "../../common/validators/booking.validators.js";
import { verifyWebhookSignature } from "../stripe/stripe.services.js";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const bookingRouter = (router, Model) => {
  /** Booking: Customer Flow */

  /** Customer Flow */
  router.get("/add-ons", verifyJWTToken, roleCheck(["CUSTOMER", "CONCIERGE", ...ADMIN_ROLES]), getAddOns);
  router.get("/stats", verifyJWTToken, roleCheck(["CUSTOMER"]), getBookingStats);
  router.post("/quote", verifyJWTToken, roleCheck(["CUSTOMER", "CONCIERGE", ...ADMIN_ROLES]), quoteBooking);
  router.post("/", verifyJWTToken, roleCheck(["CUSTOMER", ...ADMIN_ROLES]), createBooking("WEB"));
  router.post("/app", verifyJWTToken, roleCheck(["CUSTOMER", ...ADMIN_ROLES]), createBooking("APP"));

  router.get("/status/:id", verifyJWTToken, roleCheck(["CUSTOMER", ...ADMIN_ROLES]), getBookingStatus);
  router.get("/dashboard", verifyJWTToken, roleCheck(["CUSTOMER"]), parseRequest("query", customerDashboardBookingQuerySchema), getCustomerDashboardBookings);
  router.get("/dashboard/:id", verifyJWTToken, roleCheck(["CUSTOMER"]), getCustomerDashboardBookingById);
  router.get("/:id/tracking", verifyJWTToken, roleCheck(["CUSTOMER"]), getBookingTracking);
  router.patch("/:id/client-confirmation", verifyJWTToken, roleCheck(["CUSTOMER"]), confirmConciergeSeen);
  router.post("/validate-flight", parseRequest("body", flightValidationSchema), validateFlightHandler);
  router.post("/flight-webhook", express.raw({ type: "application/json" }), flightWebhookHandler);
  router.get("/:id/flight-status", verifyJWTToken, roleCheck(["CUSTOMER", "CONCIERGE", ...ADMIN_ROLES]), getFlightStatusHandler);

  router.post(
    "/stripe-webhook",
    express.raw({ type: "application/json" }),
    (req, res, next) => {
      const sig = req.headers["stripe-signature"];
      const event = verifyWebhookSignature(req.body.toString(), sig);
      req.stripeEvent = event;
      next();
    },
    confirmBooking
  );
  router.post("/flight-webhook", flightWebhookHandler);
  router.get("/:id/flight-status", verifyJWTToken, roleCheck(["CUSTOMER", "CONCIERGE", ...ADMIN_ROLES]), getFlightStatusHandler);

  router.patch("/:id/modify", verifyJWTToken, roleCheck(["CUSTOMER"]), modifyBooking);
  router.post("/:id/cancellation/request", verifyJWTToken, roleCheck(["CUSTOMER", ...ADMIN_ROLES]), requestCancellation);
  router.patch("/:id/rate", verifyJWTToken, roleCheck(["CUSTOMER", ...ADMIN_ROLES]), rateConcierge);
  router.patch("/:id/rate-client", verifyJWTToken, roleCheck(["CONCIERGE"]), rateClient);

  /** Common */
  router.get(
    "/recentActivity",
    verifyJWTToken,
    roleCheck(["CUSTOMER", "CONCIERGE", "SUPER_ADMIN"]),
    getAll(Model, (user, _sessionId, query) => {
      const authUserObjectId = Types.ObjectId.isValid(String(user?._id)) ? new Types.ObjectId(String(user._id)) : undefined;
      const scopedUserId =
        user?.role === "CUSTOMER" || user?.role === "CONCIERGE"
          ? authUserObjectId
          : query?.user && Types.ObjectId.isValid(query.user)
            ? new Types.ObjectId(query.user)
            : undefined;

      // prevent query parser from overriding ObjectId-cast filter with raw string
      if (query?.user) delete query.user;

      return {
        limit: 3,
        filter: {
          ...(scopedUserId
            ? {
                $or: [{ participants: scopedUserId }, { user: scopedUserId }, { concierge: scopedUserId }],
              }
            : {}),
        },
        sort: { updatedAt: -1, createdAt: -1 },
        select: "bookingId status subStatus dispatchStatus serviceType priority price flight.dateTime flight.airport flight.airline flight.status user concierge createdAt updatedAt",
        populate: [
          { from: "users", path: "user", select: "firstName lastName" },
          { from: "concierges", path: "concierge", select: "firstName lastName" },
        ],
      };
    })
  );

  /** Admin Flow */
  router.get("/admin/payment-transactions", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), getAdminPaymentTransactions);
  router.get("/admin/revenue-stats", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), getAdminRevenueStats);
  router.get("/:id/admin-details", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), getAdminBookingDetails);

  router.get("/pending-approvals", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), getPendingApprovals);

  router.patch("/:id/approve", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), approveBooking);
  router.patch("/:id/reject", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), rejectBooking);

  router.patch("/:id", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), updateBookingDetails);
  router.post("/:id/assign", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), assignBookingToConcierge);
  router.post("/:id/reassign", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), reassignBookingToConcierge);

  router.get(
    "/dispatch",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN"]),
    parseRequest("query", bookingQuerySchema),
    getAll(Model, (_user, _sessionId, query = {}) => {
      const isAssignQueueFilter =
        query?.status === BOOKING_STATUSES.PENDING &&
        query?.subStatus === INTERNAL_BOOKING_STATUSES.AWAITING_ASSIGNMENT;

      const filter = isAssignQueueFilter
        ? {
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
            ...(query?.dispatchStatus
              ? query.dispatchStatus === "UNASSIGNED"
                ? {
                    $and: [
                      {
                        $or: [
                          { dispatchStatus: "UNASSIGNED" },
                          { dispatchStatus: { $exists: false } },
                          { dispatchStatus: null },
                        ],
                      },
                    ],
                  }
                : { dispatchStatus: query.dispatchStatus }
              : {}),
          }
        : query?.status
          ? {
              status: query.status,
              ...(query?.subStatus ? { subStatus: query.subStatus } : {}),
              ...(query?.dispatchStatus ? { dispatchStatus: query.dispatchStatus } : {}),
            }
          : {
              status: { $nin: [BOOKING_STATUSES.ORDER, BOOKING_STATUSES.ADMIN_REVIEW] },
              ...(query?.subStatus ? { subStatus: query.subStatus } : {}),
              ...(query?.dispatchStatus ? { dispatchStatus: query.dispatchStatus } : {}),
            };

      const search = String(query?.search || "").trim();
      const searchIn = query?.searchIn || "bookingId";

      if (search) {
        const regex = { $regex: search, $options: "i" };

        if (searchIn === "passenger") {
          filter.$or = [{ "passenger.firstName": regex }, { "passenger.lastName": regex }, { "passenger.email": regex }, { "passenger.phoneNo": regex }];
        } else if (searchIn === "location") {
          filter.$or = [{ "flight.airport.name": regex }, { "flight.airport.code": regex }, { "flight.airport.city": regex }];
        } else {
          filter.$or = [{ bookingId: regex }, { "passenger.firstName": regex }, { "passenger.lastName": regex }];
        }
      }

      delete query.search;
      delete query.searchIn;

      return {
        filter,
        pagination: "numeric",
        sort: { createdAt: -1 },
        ignoreQueryKeys: ["status", "subStatus", "dispatchStatus"],
        populate: [
          { from: "users", path: "user", select: "firstName lastName img_url email" },
          { from: "concierges", path: "concierge", select: "firstName lastName img_url email phoneNo" },
          { from: "concierges", path: "backupConcierge", select: "firstName lastName img_url email phoneNo" },
        ],
        select: "bookingId user concierge backupConcierge backupConciergeReason passenger flight status subStatus dispatchStatus serviceType reservationType priority price payment financials extras selectedAddOns pickupLocation dropOffLocation assignment createdAt updatedAt tracking isFlagged flagReason",
      };
    })
  );

  router.patch("/:id/dispatch-status", verifyJWTToken, roleCheck(["CONCIERGE", "SUPER_ADMIN"]), updateDispatchStatus);
  router.patch("/:id/status", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), updateBookingStatus);
  router.patch("/:id/payment-status", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), updateBookingPaymentStatus);
  router.post("/:id/send-receipt", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), sendPaymentReceipt);

  router.get(
    "/cancellation-requests",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN"]),
    parseRequest("query", numericPaginationSchema),
    getAll(Model, {
      filter: { "cancellation.requested": true },
      sort: { "cancellation.requestedAt": -1 },
      select: "bookingId passenger flight price serviceType subStatus status cancellation",
      pagination: "numeric",
    })
  );

  router.post("/:id/cancellation/accept", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), acceptCancellationRequest);
  router.post("/:id/cancellation/reject", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), rejectCancellationRequest);

  /** Concierge Flow */
  router.get("/concierge-stats", verifyJWTToken, roleCheck(["CONCIERGE"]), getConciergeAssignmentStats);
  router.get("/concierge/assignments", verifyJWTToken, roleCheck(["CONCIERGE"]), getConciergeAssignments);
  router.get("/concierge/assignments/:id", verifyJWTToken, roleCheck(["CONCIERGE"]), getConciergeAssignmentById);
  router.get("/concierge/assignments/:id/tracking", verifyJWTToken, roleCheck(["CONCIERGE"]), getConciergeAssignmentTracking);
  router.patch("/:id/tracking/location", verifyJWTToken, roleCheck(["CONCIERGE"]), updateConciergeLocation);
  router.patch("/:id/tracking/toggle", verifyJWTToken, roleCheck(["CUSTOMER", "CONCIERGE"]), toggleLocationSharing);
  router.patch("/:id/assignment/status", verifyJWTToken, roleCheck(["CONCIERGE", "SUPER_ADMIN"]), updateConciergeAssignmentStatus);
  router.post("/:id/assignment/accept", verifyJWTToken, roleCheck(["CONCIERGE"]), assignmentAction("accept"));
  router.post("/:id/assignment/reject", verifyJWTToken, roleCheck(["CONCIERGE"]), assignmentAction("reject"));
  router.post("/:id/assignment/start", verifyJWTToken, roleCheck(["CONCIERGE"]), assignmentAction("start"));
  router.post("/:id/assignment/cancel", verifyJWTToken, roleCheck(["CONCIERGE"]), cancelAssignment);
  router.patch("/:id/assignment/flag", verifyJWTToken, roleCheck(["CONCIERGE", "SUPER_ADMIN"]), flagAssignment);
  router.post("/:id/report", verifyJWTToken, roleCheck(["CUSTOMER", "CONCIERGE"]), reportIssue);

  return router;
};
