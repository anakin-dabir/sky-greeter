import { Coords } from "@/types";
import { useMemo } from "react";
import { useImage } from "expo-image";
import { GoogleMapsMarker } from "expo-maps/build/google/GoogleMaps.types";
import UserPin from "@/assets/map/user.png";
import ConciergePin from "@/assets/map/concierge.png";
import DestinationPin from "@/assets/map/destination.png";

type Icons = { userIcon: any; conciergeIcon: any; destinationIcon: any };

interface Props {
  conciergeCoords: Coords;
  userCoords?: Coords;
  destinationCoords?: Coords;
  destinationTitle?: string;
  conciergeTitle?: string;
  userTitle?: string;
}

const USER_ANCHOR = { x: 0.5, y: 0.5 };

export const useMapMarkers = ({
  conciergeCoords,
  userCoords,
  destinationCoords,
  destinationTitle,
  conciergeTitle,
  userTitle,
  isReady,
  icons,
}: Props & { icons: Icons; isReady: boolean }) => {
  const destinationMarker = useMemo(() => {
    if (!isReady || !destinationCoords) return null;
    return {
      id: "destination",
      coordinates: destinationCoords,
      title: destinationTitle || "Destination",
      icon: icons.destinationIcon,
    };
  }, [isReady, icons.destinationIcon, destinationCoords?.latitude, destinationCoords?.longitude, destinationTitle]);

  const conciergeMarker = useMemo(() => {
    if (!isReady || !conciergeCoords) return null;
    return {
      id: "concierge-pos",
      coordinates: conciergeCoords,
      title: conciergeTitle || "Concierge",
      icon: icons.conciergeIcon,
    };
  }, [isReady, icons.conciergeIcon, conciergeCoords?.latitude, conciergeCoords?.longitude, conciergeTitle]);

  const userMarker = useMemo(() => {
    if (!isReady || !userCoords) return null;
    return {
      id: "user-pos",
      coordinates: userCoords,
      title: userTitle || "User",
      icon: icons.userIcon,
      anchor: USER_ANCHOR,
    };
  }, [isReady, icons.userIcon, userCoords?.latitude, userCoords?.longitude, userTitle]);

  return useMemo(
    () => [destinationMarker, conciergeMarker, userMarker].filter(Boolean),
    [destinationMarker, conciergeMarker, userMarker]
  ) as GoogleMapsMarker[];
};

export const useMapIcons = () => {
  const pinStyles = useMemo(() => ({ maxHeight: 100, maxWidth: 100 }), []);

  const userIcon = useImage(UserPin, pinStyles);
  const conciergeIcon = useImage(ConciergePin, pinStyles);
  const destinationIcon = useImage(DestinationPin, pinStyles);

  const isReady = !!userIcon && !!conciergeIcon && !!destinationIcon;

  return {
    icons: { userIcon, conciergeIcon, destinationIcon },
    isReady,
  };
};
