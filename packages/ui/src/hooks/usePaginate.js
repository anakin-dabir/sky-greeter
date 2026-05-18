import { useMemo, useState } from "react";

export function usePaginate({ data, isLoading }) {
  return useMemo(() => {
    if (isLoading) {
      return { data: [], pagination: { currentPage: 1, hasNextPage: false, hasPrevPage: false, skip: 0, totalPages: 1, totalDocuments: 0 } };
    } else {
      return { data: data?.data, pagination: data?.meta };
    }
  }, [isLoading, data]);
}
