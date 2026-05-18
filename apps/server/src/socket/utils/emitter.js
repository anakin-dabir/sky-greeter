import { io } from "../index.js";

/**
 * Emit an event to a specific room.
 *
 * @param {string} room - Room identifier (e.g., "CUSTOMER:123").
 * @param {string} event - Event name.
 * @param {any} payload - Data to emit.
 */
export const emitToRoom = (room, event, payload) => {
  io().to(room).emit(event, payload);
};

/**
 * Emit an event to all clients.
 *
 * @param {string} event - Event name.
 * @param {any} payload - Data to broadcast.
 */
export const emitToAll = (event, payload) => {
  io().emit(event, payload);
};

/**
 * Emit an event to all clients EXCEPT the sender.
 *
 * @param {import("socket.io").Socket} socket - The originating client.
 * @param {string} event - Event name.
 * @param {any} payload - Data to broadcast.
 */
export const emitToAllExcept = (socket, event, payload) => {
  socket.broadcast.emit(event, payload);
};

/**
 * Emit an event to a specific user role room.
 *
 * Automatically resolves rooms like:
 *   CUSTOMER → CUSTOMER:<id>
 *   ADMIN → ADMIN:<id>
 *   CONCIERGE → CONCIERGE:<id>
 *
 * @param {string} role - Role name.
 * @param {string} userId - MongoDB ObjectId as string.
 * @param {string} event - Event name.
 * @param {any} payload - Data to emit.
 */
export const emitToUser = (role, userId, event, payload) => {
  const room = `${role}:${userId}`;
  io().to(room).emit(event, payload);
};

/**
 * Emit an event to multiple rooms at once.
 *
 * @param {string[]} rooms - Array of room names.
 * @param {string} event - The event name to emit.
 * @param {any} payload - The data to send.
 */
export const emitToRooms = (rooms, event, payload) => {
  if (!Array.isArray(rooms) || rooms.length === 0) return;

  io().to(rooms).emit(event, payload);
};
