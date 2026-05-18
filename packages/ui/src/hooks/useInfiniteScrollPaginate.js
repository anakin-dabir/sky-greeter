import { useState, useRef } from "react";

export function useInfiniteScrollPaginate(fetchHook, { limit = 20, ...rest } = {}, extraArgs = {}) {
  const [cursor, cursorSet] = useState(null);
  const prevFiltersRef = useRef(rest);

  const filtersChanged = JSON.stringify(prevFiltersRef.current) !== JSON.stringify(rest);

  if (filtersChanged) {
    prevFiltersRef.current = rest;
    cursorSet(null);
  }

  const activeCursor = filtersChanged ? null : cursor;

  const { data, isLoading, isFetching, refetch } = fetchHook(
    {
      ...rest,
      limit,
      after: activeCursor,
    },
    extraArgs
  );

  const items = data?.data ?? [];
  const hasMore = data?.meta?.hasMore;
  const nextCursor = data?.meta?.nextCursor;

  const loadMore = () => {
    if (!hasMore || isFetching) return;
    cursorSet(nextCursor);
  };

  const isNextLoading = isFetching && activeCursor !== null;
  const isFilterLoading = isFetching && activeCursor === null;

  return {
    items,
    refetch,
    isLoading: isLoading || isFilterLoading,
    pagination: {
      hasMore,
      loadMore,
      nextLoading: isNextLoading,
    },
  };
}
