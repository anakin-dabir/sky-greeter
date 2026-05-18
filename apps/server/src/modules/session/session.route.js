import { verifyJWTToken } from "../../middleware/index.js";
import { endAllSessions } from "./session.controller.js";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const sessionRouter = (router, Model) => {
  router.post("/end-all", verifyJWTToken, endAllSessions);
  return router;
};
