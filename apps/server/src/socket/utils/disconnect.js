import { SOCKET_ROOM } from "@worldwidegreeter/config";
import { logger } from "../../utils/logger.js";

/**
 * @param {import("socket.io").Socket} socket
 * @returns {() => void}
 */
export const disconnect = socket => () => {
  const room = SOCKET_ROOM(socket.user._id);
  logger.log(`<${room}>:${socket.id} Left!`);
};
