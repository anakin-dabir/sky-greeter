import { roleCheck, verifyJWTToken } from "../../middleware/index.js";
import { getWallet } from "./wallet.controller.js";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const walletRouter = (router, Model) => {
  router.get("/", verifyJWTToken, roleCheck(["CONCIERGE"]), getWallet);
  return router;
};
