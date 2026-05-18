import { verifyJWTToken } from "../../middleware/verifyToken.js";
import { getUnreadCount, markAllRead, markOneRead } from "./notification.controller.js";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const notificationRouter = (router, Model) => {
  router.get("/unread-count", verifyJWTToken, getUnreadCount);
  router.patch("/:id/read", verifyJWTToken, markOneRead);
  router.patch("/read-all", verifyJWTToken, markAllRead);

  return router;
};
