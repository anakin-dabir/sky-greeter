// @ts-check

import { ADMIN_ROLES, USER_ROLES, NOTIFICATION_EVENTS } from "@worldwidegreeter/config";
import { NotificationModel } from "../../models/index.js";
import { Types } from "mongoose";
import { dispatchNotification } from "./notification.utils.js";
import {
  getAdminNotificationPrefs,
  getUserAndAdminNotificationPerfs,
  getUserAndConciergeNotificationPerfs,
  getUserNotificationPrefs,
} from "../profile/profile.services.js";
import { logger } from "../../utils/logger.js";

/**
 * @typedef {keyof typeof NOTIFICATION_EVENTS} NotificationEventKeys
 * @typedef {{key: NotificationEventKeys; data: *}} Payload
 */

/**
 *
 * @param {string} userId
 * @param {Payload} payload
 * @returns
 */
export const createNotification = (userId, payload) => {
  return NotificationModel.create({
    user: userId,
    ...buildNotification(payload),
  });
};

/**
 * @param {string} userId
 * @param {Payload} payload
 */
export const notifyUser = async (userId, payload) => {
  const notification = await createNotification(userId, payload);
  const userPerfs = await getUserNotificationPrefs(userId);
  await dispatchNotification(userPerfs, notification);
};

/**
 * @param {string} userId
 * @param {Payload} payload
 * @param {Payload} adminPayload
 */
export const notifyUserAndAdmins = async (userId, payload, adminPayload) => {
  const users = await getUserAndAdminNotificationPerfs(userId);
  if (!users.length) return;

  const { notifications, ops } = createBulkNotificationOp(users, role => (adminPayload && ADMIN_ROLES.includes(role) ? adminPayload : payload));
  await Promise.all([bulkWriteNotifications(ops), dispatchBatch(users, notifications)]);
};

/**
 * @param {Payload} payload
 */
export const notifyAdmins = async payload => {
  const admins = await getAdminNotificationPrefs();
  if (!admins.length) return;

  const { ops, notifications } = createBulkNotificationOp(admins, payload);
  await Promise.all([bulkWriteNotifications(ops), dispatchBatch(admins, notifications)]);
};

/**
 *
 * @param {string} userId
 * @param {string} conciergeId
 * @param {Payload} userPayload
 * @param {Payload} conciergePayload
 */
export const notifyUserAndConcierge = async (userId, conciergeId, userPayload, conciergePayload) => {
  if (userId && conciergeId) {
    const users = await getUserAndConciergeNotificationPerfs(userId, conciergeId);
    if (!users.length) return;

    const { notifications, ops } = createBulkNotificationOp(users, role =>
      conciergePayload && role === USER_ROLES.CONCIERGE ? conciergePayload : userPayload
    );

    await Promise.all([bulkWriteNotifications(ops), dispatchBatch(users, notifications)]);
  } else if (userId) {
    await notifyUser(userId, userPayload);
  }
};

/**
 * @typedef {keyof typeof USER_ROLES} Role
 * @typedef {(role: Role) => Object} PayloadSelector
 * @param {Array<Object>} users – list of user objects (must include _id)
 * @param {Object | PayloadSelector} payloadOrSelector – payload selector function or payload Object
 */
export const createBulkNotificationOp = (users, payloadOrSelector) => {
  const notifications = [];
  const ops = [];

  for (const user of users) {
    const finalPayload = typeof payloadOrSelector === "function" ? payloadOrSelector(user.role) : payloadOrSelector;

    const doc = {
      _id: new Types.ObjectId(),
      user: user._id,
      createdAt: new Date(),
      ...buildNotification(finalPayload),
    };

    notifications.push(doc);
    ops.push({ insertOne: { document: doc } });
  }

  return { notifications, ops };
};

export const bulkWriteNotifications = async ops => {
  if (ops.length) await NotificationModel.bulkWrite(ops, { ordered: false });
};

/** * @param {Payload} payload */
export const buildNotification = payload => {
  const event = NOTIFICATION_EVENTS[payload.key];
  return { ...event, data: payload.data };
};

const dispatchBatch = async (users, notifications) => {
  for (let i = 0; i < users.length; i++) {
    try {
      await dispatchNotification(users[i], notifications[i]);
    } catch (e) {
      logger.error(`Socket dispatch failed for user ${users[i]._id}`, e);
    }
  }
};
