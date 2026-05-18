import { Coords } from "@/types";
import { useEffect, useRef, useState } from "react";

export function useSmoothedCoords(raw: Coords | null | undefined, smoothMs: number = 900) {
  const [smooth, setSmooth] = useState<Coords | null>(raw ?? null);

  const fromRef = useRef<Coords | null>(raw ?? null);
  const toRef = useRef<Coords | null>(raw ?? null);
  const startRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!raw || !raw.latitude || !raw.longitude) return;

    if (!toRef.current) {
      setSmooth(raw);
      fromRef.current = raw;
      toRef.current = raw;
      return;
    }

    const dist = Math.hypot(raw.latitude - toRef.current.latitude, raw.longitude - toRef.current.longitude);
    if (dist < 0.00001) return;

    fromRef.current = smooth || raw;
    toRef.current = raw;
    startRef.current = Date.now();

    const tick = () => {
      const from = fromRef.current;
      const to = toRef.current;
      if (!from || !to) return;

      const elapsed = Date.now() - startRef.current;
      const t = Math.min(1, elapsed / smoothMs);

      const latitude = from.latitude + (to.latitude - from.latitude) * t;
      const longitude = from.longitude + (to.longitude - from.longitude) * t;

      setSmooth({ latitude, longitude });

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [raw?.latitude, raw?.longitude, smoothMs]);

  return smooth;
}
