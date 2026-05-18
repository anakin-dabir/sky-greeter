import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Input, Select, SelectItem, Pagination as HeroPagination, Button as HeroButton, Spinner } from "@heroui/react";
import { StatusChip } from "@ui/components";
import { useGetBookingsQuery, useUpdateBookingStatusMutation } from "@ui/api";
import { usePaginate, usePagination, useDisclosure } from "@ui/hooks";
import { getFullName, callApi } from "@ui/utils";
import { useDayjs } from "@ui/lib";
import { BOOKING_STATUS_OPTIONS, ADMIN_BOOKING_STATUS_OPTIONS, getDefaultSubStatus } from "@config";
import { Search, ChevronLeft, ChevronRight, Eye, Edit, Plus } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { BookingDetailsModal } from "./components/BookingDetailsModal";
import { BookingEditModal } from "./components/BookingEditModal";

const COLUMNS = [
  { name: "Booking ID", uid: "bookingId" },
  { name: "Customer", uid: "customer" },
  { name: "Service", uid: "service" },
  { name: "Amount", uid: "amount" },
  { name: "Airport", uid: "airport" },
  { name: "Created", uid: "created" },
  { name: "Date & Time", uid: "date" },
  { name: "Concierge", uid: "concierge" },
  { name: "Status", uid: "status" },
  { name: "Action", uid: "actions", align: "end" },
];

