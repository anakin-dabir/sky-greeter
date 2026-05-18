import { io } from "../index.js";
import { logger } from "../../utils/index.js";
import { ADMIN_ROOM_ID, SOCKET_EVENTS, SOCKET_ROOM } from "@worldwidegreeter/config";

/**
 * Emits a cache invalidation signal (CACHE_INVALIDATE) to relevant users and/or the Admin broadcast room.
 * This signals connected RTK Query clients to refetch the specified resource.
 *
 * @param {object} params - The parameters for the cache invalidation event.
 * @param {import('./resource-types.js').ResourceType} params.resourceType - The type of resource updated (e.g., 'Bookings', 'Users'). This matches the RTK Query tag.
 * @param {string} params.resourceId - The unique ID of the resource (e.g., bookingId, userId).
 * @param {Array<string>} [params.userIdsToNotify=[]] - List of specific user IDs whose private rooms should receive the signal.
 * @param {boolean} [params.includeAdmins=false] - If true, the signal is sent to the general Admin broadcast room.
 * @returns {void}
 */
export const emitCacheInvalidation = ({ resourceType, resourceId, userIdsToNotify = [], includeAdmins = false }) => {
  if (!resourceType || !resourceId) {
    logger.error("Invalid resource type or ID provided...");
    return;
  }

  // Payload structure matches the RTK Query invalidation tag { type: 'Bookings', id: 'xyz' }
  const payload = { type: resourceType, id: resourceId };

  try {
    const ioInstance = io();

    // 1. Notify specific users (e.g., customer, concierge)
    userIdsToNotify.forEach(userId => {
      // Assuming SOCKET_ROOM(userId) returns the room name for a single user (e.g., 'user:123')
      ioInstance.to(SOCKET_ROOM(userId)).emit(SOCKET_EVENTS.CACHE_INVALIDATE, payload);
    });

    // 2. Notify ALL active Admins (if requested)
    if (includeAdmins) {
      // Assuming ADMIN_ROOM_ID is a constant like 'admin-broadcast'
      ioInstance.to(ADMIN_ROOM_ID).emit(SOCKET_EVENTS.CACHE_INVALIDATE, payload);
      logger.log(`Signal sent to Admin Broadcast Room: ${ADMIN_ROOM_ID}`);
    }
  } catch (err) {
    logger.error("Failed to emit cache invalidation signal:", err);
  }
};
