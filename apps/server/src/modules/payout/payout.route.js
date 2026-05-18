import { getAll } from "../../factory/index.js";
import { roleCheck } from "../../middleware/roleCheck.js";
import { parseRequest, verifyJWTToken } from "../../middleware/index.js";
import {
  acceptPayoutRequest,
  createPayoutMethod,
  deletePayoutMethod,
  getPayoutById,
  getPayoutMethods,
  rejectPayoutRequest,
  requestPayout,
  setDefaultPayoutMethod,
} from "./payout.controller.js";
import { getPayoutRequestsSchema } from "../../common/validators/index.js";
import { defineFactoryOptions } from "../../routes/utils/defineFactoryOptions.js";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const payoutRouter = (router, Model) => {
  router.get("/methods", verifyJWTToken, roleCheck(["CONCIERGE"]), getPayoutMethods);
  router.post("/methods", verifyJWTToken, roleCheck(["CONCIERGE"]), createPayoutMethod);
  router.patch("/methods/:id/default", verifyJWTToken, roleCheck(["CONCIERGE"]), setDefaultPayoutMethod);
  router.delete("/methods/:id", verifyJWTToken, roleCheck(["CONCIERGE"]), deletePayoutMethod);

  router.get(
    "/requests",
    verifyJWTToken,
    roleCheck(["CONCIERGE", "SUPER_ADMIN"]),
    parseRequest("query", getPayoutRequestsSchema, { injectCurrUserIdAs: { CONCIERGE: "user" } }),
    getAll(
      Model,
      defineFactoryOptions("getAll", {
        default: {
          pagination: "cursor",
          sort: { createdAt: -1 },
        },
        ADMIN: {
          populate: {
            from: "concierges",
            path: "user",
            select: "firstName lastName img_url email phoneNo",
          },
        },
      })
    )
  );

  router.get(
    "/:id",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN"]),
    getPayoutById
  );

  router.post("/request", verifyJWTToken, roleCheck(["CONCIERGE"]), requestPayout);
  router.patch("/:id/reject", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), rejectPayoutRequest);
  router.patch("/:id/accept", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), acceptPayoutRequest);

  return router;
};
