import { verifyJWTToken, roleCheck } from "../../middleware/index.js";
import * as Ctrl from "./stripe.controller.js";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const stripeRouter = router => {
  router.use([verifyJWTToken, roleCheck(["SUPER_ADMIN"])]);
  router.get("/status", Ctrl.getStatus);
  return router;
};
