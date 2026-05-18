import { useMemo } from "react";

export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalDocuments: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  skip: number;
}

export interface PaginatedApiResponse<T> {
  status?: string;
  data: T[];
  meta: PaginationMeta;
}

interface UsePaginateProps<T> {
  data?: PaginatedApiResponse<T>;
  isLoading: boolean;
}

interface UsePaginateResult<T> {
  data: T[];
  pagination: PaginationMeta;
}

const DEFAULT_PAGINATION: PaginationMeta = {
  currentPage: 1,
  hasNextPage: false,
  hasPrevPage: false,
  skip: 0,
  totalPages: 1,
  totalDocuments: 0,
};

export function usePaginate<T = any>({ data, isLoading }: UsePaginateProps<T>): UsePaginateResult<T> {
  return useMemo(() => {
    if (isLoading || !data) {
      return {
        data: [],
        pagination: DEFAULT_PAGINATION,
      };
    }

    return {
      data: data.data || [],
      pagination: data.meta || DEFAULT_PAGINATION,
    };
  }, [isLoading, data]);
}
