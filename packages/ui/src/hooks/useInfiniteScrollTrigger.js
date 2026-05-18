import { useEffect, useRef } from "react";

export function useInfiniteScrollTrigger({ loadMore, hasMore = true, rootMargin = "200px", threshold = 0 }) {
  const ref = useRef(null);

  const firstMount = useRef(true);

  useEffect(() => {
    if (!hasMore) return;

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (firstMount.current) {
          firstMount.current = false;
          return;
        }

        if (entry.isIntersecting) {
          loadMore();
        }
      },
      { root: null, rootMargin, threshold }
    );

    observer.observe(el);

    return () => {
      if (el) observer.unobserve(el);
      observer.disconnect();
    };
  }, [hasMore, loadMore, rootMargin, threshold]);

  return ref;
}