export default function BookingsPage() {
  const { page, pageSet, rowsPerPage } = usePagination({ defaultRowsPerPage: 8 });
  const [statusFilter, setStatusFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [viewRequested, viewRequestedSet] = useState(null);
  const [editRequested, editRequestedSet] = useState(null);
  const { dayjstz } = useDayjs();

  const [updateStatus] = useUpdateBookingStatusMutation();

  const { isOpen: isDetailsOpen, onOpen: onDetailsOpen, onOpenChange: onDetailsOpenChange } = useDisclosure();
  const { isOpen: isEditOpen, onOpen: onEditOpen, onOpenChange: onEditOpenChange } = useDisclosure();

  const queryArgs = useMemo(
    () => ({
      page,
      limit: rowsPerPage,
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(search ? { search: search.trim() } : {}),
    }),
    [page, rowsPerPage, statusFilter, search]
  );

  const { data, isLoading, isFetching } = useGetBookingsQuery(queryArgs);
  const { data: rawBookings = [], pagination } = usePaginate({ data, isLoading });
  const bookings = rawBookings;

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput), 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    pageSet(1);
  }, [statusFilter, search]);

  const totalDocuments = pagination?.totalDocuments || 0;
  const totalPages = Math.max(1, pagination?.totalPages || 1);

  const handleSaveEdit = () => { };

  const handleStatusChange = async (item, newStatus) => {
    await callApi(
      updateStatus,
      {
        bookingId: item._id,
        status: newStatus,
        subStatus: getDefaultSubStatus(newStatus),
      },
      { serverSuccess: true, serverError: true }
    );
  };

  const renderCell = (item, columnKey) => {
    switch (columnKey) {
      case "bookingId":
        return <div className="text-sm text-gray-700 font-medium">{item.bookingId}</div>;
      case "customer":
        return (
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-gray-900">{getFullName(item.passenger)}</span>
            <span className="text-xs text-gray-500">{item.passenger?.email}</span>
          </div>
        );
      case "service":
        return <div className="text-sm text-gray-700 font-medium">{item.serviceType}</div>;
      case "amount":
        return <div className="text-sm text-gray-700 font-medium">${item.price?.basePrice}</div>;
      case "airport":
        return <div className="text-sm text-gray-700 font-medium">{item.flight?.airport?.code}</div>;
      case "created": {
        const createdAt = item.createdAt;
        return (
          <div className="flex flex-col">
            <span className="text-sm text-gray-700 font-bold">{createdAt ? dayjstz(createdAt).format("DD MMM, YYYY") : "-"}</span>
            <span className="text-xs text-gray-500">{createdAt ? dayjstz(createdAt).format("hh:mm A") : ""}</span>
          </div>
        );
      }
      case "date": {
        const dt = item.flight?.dateTime;
        return (
          <div className="flex flex-col">
            <span className="text-sm text-gray-700 font-bold">{dt ? dayjstz(dt).format("DD MMM, YYYY") : "-"}</span>
            <span className="text-xs text-gray-500">{dt ? dayjstz(dt).format("hh:mm A") : ""}</span>
          </div>
        );
      }
      case "concierge":
        return <div className="text-sm text-gray-700 font-medium">{getFullName(item.concierge) || "Not Assigned"}</div>;
      case "status":
        return (
          <div onClick={(e) => e.stopPropagation()}>
            <Select
              className="w-42"
              size="sm"
              selectedKeys={[item.status]}
              onChange={(e) => handleStatusChange(item, e.target.value)}
              aria-label="Change status"
              classNames={{
                trigger: "bg-transparent shadow-none border-none p-0 h-fit min-h-unit-0",
                value: "text-sm",
              }}
              renderValue={() => <StatusChip status={item.status} />}
            >
              {ADMIN_BOOKING_STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </Select>
          </div>
        );
      case "actions":
        return (
          <div className="flex text-gray-500 gap-3 justify-end" onClick={(e) => e.stopPropagation()}>
            <HeroButton
              isIconOnly
              size="sm"
              variant="light"
              onClick={() => {
                viewRequestedSet(item);
                onDetailsOpen();
              }}
              className="text-[#409EDB] transition-colors"
            >
              <Eye size={20} />
            </HeroButton>
            <HeroButton
              isIconOnly
              size="sm"
              variant="light"
              onClick={() => {
                editRequestedSet(item);
                onEditOpen();
              }}
              className="hover:text-[#47B0F3] transition-colors"
            >
              <Edit size={20} />
            </HeroButton>
          </div>
        );
      default:
        return null;
    }
  };

  const topContent = (
    <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
      <Input
        isClearable
        className="w-full md:max-w-[44%]"
        placeholder="Search by name or booking ID"
        value={searchInput}
        onValueChange={setSearchInput}
        startContent={<Search className="text-gray-400" size={20} />}
        classNames={{
          inputWrapper: "bg-[#F9FAFB] border border-gray-100 shadow-none rounded-2xl h-11 group-data-[focus=true]:border-[#47B0F3] transition-all",
        }}
      />
      <div className="flex gap-3">
        <Select
          placeholder="All status"
          selectedKeys={statusFilter ? [statusFilter] : []}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-44"
          size="sm"
          classNames={{
            trigger: "bg-[#F9FAFB] border border-gray-100 shadow-none h-11 rounded-2xl data-[hover=true]:bg-gray-50 transition-all",
            value: "text-gray-600 font-medium",
          }}
        >
          {BOOKING_STATUS_OPTIONS.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </Select>
      </div>
    </div>
  );

  const bottomContent = (
    <div className="flex flex-col md:flex-row justify-between items-center gap-4 w-full text-sm text-gray-600 mt-6 px-2">
      <div className="flex items-center gap-2">
        <span className="text-[#6B7280] font-medium">Rows per Page</span>
        <div className="flex items-center gap-1 border border-gray-100 rounded-xl px-3 py-1.5 bg-[#F9FAFB] font-bold text-[#001C34]">
          <span>{rowsPerPage}</span>
          <ChevronRight className="rotate-90 w-4 h-4 text-gray-400" />
        </div>
      </div>

      <div className="flex justify-center items-center gap-3">
        <HeroButton
          onPress={() => pageSet((prev) => (prev > 1 ? prev - 1 : prev))}
          isDisabled={page === 1}
          size="sm"
          variant="flat"
          className="bg-[#F3F4F6] text-[#6B7280] font-bold min-w-20 rounded-xl h-10"
          startContent={<ChevronLeft size={18} strokeWidth={2.5} />}
        >
          Prev
        </HeroButton>

        <HeroPagination
          isCompact
          showControls={false}
          total={totalPages}
          page={page}
          onChange={pageSet}
          classNames={{
            wrapper: "gap-1 bg-transparent shadow-none",
            item: "bg-transparent shadow-none hover:bg-gray-100 rounded-xl text-gray-600 font-bold data-[active=true]:bg-[#EEF7FE] data-[active=true]:text-[#47B0F3] h-10 w-10",
            cursor: "bg-[#EEF7FE] shadow-none text-[#47B0F3] font-bold rounded-xl",
          }}
        />

        <HeroButton
          onPress={() => pageSet((prev) => (prev < totalPages ? prev + 1 : prev))}
          isDisabled={page === totalPages}
          size="sm"
          variant="flat"
          className="bg-[#F3F4F6] text-[#6B7280] font-bold min-w-20 rounded-xl h-10"
          endContent={<ChevronRight size={18} strokeWidth={2.5} />}
        >
          Next
        </HeroButton>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <span className="text-gray-300">|</span>
          <span className="text-[#6B7280] font-medium">Go to Page</span>
          <input
            type="number"
            className="w-12 h-10 border border-gray-100 bg-[#F9FAFB] rounded-xl text-center text-sm font-bold text-[#001C34] outline-none focus:border-[#47B0F3] transition-all"
            value={page}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10);
              if (!Number.isNaN(val) && val >= 1 && val <= totalPages) pageSet(val);
            }}
          />
        </div>
        <div className="text-[#6B7280] font-medium">
          Showing <span className="text-[#001C34] font-bold">{totalDocuments === 0 ? 0 : (page - 1) * rowsPerPage + 1} - {Math.min(page * rowsPerPage, totalDocuments)}</span> of <span className="text-[#001C34] font-bold">{totalDocuments}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 p-2">
      <div className="flex flex-col gap-1">
        <h1 className="text-[32px] font-bold text-[#001C34]">Booking Management</h1>
        <p className="text-[#6B7280] text-[16px] font-medium">View and manage all customer bookings in one place</p>
      </div>

      <div className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-[24px] font-bold text-[#001C34]">All Bookings <span className="text-[#6B7280] text-[18px] font-medium ml-2">({totalDocuments})</span></h2>
        </div>

        {topContent}

        <Table
          aria-label="Bookings Table"
          layout="auto"
          classNames={{
            base: "max-w-full overflow-auto",
            table: "min-w-[1200px]",
            wrapper: "p-0 shadow-none border border-gray-100 rounded-3xl",
            th: "bg-[#F9FAFB] text-[#6B7280] font-bold h-14 first:rounded-l-none last:rounded-r-none border-b border-gray-100 text-[13px] tracking-wider",
            td: "border-b border-gray-50 h-20 first:border-l-0 last:border-r-0 px-6",
            tr: "last:border-b-0 hover:bg-[#F9FAFB]/80 transition-all duration-300",
          }}
          bottomContentPlacement="outside"
          bottomContent={bottomContent}
          isHeaderSticky
        >
          <TableHeader columns={COLUMNS}>
            {(column) => (
              <TableColumn key={column.uid} align={column.align || "start"} className="uppercase">
                {column.name}
              </TableColumn>
            )}
          </TableHeader>
          <TableBody items={bookings || []} isLoading={isLoading || isFetching} loadingContent={<Spinner color="primary" />} emptyContent="No bookings found">
            {(item) => (
              <TableRow
                key={item._id}
                className="cursor-pointer group"
                onClick={() => {
                  viewRequestedSet(item);
                  onDetailsOpen();
                }}
              >
                {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {viewRequested && <BookingDetailsModal isOpen={isDetailsOpen} onOpenChange={onDetailsOpenChange} viewRequested={viewRequested} />}
      {editRequested && (
        <BookingEditModal isOpen={isEditOpen} onOpenChange={onEditOpenChange} editRequested={editRequested} onSave={handleSaveEdit} />
      )}
    </div>
  );
}
