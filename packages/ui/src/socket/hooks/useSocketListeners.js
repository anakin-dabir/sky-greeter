import { useEffect } from "react";
import { socket } from "../hooks/useSocketInit";

/**
 * Registers multiple Socket.IO event listeners in a React-safe way.
 *
 * This hook attaches each event listener when the component mounts,
 * and automatically removes them when the component unmounts.
 *
 * Usage:
 * ```ts
 * useSocketListeners({
 *   "chat:message": (socket, message) => {
 *     console.log(message);
 *     socket.emit("chat:seen", message.id);
 *   },
 *   "user:online": (socket, user) => {
 *     console.log("User online:", user);
 *   }
 * });
 * ```
 *
 * @param {Record<string, (socket: import("socket.io-client").Socket, ...args: any[]) => void>} listeners
 * An object where:
 *  - keys are Socket.IO event names
 *  - values are handler functions invoked when the event fires.
 *
 * @param {*} [skip]
 *
 * Each handler receives:
 *  - `socket` — the global Socket.IO instance
 *  - `...args` — data passed from the server for that event
 *
 * @returns {void}
 */

export function useSocketListeners(listeners, skip) {
  useEffect(() => {
    if (!socket || skip) return;

    const handlers = Object.entries(listeners).map(([event, callback]) => {
      const handler = (...args) => callback(socket, ...args);
      socket.on(event, handler);
      return { event, handler };
    });

    return () => {
      handlers.forEach(({ event, handler }) => {
        socket.off(event, handler);
      });
    };
  }, [listeners, skip]);
}
