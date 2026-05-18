import {
  applyConcierge,
  getConciergeApplications,
  approveConciergeApplication,
  rejectConciergeApplication,
} from "./conciergeApplication.controller.js";

import { verifyJWTToken, roleCheck } from "../../middleware/index.js";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const conciergeApplicationRouter = (router, Model) => {

  // POST /api/v1/concierge-applications/apply
  router.post(
    "/apply",
    applyConcierge
  );

  // GET /api/v1/concierge-applications
  router.get(
    "/",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN"]),
    getConciergeApplications
  );

  // PATCH /api/v1/concierge-applications/:id/approve
  router.patch(
    "/:id/approve",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN"]),
    approveConciergeApplication
  );

  // PATCH /api/v1/concierge-applications/:id/reject
  router.patch(
    "/:id/reject",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN"]),
    rejectConciergeApplication
  );

  return router;
};
