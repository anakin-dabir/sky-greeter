import { verifyJWTToken, roleCheck } from "../../middleware/index.js";
import { getDashboardAnalytics, getLeaderboards, getYearlyAnalytics } from "./analytics.controller.js";
import { getDashboardOverview } from "./overview.controller.js";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const analyticsRouter = (router, Model) => {
  router.get("/overview", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), getDashboardOverview);
  router.get("/kpis", verifyJWTToken, getDashboardAnalytics);
  router.get("/charts", verifyJWTToken, getYearlyAnalytics);
  router.get("/leaderboard", verifyJWTToken, getLeaderboards);
  return router;
};
