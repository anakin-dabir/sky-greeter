import { LogsModel } from "../../models/index.js";
import { LOG_EVENTS } from "../../config/logs.config.js";

/**
 * @param {string | import("mongoose").ObjectId} user
 * @param {keyof typeof LOG_EVENTS} event
 * @param {import("express").Request} req
 * @param {object} data
 */
export async function createLog(user, event, req, data) {
  await LogsModel.create({
    user,
    event: LOG_EVENTS[event],
    meta: {
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      method: req?.method,
      url: req?.originalUrl,
    },
    data,
    createdAt: new Date(),
  });
}
