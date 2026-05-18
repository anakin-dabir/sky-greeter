import { ADMIN_ROLES, ADMIN_ROOM_ID, SOCKET_ROOM } from "@worldwidegreeter/config";
import { logger } from "../../utils/logger.js";

/**
 *
 * @param {import("socket.io").Socket} socket
 */
export function joinPrivateRoom(socket) {
  /** @type {{_id: string; role: string}} */
  const user = socket.user;

  if (!user) {
    logger.error("joinPrivateRoom(): invalid user payload:", user._id);
    return;
  }

  const room = SOCKET_ROOM(user._id);
  if (!socket.rooms.has(room)) socket.join(room);
  logger.log(`${user.role}<${room}>:${socket.id} Joined!`);

  if (ADMIN_ROLES.includes(user.role)) {
    if (!socket.rooms.has(ADMIN_ROOM_ID)) socket.join(ADMIN_ROOM_ID);
    logger.log(`${user.role}:<${ADMIN_ROOM_ID}>:${socket.id} Joined!`);
  }
}
