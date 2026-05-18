import { io } from "socket.io-client";
import { useEffect } from "react";
import { SOCKET } from "../../../../config";

export let socket = null;

/**
 * @param {string} url -
 * @param {string} [token] - Optional initial auth token
 * @returns {import("socket.io-client").Socket}
 */
export const initSocketSingleton = (url, token) => {
  if (socket) {
    if (token) {
      socket.auth = { token };
    }
    return socket;
  }

  socket = io(url, {
    path: SOCKET.SOCKET_PATH,
    transports: ["websocket"],
    autoConnect: false,
    withCredentials: true,
    auth: token ? { token } : {},
  });

  return socket;
};

/**
 * @param {string} url - The Backend URL
 * @param {string} token - The Auth Token
 * @param {Object} options
 * @param {boolean} [options.skip=false] - If true, disconnects/doesn't connect
 * @param {boolean} [options.persist=false] - If true, persists the socket connection
 */
export function useSocketInit(url, token, { skip = false, persist = false } = {}) {
  useEffect(() => {
    if (skip) return;

    const socket = initSocketSingleton(url, token);

    if (token) {
      socket.auth = { token };
    }

    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      if (!persist) {
        socket.disconnect();
      }
    };
  }, [token, skip, url]);
}
