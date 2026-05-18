import { useEffect, useRef } from "react";
import { useSocketListeners } from "@ui/socket/hooks/useSocketListeners";
import { useAppDispatch, useAppSelector } from "../redux";
import { updateOtherUserLocation } from "@/store/slices/geo.slice";
import { SOCKET_EVENTS } from "@config/events/socket.events";
import { socket } from "@ui/socket/hooks/useSocketInit";

export const useLocationSocket = (bookingId: string | undefined) => {
  const myUserId = useAppSelector(state => state.auth.user._id);
  const { liveCoords: myLiveCoords } = useAppSelector(state => state.geo);
  const dispatch = useAppDispatch();
  const lastEmitTime = useRef(0);
  const EMIT_THROTTLE = 2000;

  useSocketListeners({
    [SOCKET_EVENTS.PARTNER_LOCATION_UPDATED]: (socket, { coords, userId }) => {
      if (userId === myUserId) return;
      if (bookingId) {
        dispatch(updateOtherUserLocation({ bookingId, coords }));
      }
    },
  });

  useEffect(() => {
    if (!bookingId || !socket) return;
    socket.emit(SOCKET_EVENTS.JOIN_BOOKING_MAP, { bookingId });
    return () => {
      socket.emit(SOCKET_EVENTS.LEAVE_BOOKING_MAP, { bookingId });
    };
  }, [bookingId]);

  useEffect(() => {
    if (!socket || !bookingId || !myLiveCoords) return;

    const now = Date.now();
    if (now - lastEmitTime.current > EMIT_THROTTLE) {
      lastEmitTime.current = now;
      socket.emit(SOCKET_EVENTS.UPDATE_MY_LOCATION, {
        bookingId,
        coords: {
          latitude: myLiveCoords.latitude,
          longitude: myLiveCoords.longitude,
        },
      });
    }
  }, [myLiveCoords?.latitude, myLiveCoords?.longitude, bookingId]);
};
