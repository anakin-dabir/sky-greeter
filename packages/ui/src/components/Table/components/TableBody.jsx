import { TableBody as HeroTableBody, Spinner, TableCell, TableRow } from "@heroui/react";
import ActionCell from "./ActionCell";

export const TableBody = ({
  customRows,
  items,
  emptyContent,
  searchFilterItemLabel,
  isLoading,
  onClick,
  renderCell,
  onDelete,
  onEdit,
  onCreateOrder,
  createOrderAction,
  deleteKey,
}) => {
  return (
    <HeroTableBody
      emptyContent={emptyContent ? emptyContent : `No ${searchFilterItemLabel} found`}
      isLoading={isLoading}
      loadingContent={<Spinner />}
      items={items}
    >
      {item => (
        <TableRow
          hidden
          onClick={onClick}
          className={["hover:bg-default-100 transition-colors cursor-pointer", "[&>td]:first:rounded-l-lg [&>td]:last:rounded-r-lg"]}
          key={item._id}
        >
          {columnKey => (
            <TableCell className="*:!tracking-wider">
              {renderCell(item, columnKey)}
              {columnKey === "actions" && (
                <ActionCell
                  onDelete={onDelete}
                  onEdit={onEdit}
                  item={item}
                  onCreateOrder={onCreateOrder}
                  createOrderAction={createOrderAction}
                  deleteKey={deleteKey}
                />
              )}
            </TableCell>
          )}
        </TableRow>
      )}
    </HeroTableBody>
  );
};
