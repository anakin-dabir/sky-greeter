import { cn, Spinner } from "@heroui/react";
import { useFilter } from "../../hooks";
import SearchFilter from "../Table/components/SearchFilter";
import React from "react";
import { ShowChildren } from "../ShowChildren";
import Pagination from "../Table/components/Pagination";
import { CursorPagination } from "../Table/components/CursorPagination";

/**
 * @param {{
 *  items: any[];
 *  isLoading: boolean;
 *  emptyContent: import("react").ReactElement;
 *  containerClassName: string;
 *  searchFilterItemPlaceholder: string;
 *  searchFilterKeys: string[];
 *  customAddButton: import("react").ReactElement;
 *  searchFilterContainerClassName: string;
 *  onAdd: (item: T) => void;
 *  customRow: (item: T) => import("react").ReactElement;
 *  pagination: any;
 *  page: number;
 *  pageSet: any;
 *  hideTopContent: boolean
 *  paginationType: "numeric" | "cursor"
 *  customLoadMoreButton: (args: {
 *   nextLoading: boolean,
 *   hasMore: boolean,
 *   loadMore: () => void
 * }) => React.ReactNode
 * nextLoader: React.ReactElement
 * }} param0
 * @returns {import("react").JSX.Element}
 */
export function CustomRowTable({
  items = [],
  isLoading = false,
  emptyContent,
  containerClassName = "",
  searchFilterItemPlaceholder = "Items",
  searchFilterKeys = "",
  customAddButton,
  searchFilterContainerClassName = "",
  onAdd,
  customRow,
  pagination,
  page,
  pageSet,
  hideTopContent,
  paginationType = "numeric",
  nextLoader,
  customLoadMoreButton,
}) {
  const { filteredItems, filterValue, filterValueSet, hasSearchFilter } = useFilter({ items, keys: searchFilterKeys });

  return (
    <div className="rounded-xl p-0 border-0 shadow-none">
      <div className="flex flex-col gap-6">
        <ShowChildren ef={!hideTopContent}>
          <SearchFilter
            filterValue={filterValue}
            filterValueSet={filterValueSet}
            hasSearchFilter={hasSearchFilter}
            pageSet={pageSet}
            onAdd={onAdd}
            customAddButton={customAddButton}
            searchFilterContainerClassName={searchFilterContainerClassName}
            searchFilterItemPlaceholder={searchFilterItemPlaceholder}
          />
        </ShowChildren>

        <div className="flex flex-col gap-6 relative">
          <ShowChildren ef={!isLoading && (!items.length || !filteredItems.length)}>
            <div className={`h-fit flex items-center justify-center`}>
              {!items.length ? (emptyContent ? emptyContent : null) : !filteredItems.length ? "No Items Found" : null}
            </div>
          </ShowChildren>

          <ShowChildren ef={isLoading}>
            <Spinner size="lg" className="absolute top-1/2 left-1/2 -translate-1/2" />
          </ShowChildren>

          <div className={`flex flex-col ${paginationType === "cursor" ? "gap-4" : "gap-6"}`}>
            <ShowChildren ef={filteredItems.length}>
              <div
                className={cn(
                  `${pagination?.totalPages !== 1 ? "min-h-[calc(100vh-391px)]" : "min-h-[calc(100vh-315px)]"} flex flex-col gap-4 overflow-y-auto`,
                  containerClassName
                )}
              >
                {filteredItems?.map((item, index) => {
                  return <React.Fragment key={index}>{customRow?.(item)}</React.Fragment>;
                })}
              </div>
            </ShowChildren>

            {paginationType === "numeric" ? (
              <Pagination page={page} pageSet={pageSet} pagination={pagination} />
            ) : (
              <CursorPagination pagination={pagination} nextLoader={nextLoader} customLoadMoreButton={customLoadMoreButton} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
