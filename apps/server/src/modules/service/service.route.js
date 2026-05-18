import { verifyJWTToken } from "../../middleware/index.js";
import { servicePrice } from "./service.controller.js";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const serviceRouter = (router, Model) => {
  router.get("/getPrice/:serviceType/:noOfAdults", verifyJWTToken, servicePrice);

  return router;
};
