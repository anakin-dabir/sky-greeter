import { Pressable, StyleSheet, View } from "react-native";
import { GoogleMaps } from "expo-maps";
import { GoogleMapsColorScheme } from "expo-maps/build/google/GoogleMaps.types";
import { useLocalSearchParams } from "expo-router";
import {
  useAppSelector,
  useLocationSocket,
  useMapCamera,
  useMapIcons,
  useMapMarkers,
  useMapPolylines,
  useMapRoute,
  useRole,
  useScreenHeader,
  useSmoothedCoords,
  useThrottledCoords,
} from "@/hooks";
import { OuterScreensHeader, AppText, Loader } from "@/components";
import { LocationManager } from "@/components/LocationManager";
import { Coords } from "@/types";
import { getFullName } from "@ui/utils/getFullName";

export default function MapScreen() {
  const { isConcierge } = useRole();
  const currentUser = useAppSelector(state => state.auth.user);
  let { bookingId, airport, otherUserDetails: _otherUser } = useLocalSearchParams<{ bookingId?: string; airport?: string; otherUserDetails?: string }>();
  const otherUserDetails = typeof _otherUser === "string" ? JSON.parse(_otherUser) : _otherUser;
  const destination = typeof airport === "string" ? JSON.parse(airport) : airport;
  const destinationCoords = { latitude: destination?.latitude, longitude: destination?.longitude } as Coords;

  const { cachedRoute, isBackgroundRefreshing, isInitialLoading, userCoords } = useMapRoute({ destination: destinationCoords, bookingId, skip: !isConcierge });

  useScreenHeader({
    header: (
      <OuterScreensHeader
        title="Flight Map Details"
        description={isBackgroundRefreshing ? "Updating route..." : isInitialLoading ? "Calculating path..." : "Live Navigation"}
        bottomContent={<LocationManager />}
      />
    ),
  });

  useLocationSocket(bookingId);
  const { otherUserLocation } = useAppSelector(state => state.geo);
  const otherUser = bookingId ? otherUserLocation[bookingId] : null;

  const smoothOtherUserCoords = useSmoothedCoords(otherUser?.coords);
  const otherUserMarkerCoords = useThrottledCoords(smoothOtherUserCoords, 10);

  const smoothUserCoords = useSmoothedCoords(userCoords);
  const userMarkerCoords = useThrottledCoords(smoothUserCoords, 10);

  const { followUser, mapRef, onCameraMove, recenter, mapReadySet, initialCamera } = useMapCamera({
    pointsToFrame: [destinationCoords, smoothUserCoords, smoothOtherUserCoords],
    fallbackCoords: userCoords,
  });

  // useRouteSimulator(__DEV__, { intervalMs: 1000, step: 1, jitterMeters: 1 });

  const { icons, isReady } = useMapIcons();
  const markers = useMapMarkers({
    destinationCoords,
    conciergeCoords: isConcierge ? userMarkerCoords : otherUserMarkerCoords,
    userCoords: isConcierge ? otherUserMarkerCoords : userMarkerCoords,
    icons,
    isReady,
    destinationTitle: destination?.name,
    userTitle: isConcierge ? getFullName(otherUserDetails) : getFullName(currentUser),
    conciergeTitle: isConcierge ? getFullName(currentUser) : getFullName(otherUserDetails),
  });
  const polylines = useMapPolylines(cachedRoute);

  if (isInitialLoading) return <Loader />;

  return (
    <View style={styles.container}>
      {!followUser && (
        <View style={styles.recenterBtnContainer} pointerEvents="box-none">
          <Pressable onPress={recenter} pointerEvents="auto">
            <AppText style={styles.recenterText}>Recenter</AppText>
          </Pressable>
        </View>
      )}

      <GoogleMaps.View
        ref={mapRef}
        style={styles.map}
        onMarkerClick={() => {}}
        onMapLoaded={() => mapReadySet(true)}
        onCameraMove={onCameraMove}
        onMapClick={onCameraMove}
        onMapLongClick={onCameraMove}
        onCircleClick={onCameraMove}
        onPOIClick={onCameraMove}
        onPolygonClick={onCameraMove}
        onPolylineClick={onCameraMove}
        cameraPosition={initialCamera}
        markers={markers}
        polylines={polylines}
        colorScheme={GoogleMapsColorScheme.LIGHT}
        properties={{ isMyLocationEnabled: false }}
        uiSettings={{
          togglePitchEnabled: true,
          zoomControlsEnabled: false,
        }}
        contentPadding={{ bottom: 140, top: 40 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  map: { width: "100%", height: "100%" },
  recenterBtnContainer: {
    position: "absolute",
    bottom: 20,
    right: 14,
    zIndex: 20,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 18,
  },
  recenterText: { color: "white", fontWeight: "700" },
});
