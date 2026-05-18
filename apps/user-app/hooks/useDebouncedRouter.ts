import { router, Href } from "expo-router";
import { useCallback, useRef } from "react";

export function useDebouncedRouter(delay: number = 1000) {
  const isLocked = useRef(false);

  const debouncedAction = useCallback(
    (action: () => void) => {
      if (isLocked.current) return;
      isLocked.current = true;

      action();

      setTimeout(() => {
        isLocked.current = false;
      }, delay);
    },
    [delay]
  );

  return {
    push: (href: Href) => debouncedAction(() => router.push(href as any)),
    replace: (href: Href) => debouncedAction(() => router.replace(href as any)),
    back: () => debouncedAction(() => router.back()),
  };
}
