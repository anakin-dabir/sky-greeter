import { AppError } from "../response/index.js";

/**
 * @param {import("../types/routes.js").Roles[]} accessRoles
 */
export function roleCheck(accessRoles = []) {
  return function (req, res, next) {
    const user = req.user;

    if (!user) throw new AppError("Unauthorized: Invalid Session", 403);
    if (!accessRoles.includes(user.role)) throw new AppError("Access Denied: Insufficient Permissions", 460);

    next();
  };
}
