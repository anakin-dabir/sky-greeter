import { useEffect, useRef, useState } from "react";

export function useThrottledCoords(coords: any, fps = 10) {
  const [out, setOut] = useState(coords);
  const latestRef = useRef(coords);

  useEffect(() => {
    latestRef.current = coords;
  }, [coords?.latitude, coords?.longitude]);

  useEffect(() => {
    if (!coords) return;

    const interval = setInterval(() => {
      setOut(latestRef.current);
    }, Math.round(1000 / fps));

    return () => clearInterval(interval);
  }, [!!coords, fps]);

  return out;
}
