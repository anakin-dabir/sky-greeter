// @ts-check

import { SOCKET_EVENTS, SOCKET_ROOM } from "@worldwidegreeter/config";
import { UserModel, NotificationModel } from "../../models/index.js";
import { io as socketIO } from "../../socket/index.js";
import { getFullName } from "../../../../../packages/ui/src/utils/getFullName.js";
import { messaging } from "../../services/index.js";

/**
 * @typedef {Partial<import("mongoose").InferSchemaType<typeof UserModel.schema>> & {_id: import("mongoose").ObjectId}} User
 * @typedef {Partial<import("mongoose").InferSchemaType<typeof NotificationModel.schema>> & {_id: import("mongoose").ObjectId}} Notification
 * @param {User} user
 * @param {Notification} notification
 */
export const dispatchNotification = async (user, notification) => {
  if (!user) throw new Error("dispatchNotification: user is required");

  const io = socketIO();
  if (!io) throw new Error("Socket.IO instance not available");

  const prefs = user?.notificationPreferences?.deliveryMethods || {
    realtime: true,
    email: false,
    push: true,
  };

  if (prefs.realtime) io.to(SOCKET_ROOM(user._id)).emit(SOCKET_EVENTS.NOTIFICATION, notification);
  if (prefs.push) await dispatchSystemNotification(user, notification);

  // FUTURE:
  // if (prefs.email) sendEmail(user.email, notification);
  // if (prefs.push) sendPush(user, notification);
};

export const dispatchSystemNotification = async (targetUser, notification) => {
  const payload = {
    type: "SYSTEM_NOTIFICATION",
    title: notification.title,
    body: notification.message,
    timestamp: Date.now().toString(),
  };

  await sendToDevice(targetUser, payload);
};

export const dispatchChatNotification = async (sender, targetUser, message) => {
  if (!isValidUser(targetUser)) return;

  const senderName = getFullName(sender);
  const conversationId = message.conversation?._id?.toString() || message.conversation.toString();
  const payload = {
    type: "CHAT_MESSAGE",
    conversationId,
    messageId: message._id.toString(),
    content: message.content,
    senderName,
    senderId: sender._id.toString(),
    senderAvatar: sender?.img_url,
    timestamp: Date.now().toString(),
  };

  const apnsConfig = {
    threadId: conversationId,
    alert: {
      title: senderName,
      body: message.content,
    },
  };

  await sendToDevice(targetUser, payload, apnsConfig);
};

export const dispatchCallNotification = async (caller, targetUser, roomId) => {
  const callerName = getFullName(caller);

  const payload = {
    type: "CALL_OFFER",
    roomId,
    caller: JSON.stringify(caller),
    callerName,
    timestamp: Date.now().toString(),
  };

  const apnsConfig = {
    alert: {
      title: "Incoming Call",
      body: `${callerName} is calling...`,
    },
    sound: "default",
  };

  await sendToDevice(targetUser, payload, apnsConfig);
};

/**
 *
 * @param {*} targetUser
 * @param {import("firebase-admin/lib/messaging/messaging-api.js").MulticastMessage["data"]} dataPayload
 * @param {import("firebase-admin/lib/messaging/messaging-api.js").MulticastMessage["apns"]["payload"]["aps"]} apnsConfig
 */
const sendToDevice = async (targetUser, dataPayload, apnsConfig = {}) => {
  if (!isValidUser(targetUser)) return;
  const tokens = getActiveTokens(targetUser);

  if (!tokens || !tokens.length) return;

  /** @type {import("firebase-admin/lib/messaging/messaging-api.js").MulticastMessage} */
  const message = {
    data: dataPayload,
    android: { priority: "high" },
    apns: {
      payload: {
        aps: {
          contentAvailable: true,
          ...apnsConfig,
        },
      },
      headers: { "apns-priority": "5" },
    },
    tokens: tokens,
  };

  try {
    const response = await messaging.sendEachForMulticast(message);
    console.log(`✅ Sent ${dataPayload.type}: Success ${response.successCount}, Failed ${response.failureCount}`);
  } catch (error) {
    console.error("❌ Firebase Send Error:", error);
  }
};

const isValidUser = user => {
  return user && user.notificationSubscriptions && user.notificationSubscriptions.mobile;
};

const getActiveTokens = user => {
  const now = Math.floor(Date.now() / 1000);
  return user.notificationSubscriptions.mobile
    .filter(sub => {
      return sub.exp > now;
    })
    .map(sub => sub.token);
};
