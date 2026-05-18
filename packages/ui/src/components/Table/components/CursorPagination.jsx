import { useInfiniteScrollTrigger } from "../../../hooks";

export function CursorPagination({ pagination, customLoadMoreButton = null, nextLoader }) {
  const { hasMore, nextLoading, loadMore } = pagination;

  const triggerRef = useInfiniteScrollTrigger({
    loadMore,
    hasMore: !customLoadMoreButton && hasMore,
    rootMargin: "0px 0px 100px 0px",
  });

  if (!hasMore && !nextLoading) return null;

  return (
    <div className="w-full">
      {customLoadMoreButton ? (
        customLoadMoreButton({ loadMore, nextLoading, hasMore })
      ) : (
        <>
          {!nextLoading && (nextLoader || <DefaultLoader />)}
          <div ref={triggerRef} className="h-1 w-full opacity-0" />
        </>
      )}
    </div>
  );
}

function DefaultLoader() {
  return <div className="text-gray-500 py-2 text-sm">Loading…</div>;
}
