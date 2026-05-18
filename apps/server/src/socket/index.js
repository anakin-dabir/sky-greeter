import "../config/env.config.js";
import { Server } from "socket.io";
import { loadRedisAdapter } from "./adapters/redis.adapter.js";
import { getAllowedOrigins } from "../config/index.js";
import { registerCallHandlers, registerChatHandlers, registerLocationHandlers } from "./handlers/index.js";
import { socketAuth } from "./middleware/auth.middleware.js";
import { SOCKET, SOCKET_EVENTS } from "../../../../packages/config/index.js";
import { disconnect, joinPrivateRoom } from "./utils/index.js";

/**
 * @type {import("socket.io").Server}
 */
export let ioInstance = null;

export const initSocket = async server => {
  const io = new Server(server, {
    cors: { origin: getAllowedOrigins(), credentials: true },
    transports: ["websocket", "polling"],
    path: SOCKET.SOCKET_PATH,
  });

  if (!__DEV__) await loadRedisAdapter(io);
  io.use(socketAuth);

  io.on(SOCKET_EVENTS.CONNECTION, socket => {
    joinPrivateRoom(socket);
    registerChatHandlers(io, socket);
    registerCallHandlers(io, socket);
    registerLocationHandlers(io, socket);

    socket.on(SOCKET_EVENTS.DISCONNECT, disconnect(socket));
  });

  ioInstance = io;
};

/**
 * Returns the initialized Socket.IO server instance.
 *
 * @returns {import("socket.io").Server} The active Socket.IO server instance.
 * @throws {Error} If Socket.IO has not been initialized yet.
 */
export const io = () => {
  if (!ioInstance) throw new Error("Socket.IO not initialized yet!");
  return ioInstance;
};
