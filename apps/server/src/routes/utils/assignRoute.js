import { roleCheck, verifyJWTToken } from "../../middleware/index.js";

export function assignRoute(router, method, path, handler, verifyToken = false, accessRoles = [], customMiddlewares = []) {
  const composedMiddleware = [];

  if (verifyToken) composedMiddleware.push(verifyJWTToken);
  if (accessRoles.length) composedMiddleware.push(roleCheck(accessRoles));
  if (customMiddlewares.length) composedMiddleware.push(...customMiddlewares);

  router[method](path, ...composedMiddleware, handler);
}
