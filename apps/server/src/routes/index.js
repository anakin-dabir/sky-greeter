// @ts-check

import { Types } from "mongoose";
import { bookingQuerySchema, enforcedEmptySchema, getAdminUsersSchema, notificationQuerySchema } from "../common/validators/index.js";
import { parseRequest } from "../middleware/index.js";
import {
  AnalyticsModel,
  AdminModel,
  BookingModel,
  ConciergeModel,
  ConversationModel,
  NotificationModel,
  PayoutModel,
  PricingModel,
  ServiceModel,
  SessionModel,
  UserModel,
  WalletModel,
} from "../models/index.js";
import {
  analyticsRouter,
  authRouter,
  bookingRouter,
  callRouter,
  chatRouter,
  mapRouter,
  notificationRouter,
  payoutRouter,
  profileRouter,
  serviceRouter,
  sessionRouter,
  userRouter,
  walletRouter,
  conciergeApplicationRouter,
  partnerApplicationRouter,
  stripeRouter,
  pricingRouter,
  adminRouter,
} from "../modules/index.js";
import { defineFactoryOptions } from "./utils/index.js";
import { ADMIN_ROLES, BOOKING_STATUSES } from "@worldwidegreeter/config";
import { addActiveSessionField, lookupUserAnalytics, getAssignedConcierge } from "../pipelines/index.js";
import { jobRouter } from "../modules/job/job.routes.js";
import { jobApplicationRouter } from "../modules/job-application/jobApplication.routes.js";
import { JobModel } from "../modules/job/job.model.js";
import { JobApplicationModel } from "../modules/job-application/jobApplication.model.js";
import { blogRouter } from "../modules/blog/blog.route.js";
import { BlogPostModel } from "../models/blogPost.model.js";

