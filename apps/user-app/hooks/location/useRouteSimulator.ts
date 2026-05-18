import { useEffect, useRef } from "react";
import { useAppDispatch } from "@/hooks";
import { setLiveCoords } from "@/store/slices/geo.slice";

type Coords = { latitude: number; longitude: number };

type SimulatorOptions = {
  intervalMs?: number;
  step?: number;
  jitterMeters?: number;
  loop?: boolean;
};

function metersToLatitudeDelta(meters: number) {
  return meters / 111_111;
}

function metersToLongitudeDelta(meters: number, latitude: number) {
  const metersPerDegree = 111_111 * Math.cos((latitude * Math.PI) / 180);
  return metersPerDegree ? meters / metersPerDegree : 0;
}

function addJitter(coord: Coords, jitterMeters: number): Coords {
  if (!jitterMeters) return coord;

  const dx = (Math.random() - 0.5) * 2 * jitterMeters;
  const dy = (Math.random() - 0.5) * 2 * jitterMeters;

  return {
    latitude: coord.latitude + metersToLatitudeDelta(dy),
    longitude: coord.longitude + metersToLongitudeDelta(dx, coord.latitude),
  };
}

export function useRouteSimulator(active: boolean, opts: SimulatorOptions = {}) {
  const dispatch = useAppDispatch();
  const idxRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { intervalMs = 1000, step = 1, jitterMeters = 0, loop = false } = opts;

  useEffect(() => {
    if (!active) return;

    idxRef.current = 0;

    const first = addJitter(MOCK_PATH[0], jitterMeters);
    dispatch(setLiveCoords(first));

    timerRef.current = setInterval(() => {
      const nextIdx = idxRef.current + step;

      if (nextIdx >= MOCK_PATH.length) {
        if (loop) {
          idxRef.current = 0;
        } else {
          if (timerRef.current) clearInterval(timerRef.current);
          timerRef.current = null;
          return;
        }
      } else {
        idxRef.current = nextIdx;
      }

      const point = addJitter(MOCK_PATH[idxRef.current], jitterMeters);
      dispatch(setLiveCoords(point));
    }, intervalMs);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [active, intervalMs, step, jitterMeters, loop, dispatch]);
}

export const MOCK_PATH = [
  { latitude: 31.52153, longitude: 74.32558 },
  { latitude: 31.52114, longitude: 74.3259 },
  { latitude: 31.52084, longitude: 74.32543 },
  { latitude: 31.52057, longitude: 74.32566 },
  { latitude: 31.52026, longitude: 74.32599 },
  { latitude: 31.5201, longitude: 74.3262 },
  { latitude: 31.51995, longitude: 74.32647 },
  { latitude: 31.51965, longitude: 74.32685 },
  { latitude: 31.5196, longitude: 74.32697 },
  { latitude: 31.51948, longitude: 74.32713 },
  { latitude: 31.51917, longitude: 74.32684 },
  { latitude: 31.51986, longitude: 74.32593 },
  { latitude: 31.52017, longitude: 74.32556 },
  { latitude: 31.52021, longitude: 74.32549 },
  { latitude: 31.52032, longitude: 74.32539 },
  { latitude: 31.52084, longitude: 74.325 },
  { latitude: 31.52148, longitude: 74.32464 },
  { latitude: 31.52198, longitude: 74.3244 },
  { latitude: 31.52352, longitude: 74.32386 },
  { latitude: 31.52441, longitude: 74.32357 },
  { latitude: 31.52578, longitude: 74.32317 },
  { latitude: 31.52679, longitude: 74.32285 },
  { latitude: 31.52759, longitude: 74.32257 },
  { latitude: 31.52824, longitude: 74.3223 },
  { latitude: 31.52909, longitude: 74.32201 },
  { latitude: 31.52967, longitude: 74.32187 },
  { latitude: 31.53083, longitude: 74.32146 },
  { latitude: 31.53172, longitude: 74.32118 },
  { latitude: 31.53214, longitude: 74.32106 },
  { latitude: 31.53317, longitude: 74.32069 },
  { latitude: 31.53479, longitude: 74.32021 },
  { latitude: 31.53639, longitude: 74.31967 },
  { latitude: 31.53707, longitude: 74.31952 },
  { latitude: 31.53908, longitude: 74.31897 },
  { latitude: 31.53965, longitude: 74.31884 },
  { latitude: 31.54054, longitude: 74.31855 },
  { latitude: 31.54096, longitude: 74.31836 },
  { latitude: 31.54141, longitude: 74.31804 },
  { latitude: 31.54194, longitude: 74.31768 },
  { latitude: 31.54228, longitude: 74.31755 },
  { latitude: 31.54297, longitude: 74.31735 },
  { latitude: 31.54351, longitude: 74.31711 },
  { latitude: 31.5441, longitude: 74.31691 },
  { latitude: 31.54526, longitude: 74.31641 },
  { latitude: 31.54538, longitude: 74.31637 },
  { latitude: 31.54555, longitude: 74.31629 },
  { latitude: 31.54611, longitude: 74.31607 },
  { latitude: 31.54744, longitude: 74.31543 },
  { latitude: 31.54763, longitude: 74.31531 },
  { latitude: 31.54791, longitude: 74.3152 },
  { latitude: 31.5481, longitude: 74.31514 },
  { latitude: 31.54895, longitude: 74.31478 },
  { latitude: 31.54906, longitude: 74.31471 },
  { latitude: 31.54983, longitude: 74.3144 },
  { latitude: 31.55, longitude: 74.31437 },
  { latitude: 31.55011, longitude: 74.31439 },
  { latitude: 31.55016, longitude: 74.31441 },
  { latitude: 31.55088, longitude: 74.31415 },
  { latitude: 31.55149, longitude: 74.31394 },
  { latitude: 31.55173, longitude: 74.31381 },
  { latitude: 31.55307, longitude: 74.31245 },
  { latitude: 31.55459, longitude: 74.31072 },
  { latitude: 31.55489, longitude: 74.31048 },
  { latitude: 31.55513, longitude: 74.31037 },
  { latitude: 31.55605, longitude: 74.31006 },
  { latitude: 31.55751, longitude: 74.30945 },
  { latitude: 31.55795, longitude: 74.30929 },
  { latitude: 31.55905, longitude: 74.30903 },
  { latitude: 31.55959, longitude: 74.30894 },
  { latitude: 31.56011, longitude: 74.30878 },
  { latitude: 31.56025, longitude: 74.3087 },
  { latitude: 31.56044, longitude: 74.30854 },
  { latitude: 31.56062, longitude: 74.30833 },
  { latitude: 31.56094, longitude: 74.30784 },
  { latitude: 31.56115, longitude: 74.30786 },
  { latitude: 31.56161, longitude: 74.30808 },
  { latitude: 31.56261, longitude: 74.3084 },
  { latitude: 31.56326, longitude: 74.30777 },
  { latitude: 31.56345, longitude: 74.30778 },
  { latitude: 31.56373, longitude: 74.30739 },
  { latitude: 31.5638, longitude: 74.30724 },
  { latitude: 31.56424, longitude: 74.30548 },
  { latitude: 31.56649, longitude: 74.30621 },
  { latitude: 31.56672, longitude: 74.30626 },
  { latitude: 31.56859, longitude: 74.30688 },
  { latitude: 31.56881, longitude: 74.30688 },
  { latitude: 31.56912, longitude: 74.30677 },
  { latitude: 31.56918, longitude: 74.3068 },
  { latitude: 31.56953, longitude: 74.30668 },
  { latitude: 31.57112, longitude: 74.30728 },
  { latitude: 31.57143, longitude: 74.30738 },
  { latitude: 31.57159, longitude: 74.30733 },
  { latitude: 31.57186, longitude: 74.30716 },
  { latitude: 31.57273, longitude: 74.3061 },
  { latitude: 31.57288, longitude: 74.30584 },
  { latitude: 31.57321, longitude: 74.30591 },
  { latitude: 31.57428, longitude: 74.30627 },
  { latitude: 31.57485, longitude: 74.30649 },
  { latitude: 31.57577, longitude: 74.30683 },
  { latitude: 31.57622, longitude: 74.30703 },
  { latitude: 31.57633, longitude: 74.30707 },
  { latitude: 31.57661, longitude: 74.30709 },
  { latitude: 31.57688, longitude: 74.30705 },
  { latitude: 31.57725, longitude: 74.30688 },
  { latitude: 31.57789, longitude: 74.30644 },
  { latitude: 31.57812, longitude: 74.3063 },
  { latitude: 31.57876, longitude: 74.30601 },
  { latitude: 31.57889, longitude: 74.30598 },
  { latitude: 31.5792, longitude: 74.30595 },
  { latitude: 31.57951, longitude: 74.30595 },
  { latitude: 31.58009, longitude: 74.30602 },
  { latitude: 31.58128, longitude: 74.30624 },
  { latitude: 31.58312, longitude: 74.30652 },
  { latitude: 31.58385, longitude: 74.3066 },
  { latitude: 31.58463, longitude: 74.30668 },
  { latitude: 31.5851, longitude: 74.30666 },
  { latitude: 31.58574, longitude: 74.30668 },
  { latitude: 31.58715, longitude: 74.30652 },
  { latitude: 31.58749, longitude: 74.30654 },
  { latitude: 31.58817, longitude: 74.30651 },
  { latitude: 31.5893, longitude: 74.30653 },
  { latitude: 31.58984, longitude: 74.30654 },
  { latitude: 31.59017, longitude: 74.30653 },
  { latitude: 31.59038, longitude: 74.30647 },
  { latitude: 31.59151, longitude: 74.3051 },
  { latitude: 31.59174, longitude: 74.30481 },
  { latitude: 31.5919, longitude: 74.30476 },
  { latitude: 31.59201, longitude: 74.3048 },
  { latitude: 31.5921, longitude: 74.30494 },
  { latitude: 31.59213, longitude: 74.30507 },
  { latitude: 31.59203, longitude: 74.30527 },
  { latitude: 31.59075, longitude: 74.30701 },
  { latitude: 31.59064, longitude: 74.30711 },
  { latitude: 31.59044, longitude: 74.30713 },
  { latitude: 31.59034, longitude: 74.30708 },
  { latitude: 31.59003, longitude: 74.307 },
  { latitude: 31.5895, longitude: 74.30681 },
  { latitude: 31.58912, longitude: 74.30676 },
  { latitude: 31.58852, longitude: 74.30673 },
  { latitude: 31.58751, longitude: 74.30674 },
  { latitude: 31.58732, longitude: 74.30678 },
  { latitude: 31.58699, longitude: 74.30692 },
  { latitude: 31.58706, longitude: 74.30717 },
  { latitude: 31.58715, longitude: 74.30766 },
  { latitude: 31.58725, longitude: 74.30838 },
  { latitude: 31.58724, longitude: 74.30848 },
  { latitude: 31.58705, longitude: 74.30909 },
  { latitude: 31.58742, longitude: 74.30903 },
  { latitude: 31.588, longitude: 74.30889 },
];
