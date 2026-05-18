import { Table as HeroTable, TableHeader, TableColumn, TableBody, TableRow, TableCell, Spinner, cn } from "@heroui/react";
import { useCustomCellRenderer, useFilter } from "../../hooks";
import Pagination from "./components/Pagination";
import SearchFilter from "./components/SearchFilter";
import ActionCell from "./components/ActionCell";

export function Table({
  headerColumns = [],
  items = [],
  renderCell,
  isLoading = false,
  emptyContent,
  onView,
  onEdit,
  onDelete,
  onClick,
  searchFilterItemLabel = "Items",
  searchFilterItemPlaceholder = "",
  onAdd,
  searchFilterKeys,
  customAddButton,
  searchFilterContainerClassName = "",
  pagination,
  page,
  pageSet,
  hideHoveringOnRow = false,
  cellRendererDependencyArray = [],
  headerColumnClassName = "",
}) {
  const { filteredItems, filterValue, filterValueSet, hasSearchFilter } = useFilter({ items, keys: searchFilterKeys });
  renderCell = useCustomCellRenderer(renderCell, cellRendererDependencyArray);

  return (
    <HeroTable
      isHeaderSticky
      aria-label="Table"
      classNames={{
        base: "rounded-xl gap-6",
        wrapper: "p-0 gap-3 shadow-none border border-gray-200 overflow-x-auto overflow-y-hidden",
        thead: "[&>tr]:first:shadow-none",
        th: "bg-[#F8FAFC] text-[#001C34] font-bold text-[11px] h-14 border-b border-gray-100",
        tr: "h-12",
        loadingWrapper: "top-12",
        emptyWrapper: `h-[calc(100vh-315px)]`,
        tbody: "[&>tr]:last:border-b-0",
      }}
      topContent={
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
      }
      bottomContent={<Pagination page={page} pageSet={pageSet} pagination={pagination} />}
      topContentPlacement="outside"
      bottomContentPlacement="outside"
    >
      <TableHeader columns={headerColumns}>
        {column => (
          <TableColumn
            className={cn("uppercase first:rounded-none last:rounded-none", headerColumnClassName)}
            key={column.name}
            align={column.align ? column.align : "start"}
          >
            {column?.label ? column.label : column.name}
          </TableColumn>
        )}
      </TableHeader>
      <TableBody
        emptyContent={emptyContent ? emptyContent : `No ${searchFilterItemLabel} found`}
        isLoading={isLoading}
        loadingContent={<Spinner />}
        items={filteredItems}
      >
        {item => (
          <TableRow
            onClick={onClick}
            className={cn(
              hideHoveringOnRow ? "hover:!bg-transparent" : "hover:bg-gray-100 transition-colors cursor-pointer",
              "[&>td]:first:rounded-l-lg [&>td]:last:rounded-r-lg",
              "border-b border-b-gray-200"
            )}
            key={item._id}
          >
            {columnKey => (
              <TableCell className="*:!tracking-wider">
                {renderCell(item, columnKey)}
                {columnKey === "actions" && <ActionCell onDelete={onDelete} onEdit={onEdit} onView={onView} item={item} />}
              </TableCell>
            )}
          </TableRow>
        )}
      </TableBody>
    </HeroTable>
  );
}
