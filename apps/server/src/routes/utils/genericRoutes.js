import express from "express";
import {
  createOne,
  getOne,
  updateOne,
  updateMany,
  deleteOne,
  deleteMany,
  softDeleteOne,
  restoreOne,
  countDocuments,
  aggregateData,
  getAll,
} from "../../factory/index.js";
import { assignRoute } from "./assignRoute.js";

export const createGenericRoutes = (Model, controllers = {}) => {
  const router = express.Router();

  const ROUTE_MAP = {
    create: { method: "post", path: "/", handler: createOne },
    getAll: { method: "get", path: "/", handler: getAll },
    getOne: { method: "get", path: "/:id", handler: getOne },
    update: { method: "patch", path: "/:id", handler: updateOne },
    updateMany: { method: "patch", path: "/bulk-update", handler: updateMany },
    delete: { method: "delete", path: "/:id", handler: deleteOne },
    deleteMany: { method: "delete", path: "/bulk-delete", handler: deleteMany },
    softDelete: { method: "patch", path: "/:id/soft-request", handler: softDeleteOne },
    restore: { method: "patch", path: "/:id/restore", handler: restoreOne },
    count: { method: "get", path: "/count", handler: countDocuments },
    aggregate: { method: "post", path: "/aggregate", handler: aggregateData },
  };

  for (const [key, config] of Object.entries(ROUTE_MAP)) {
    const controller = controllers[key];
    if (controller?.enabled) {
      const handlerFn = config.handler(Model, controller?.factoryOptions);
      assignRoute(router, config.method, config.path, handlerFn, controller?.verifyToken, controller?.accessRoles, controller?.customMiddlewares);
    }
  }

  return { router };
};
