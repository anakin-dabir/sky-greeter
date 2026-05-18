import express from "express";
import { createInternalUser, updateInternalUser, resendInvite, deleteInternalUser, getConcierges } from "./users.controller.js";
import { verifyJWTToken, roleCheck, parseRequest } from "../../middleware/index.js";
import { getAdminUsersSchema } from "../../common/validators/auth.validators.js";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const userRouter = (router, Model) => {
  router.post("/", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), createInternalUser);
  router.patch("/:id", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), updateInternalUser);
  router.post("/:id/resend-invite", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), resendInvite);
  router.delete("/:id", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), deleteInternalUser);

  router.get(
    "/concierges",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN"]),
    parseRequest("query", getAdminUsersSchema),
    getConcierges
  );
  return router;
};
