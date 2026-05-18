import {
  customerBookingsQuerySchema,
  customerIdParamSchema,
  customerModerationActionBodySchema,
  customerProfilesQuerySchema,
  getConciergesToAssignQuerySchema,
} from "../../common/validators/index.js";
import { getAll } from "../../factory/index.js";
import { parseRequest } from "../../middleware/parseRequest.js";
import { roleCheck } from "../../middleware/roleCheck.js";
import { verifyJWTToken } from "../../middleware/verifyToken.js";
import { lookupLatestCustomerBookingStatus, lookupLiveCustomerStats, lookupUserAnalytics } from "../../pipelines/user.pipelines.js";
import { uploadWithConfig } from "../../services/multer.js";
import { ConciergeModel } from "../../models/index.js";
import {
  flagCustomerAccount,
  getConciergeJobs,
  getConciergePayments,
  getConciergeProfile,
  getConciergeReviews,
  getCustomerBookingHistory,
  getCustomerKyc,
  getCustomerLastBooking,
  getVerificationOverview,
  removeCustomerAccount,
  suspendCustomerAccount,
  updateProfile,
} from "./profile.controller.js";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const profileRouter = (router, Model) => {
  router.patch(
    "/",
    verifyJWTToken,
    roleCheck(["CUSTOMER", "CONCIERGE", "SUPER_ADMIN"]),
    uploadWithConfig({
      img_url: {
        folder: "images",
        types: ["JPG", "PNG", "WEBP"],
        maxCount: 1,
      },
    }),
    updateProfile
  );

  router.get(
    "/verification",
    verifyJWTToken,
    roleCheck(["CUSTOMER", "CONCIERGE", "SUPER_ADMIN"]),
    getVerificationOverview
  );

  router.get(
    "/customers",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN"]),
    parseRequest("query", customerProfilesQuerySchema),
    getAll(Model, (_user, _sessionId, query = {}) => {
      const filter = {};
      const search = String(query?.search || "").trim();
      const userId = query?.userId;

      if (search) {
        const regex = { $regex: search, $options: "i" };
        filter.$or = [{ firstName: regex }, { lastName: regex }, { email: regex }, { phoneNo: regex }, { "address.city": regex }];
      }
      if (userId) {
        filter._id = userId;
      }

      delete query.search;
      delete query.userId;

      return {
        pagination: "numeric",
        filter,
        sort: { createdAt: -1 },
        $customPipeline: [...lookupLiveCustomerStats, ...lookupLatestCustomerBookingStatus],
        select: "firstName lastName email phoneNo img_url address.city address.country address.address createdAt updatedAt analytics.count analytics.rating analytics.spent status",
      };
    })
  );

  router.get(
    "/getConciergesToAssign",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN"]),
    parseRequest("query", getConciergesToAssignQuerySchema),
    getAll(ConciergeModel, {
      pagination: "numeric",
      $customPipeline: lookupUserAnalytics,
      select: "firstName lastName email phoneNo img_url address.address address.city createdAt analytics.count analytics.rating analytics.earnings stats.totalJobs stats.activeJobs",
    })
  );

  router.get(
    "/concierges/:id",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN", "ADMIN"]),
    getConciergeProfile
  );

  router.get(
    "/concierges/:id/jobs",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN", "ADMIN"]),
    getConciergeJobs
  );

  router.get(
    "/concierges/:id/reviews",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN", "ADMIN"]),
    getConciergeReviews
  );

  router.get(
    "/concierges/:id/payments",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN"]),
    getConciergePayments
  );

  router.get(
    "/customers/:id/bookings",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN"]),
    parseRequest("params", customerIdParamSchema),
    parseRequest("query", customerBookingsQuerySchema),
    getCustomerBookingHistory
  );

  router.get(
    "/customers/:id/bookings/last",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN"]),
    parseRequest("params", customerIdParamSchema),
    getCustomerLastBooking
  );

  router.get(
    "/customers/:id/kyc",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN"]),
    parseRequest("params", customerIdParamSchema),
    getCustomerKyc
  );

  router.patch(
    "/customers/:id/flag",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN"]),
    parseRequest("params", customerIdParamSchema),
    parseRequest("body", customerModerationActionBodySchema),
    flagCustomerAccount
  );

  router.patch(
    "/customers/:id/suspend",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN"]),
    parseRequest("params", customerIdParamSchema),
    parseRequest("body", customerModerationActionBodySchema),
    suspendCustomerAccount
  );

  router.delete(
    "/customers/:id/remove",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN"]),
    parseRequest("params", customerIdParamSchema),
    removeCustomerAccount
  );

  return router;
};
