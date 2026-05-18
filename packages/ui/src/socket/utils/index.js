import { socket } from "../hooks/useSocketInit";

/**
 * Emit a generic event to the server.
 *
 * @param {string} event - The event name.
 * @param {any} payload - The data to send.
 */
export const emit = (event, payload) => {
  if (!socket.connected) {
    console.warn("[socket] emit() called before socket connected:", event);
    return;
  }
  socket.emit(event, payload);
};

/**
 * Emit a socket event with acknowledgement support.
 *
 * @template T
 * @param {string} event - Event name
 * @param {any} payload - Payload to send
 * @param {(data: T | null) => void} [callback] - Optional callback receiving only data
 * @returns {Promise<T | null>} - Data or null if error
 */
export const emitAck = (event, payload, callback) => {
  return new Promise(resolve => {
    if (!socket.connected) {
      console.warn("[socket] emitAckV2() called before socket connected:", event);
      callback?.(null);
      resolve(null);
      return;
    }

    socket.emit(event, payload, response => {
      if (!response?.error) {
        const data = response?.data;
        callback?.(data);
        resolve(data);
        return;
      }

      callback?.(null);
      resolve(null);
    });
  });
};
