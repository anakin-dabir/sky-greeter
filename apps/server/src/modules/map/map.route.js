import { verifyJWTToken } from "../../middleware/verifyToken.js";
import { routeRequest } from "./map.controller.js";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const mapRouter = router => {
  router.post("/calculate-route", verifyJWTToken, routeRequest);

  return router;
};
