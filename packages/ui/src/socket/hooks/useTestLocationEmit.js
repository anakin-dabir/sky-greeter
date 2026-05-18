import { useEffect } from "react";
import { useSocketListeners } from "./useSocketListeners";
import { emit as emitSocket } from "../utils/index";
import { SOCKET_EVENTS } from "../../../../config/src/events/socket.events";

const bookingId = "69368510f85ee4479ceda418";

export const useTestLocationEmit = () => {
  useSocketListeners({
    [SOCKET_EVENTS.PARTNER_LOCATION_UPDATED]: (socket, { coords, userId }) => {
      if (bookingId) {
        console.log({ userId, coords });
      }
    },
  });

  useEffect(() => {
    if (!bookingId) return;
    emitSocket(SOCKET_EVENTS.JOIN_BOOKING_MAP, { bookingId });

    return () => {
      emitSocket(SOCKET_EVENTS.LEAVE_BOOKING_MAP, { bookingId });
    };
  }, [bookingId]);

  const DESTINATION = { latitude: 31.5881, longitude: 74.3095 };

  const PATH = [
    { latitude: 31.575, longitude: 74.29 },
    { latitude: 31.579, longitude: 74.3 },
    { latitude: 31.583, longitude: 74.305 },
    { latitude: 31.5865, longitude: 74.308 },
    DESTINATION,
  ];

  useEffect(() => {
    if (!bookingId) return;

    let i = 0;

    const interval = setInterval(() => {
      const coords = PATH[i];

      emitSocket(SOCKET_EVENTS.UPDATE_MY_LOCATION, {
        bookingId,
        coords,
        ts: Date.now(),
      });

      i = Math.min(i + 1, PATH.length - 1);
    }, 2000);

    return () => clearInterval(interval);
  }, [bookingId]);
};