/** @type {import('../types/routes.js').RouteConfig[]} */
const routes = [
  {
    version: "v1",
    path: "auth",
    model: UserModel,
    customRouter: authRouter,
  },
  {
    version: "v1",
    path: "booking",
    model: BookingModel,
    customRouter: bookingRouter,
    controllers: {
      getAll: {
        enabled: true,
        verifyToken: true,
        customMiddlewares: [parseRequest("query", bookingQuerySchema, { injectCurrUserIdAs: { CUSTOMER: "participants", CONCIERGE: "participants" } })],
        accessRoles: ["CUSTOMER", "SUPER_ADMIN", "CONCIERGE"],
        factoryOptions: defineFactoryOptions("getAll", {
          default: {
            sort: { createdAt: -1 },
            pagination: "numeric",
          },
          /** @ts-ignore */
          ADMIN: (_, queryParams = {}) => {
            const filter = {};
            if (queryParams.status === BOOKING_STATUSES.PENDING) {
              delete queryParams.status;
              filter.status = {
                $in: [BOOKING_STATUSES.ADMIN_REVIEW, BOOKING_STATUSES.PENDING],
              };
            } else if (!queryParams.status) {
              filter.status = {
                $in: [
                  BOOKING_STATUSES.ADMIN_REVIEW,
                  BOOKING_STATUSES.PENDING,
                  BOOKING_STATUSES.ACTIVE,
                  BOOKING_STATUSES.CANCELLED,
                  BOOKING_STATUSES.COMPLETED,
                ],
              };
            }
            if (queryParams.search) {
              const regex = { $regex: queryParams.search, $options: "i" };
              filter.$or = [{ bookingId: regex }, { "passenger.firstName": regex }, { "passenger.lastName": regex }];
              delete queryParams.search;
            }
            return {
              filter,
              populate: [{ from: "users", path: "user", select: "firstName lastName img_url" }],
              $customPipeline: getAssignedConcierge,
              select:
                "bookingId serviceType flight subStatus status cancellation.requested passenger.firstName passenger.lastName passenger.email passenger.phoneNo price payment.id payment.note payment.amountPaid payment.status concierge dispatchStatus user createdAt",
            };
          },
          CUSTOMER: (_, queryParams = {}) => {
            const filter = {};
            const options = {
              populate: { from: "concierges", path: "concierge", select: "firstName lastName img_url" },
              select: "bookingId serviceType price payment flight status subStatus cancellation.requested reviews concierge packageTier dispatchStatus assignment",
            };

            if (queryParams.search) {
              const regex = { $regex: queryParams.search, $options: "i" };
              filter.$or = [{ bookingId: regex }, { "flight.airport.name": regex }, { "flight.airport.code": regex }, { "flight.airline": regex }];
              delete queryParams.search;
            }

            // UI "Pending" includes newly paid bookings in admin-review plus true pending ones.
            if (queryParams?.status === BOOKING_STATUSES.PENDING) {
              delete queryParams.status;
              return {
                ...options,
                filter: {
                  ...(Object.keys(filter).length ? filter : {}),
                  status: { $in: [BOOKING_STATUSES.ADMIN_REVIEW, BOOKING_STATUSES.PENDING] },
                },
              };
            }

            return {
              ...options,
              ...(Object.keys(filter).length ? { filter } : {}),
            };
          },
          CONCIERGE: {
            populate: { from: "users", path: "user", select: "firstName lastName img_url" },
            select: "bookingId serviceType reservationType priority flight.dateTime flight.airport flight.airline flight.flightNo extras dispatchStatus packageTier selectedAddOns financials.conciergeEarnings passenger.firstName passenger.lastName passenger.email passenger.phoneNo passenger.note passenger.specialServices coordination status subStatus user price reviews assignment createdAt updatedAt",
          },
        }),
      },
      getOne: {
        enabled: true,
        verifyToken: true,
        accessRoles: ["CUSTOMER", "SUPER_ADMIN", "CONCIERGE"],
        factoryOptions: {
          populateOptions: [
            { path: "concierge", select: "firstName lastName img_url email phoneNo" },
            { path: "user", select: "firstName lastName img_url email phoneNo" },
          ],
        },
      },
    },
  },
  {
    version: "v1",
    path: "profile",
    model: UserModel,
    customRouter: profileRouter,
    controllers: {
      getAll: {
        enabled: true,
        accessRoles: ["SUPER_ADMIN"],
        verifyToken: true,
        factoryOptions: defineFactoryOptions("getAll", {
          default: {
            pagination: "numeric",
            sort: { createdAt: -1 },
            $customPipeline: lookupUserAnalytics,
            select: "firstName lastName email phoneNo createdAt profile.specialRequest img_url analytics.count analytics.rating analytics.spent",
          },
        }),
      },
      getOne: {
        enabled: true,
        accessRoles: ["SUPER_ADMIN"],
        verifyToken: true,
      },
    },
  },
  {
    version: "v1",
    path: "payout",
    model: PayoutModel,
    customRouter: payoutRouter,
  },
  {
    version: "v1",
    path: "service",
    model: ServiceModel,
    customRouter: serviceRouter,
  },

  {
    version: "v1",
    path: "notification",
    model: NotificationModel,
    customRouter: notificationRouter,
    controllers: {
      getAll: {
        enabled: true,
        verifyToken: true,
        customMiddlewares: [parseRequest("query", notificationQuerySchema)],
        factoryOptions: (user, queryParams = {}) => {
          const scopedUserId = Types.ObjectId.isValid(String(user?._id)) ? new Types.ObjectId(String(user._id)) : undefined;
          const lastReadAt = queryParams.lastReadAt ? new Date(queryParams.lastReadAt) : new Date(0);
          const status = queryParams.status;

          delete queryParams.status;
          delete queryParams.lastReadAt;

          let filter = scopedUserId ? { user: { $in: [scopedUserId, String(user?._id)] } } : {};
          if (status === "unread") filter = { ...filter, read: { $ne: true }, createdAt: { $gt: lastReadAt } };
          else if (status === "read") filter = { ...filter, $or: [{ read: true }, { createdAt: { $lte: lastReadAt } }] };

          return {
            pagination: "cursor",
            sort: { createdAt: -1 },
            filter,
            ignoreQueryKeys: ["status", "lastReadAt", "user"],
          };
        },
      },
    },
  },
  {
    version: "v1",
    path: "sessions",
    model: SessionModel,
    customRouter: sessionRouter,
    controllers: {
      getAll: {
        enabled: true,
        verifyToken: true,
        customMiddlewares: [parseRequest("query", enforcedEmptySchema, { injectCurrUserIdAs: "user" })],
        factoryOptions: (_, sessionId) => ({
          filter: {
            exp: { $gt: Math.floor(Date.now() / 1000) },
          },
          $customPipeline: addActiveSessionField(sessionId),
          select: { user: 0 },
        }),
      },
    },
  },
  {
    version: "v1",
    path: "wallet",
    model: WalletModel,
    customRouter: walletRouter,
  },
  {
    version: "v1",
    path: "admin/users",
    model: AdminModel,
    customRouter: userRouter,
    controllers: {
      getAll: {
        enabled: true,
        verifyToken: true,
        accessRoles: ["SUPER_ADMIN"],
        customMiddlewares: [parseRequest("query", getAdminUsersSchema)],
        factoryOptions: defineFactoryOptions("getAll", {
          default: {
            pagination: "numeric",
            sort: { createdAt: -1 },
            select: "firstName lastName email role phoneNo createdAt address.city address.country address.address profile.bio",
          },
        }),
      },
    },
  },
  {
    version: "v1",
    path: "admin",
    model: AdminModel,
    customRouter: adminRouter,
  },
  {
    version: "v1",
    path: "analytics",
    model: AnalyticsModel,
    customRouter: analyticsRouter,
  },
  {
    version: "v1",
    path: "concierge-applications",
    model: ConciergeModel, // not used directly by this router, but preserves typing expectations
    customRouter: conciergeApplicationRouter,
  },
  {
    version: "v1",
    path: "chat",
    model: ConversationModel,
    customRouter: chatRouter,
  },
  {
    version: "v1",
    path: "map",
    customRouter: mapRouter,
  },
  {
    version: "v1",
    path: "partner-applications",
    model: null, // not used, router-only
    customRouter: partnerApplicationRouter,
  },
  {
    version: "v1",
    path: "jobs",
    model: JobModel,
    customRouter: jobRouter,
  },
  {
    version: "v1",
    path: "blog",
    model: BlogPostModel,
    customRouter: blogRouter,
  },
  {
    version: "v1",
    path: "job-applications",
    model: JobApplicationModel,
    customRouter: jobApplicationRouter,
  },
  {
    version: "v1",
    path: "call",
    customRouter: callRouter,
  },
  {
    version: "v1",
    path: "stripe",
    customRouter: stripeRouter,
  },
  {
    version: "v1",
    path: "pricing",
    model: PricingModel,
    customRouter: pricingRouter,
  },
];

export default routes;
