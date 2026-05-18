import { SOCKET_EVENTS } from "@worldwidegreeter/config";

const MAP_ROOM_PREFIX = "booking_map:";
const getMapRoom = bookingId => `${MAP_ROOM_PREFIX}${bookingId}`;

export const registerLocationHandlers = (io, socket) => {
  socket.on(SOCKET_EVENTS.JOIN_BOOKING_MAP, ({ bookingId }) => {
    const ROOM_ID = getMapRoom(bookingId);
    socket.join(ROOM_ID);
  });

  socket.on(SOCKET_EVENTS.UPDATE_MY_LOCATION, ({ bookingId, coords }) => {
    socket.to(getMapRoom(bookingId)).emit(SOCKET_EVENTS.PARTNER_LOCATION_UPDATED, {
      userId: socket.user._id,
      coords,
    });
  });

  socket.on(SOCKET_EVENTS.LEAVE_BOOKING_MAP, ({ bookingId }) => {
    socket.leave(getMapRoom(bookingId));
  });
};
