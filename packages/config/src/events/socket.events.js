export const SOCKET_EVENTS = {
  // Core Socket.IO lifecycle
  ERROR: "error",
  CONNECTION: "connection",
  DISCONNECT: "disconnect",
  DISCONNECTING: "disconnecting",

  // Presence System
  PRESENCE_HEARTBEAT: "presence:heartbeat",
  PRESENCE_UPDATE: "presence:update",

  // Notifications System
  NOTIFICATION: "notification:new",
  NOTIFICATION_SEND: "notification:send", // server → user
  NOTIFICATION_RECEIVE: "notification:receive", // client → UI
  NOTIFICATION_BROADCAST: "notification:broadcast", // global announcement (admin)

  // Chat / Messaging
  CHAT_MESSAGE_NEW: "chat:message:new",
  CHAT_TYPING: "chat:typing",
  JOIN_CHAT: "chat:join",
  CHAT_USER_IS_ACTIVE: "chat:user:isActive",
  LEAVE_CHAT: "chat:leave",
  USER_JOINED_CHAT: "chat:user:join",
  USER_LEFT_CHAT: "chat:user:left",
  CHAT_MARK_READ: "chat:read",

  // Call
  CALL_START: "call:start",
  CALL_ACCEPT: "call:accept",
  CALL_REJECT: "call:reject",
  CALL_SIGNAL: "call:signal",
  CALL_BUSY: "call:busy",
  CALL_END: "call:end",
  CALL_ENDED: "call:ended",
  CALL_ACCEPTED: "call:accepted",
  CALL_REJECTED: "call:rejected",
  CALL_INCOMING: "call:incoming",
  CALL_ROOM_JOIN: "call:join",
  CALL_PICKED_ELSEWHERE: "call:picked-somewhere-else",
  CALL_ERROR: "call:error",
  CALL_ANSWERED_ELSEWHERE: "call:answered",

  // System-level logs
  SYSTEM_ALERT: "system:alert",
  SYSTEM_LOG: "system:log",

  CACHE_INVALIDATE: "cache:invalidate",

  // Location
  JOIN_BOOKING_MAP: "join:booking_map",
  LEAVE_BOOKING_MAP: "leave:booking_map",
  UPDATE_MY_LOCATION: "location:update",
  PARTNER_LOCATION_UPDATED: "location:partner",
};

export const ADMIN_ROOM_ID = "ADMIN";
export const USER_ROOM_ID_KEY = "USER";
export const SOCKET_ROOM = userId => `${USER_ROOM_ID_KEY}:${userId}`;

export const SOCKET_USER_ROLES = {
  ADMIN: "ADMIN",
  CONCIERGE: id => `CONCIERGE:${id}`,
  CUSTOMER: id => `CUSTOMER:${id}`,
};

export const SOCKET_PAYLOAD_TYPES = {
  NOTIFICATION: "notification",
  MESSAGE: "message",
  PRESENCE: "presence",
};
