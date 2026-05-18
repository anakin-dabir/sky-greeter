import { Coords } from "@/types";
import { GoogleMapsViewType } from "expo-maps/build/google/GoogleMaps.types";
import * as geolib from "geolib";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const CAMERA_ZOOM = 15;
const THROTTLE_MS = 2000;
const ANIM_MS = 800;
const FALL_BACK_COORDINATES = { latitude: 31.5204, longitude: 74.4036 };

export const useMapCamera = ({ pointsToFrame, fallbackCoords }: { pointsToFrame: (Coords | null)[]; fallbackCoords?: Coords }) => {
  const mapRef = useRef<GoogleMapsViewType>(null);
  const [mapReady, mapReadySet] = useState(false);
  const [followUser, followUserSet] = useState(true);
  const programmaticMoveRef = useRef(false);
  const suspendFollowUntilRef = useRef(0);
  const lastCamAtRef = useRef(0);
  const hasInitialSnapped = useRef(false);

  const initialCamera = useMemo(() => {
    const { center, zoom } = getCenter(pointsToFrame);
    if (center) {
      return { coordinates: { latitude: center.latitude, longitude: center.longitude }, zoom };
    }

    return { coordinates: fallbackCoords || FALL_BACK_COORDINATES, zoom: CAMERA_ZOOM };
  }, []);

  const runCameraMove = useCallback((update: { coordinates: Coords; zoom: number; duration?: number }) => {
    if (!mapRef.current?.setCameraPosition || programmaticMoveRef.current) return;

    const safeUpdate = {
      ...update,
      duration: Math.max(update.duration ?? ANIM_MS, 1),
    };

    programmaticMoveRef.current = true;

    Promise.resolve(mapRef.current.setCameraPosition(safeUpdate))
      .catch(err => {
        if (isCancellationError(err)) return;
        console.log("setCameraPosition failed:", err);
      })
      .finally(() => {
        setTimeout(() => {
          programmaticMoveRef.current = false;
        }, (safeUpdate.duration ?? 0) + 80);
      });
  }, []);

  const frameAllPoints = useCallback(
    (duration = ANIM_MS) => {
      const { center, zoom } = getCenter(pointsToFrame);

      if (center) {
        runCameraMove({
          coordinates: { latitude: center.latitude, longitude: center.longitude },
          zoom,
          duration,
        });
      }
    },
    [pointsToFrame, runCameraMove]
  );

  useEffect(() => {
    if (mapReady && !hasInitialSnapped.current) {
      const hasData = pointsToFrame.some(p => !!p?.latitude);
      if (hasData) {
        hasInitialSnapped.current = true;
        frameAllPoints(1);
      }
    }
  }, [mapReady, pointsToFrame, frameAllPoints]);

  useEffect(() => {
    if (!mapReady || !followUser || Date.now() < suspendFollowUntilRef.current) return;

    const now = Date.now();
    if (now - lastCamAtRef.current < THROTTLE_MS) return;
    lastCamAtRef.current = now;

    frameAllPoints(ANIM_MS);
  }, [mapReady, followUser, frameAllPoints]);

  const onCameraMove = useCallback(() => {
    if (!programmaticMoveRef.current && followUser) {
      followUserSet(false);
    }
  }, [followUser]);

  const recenter = useCallback(() => {
    followUserSet(true);
    suspendFollowUntilRef.current = Date.now() + 1000;
    frameAllPoints(ANIM_MS);
  }, [frameAllPoints]);

  return { followUser, followUserSet, programmaticMoveRef, recenter, mapReadySet, mapRef, onCameraMove, initialCamera };
};

function isCancellationError(err: unknown) {
  const msg = String((err as any)?.message ?? err ?? "").toLowerCase();
  return msg.includes("cancellation") || msg.includes("cancelled") || msg.includes("animation cancelled");
}

function getCenter(pointsToFrame: Coords[]) {
  const activePoints = pointsToFrame?.filter((p): p is Coords => !!p && !!p.latitude);
  if (activePoints.length === 0) return;

  const center = geolib.getCenter(activePoints);
  const bounds = geolib.getBounds(activePoints);
  const distance = geolib.getDistance({ latitude: bounds.minLat, longitude: bounds.minLng }, { latitude: bounds.maxLat, longitude: bounds.maxLng });

  let zoom = CAMERA_ZOOM;

  if (distance > 15_000_000) zoom = 1;
  else if (distance > 4_000_000) zoom = 2;
  else if (distance > 2_000_000) zoom = 3;
  else if (distance > 1_000_000) zoom = 4;
  else if (distance > 500_000) zoom = 5;
  else if (distance > 100_000) zoom = 6;
  else if (distance > 80_000) zoom = 7;
  else if (distance > 50_000) zoom = 8;
  else if (distance > 20_000) zoom = 9;
  else if (distance > 12_000) zoom = 10;
  else if (distance > 8_000) zoom = 11;
  else if (distance > 5_000) zoom = 11.5;
  else if (distance > 3_000) zoom = 13;
  else if (distance > 1_000) zoom = 14;
  else if (distance > 500) zoom = 16;
  else if (distance > 250) zoom = 17;
  else zoom = CAMERA_ZOOM;

  return { center, zoom };
}
