import { useMemo, useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router";
import { RootContainer, Container, MainHeadingAndCTA, EmptyContent, Button, CustomRowTable, DateRangePicker } from "@ui/components";
import { buildQueryDateRange } from "@ui/utils";
import { DEFAULT_DATE_RANGE } from "@ui/config";
import { usePaginate, usePagination } from "@ui/hooks";
import { useGetDispatchBookingsQuery } from "@ui/api";
import { CustomRow } from "./components/CustomRow";

function getPriority(dateTime) {
  if (!dateTime) return "Low";
  const diffHours = (new Date(dateTime).getTime() - Date.now()) / (1000 * 60 * 60);
  if (diffHours <= 6) return "High";
  if (diffHours <= 24) return "Medium";
  return "Low";
}

export default function AssignConciergePage() {
  const { page, pageSet, rowsPerPage } = usePagination({ defaultRowsPerPage: 8 });
  const [selectedDate, selectedDateSet] = useState(DEFAULT_DATE_RANGE);
  const [searchParams] = useSearchParams();
  const preSelectedBookingId = searchParams.get("bookingId");

  const [selectedBooking, setSelectedBooking] = useState(null);

  const queryArgs = useMemo(() => {
    const dateRange = buildQueryDateRange(selectedDate);
    return {
      page,
      limit: rowsPerPage,
      status: "PENDING",
      subStatus: "AWAITING_ASSIGNMENT",
      dispatchStatus: "UNASSIGNED",
      "flight.dateTime[gte]": dateRange.gte,
      "flight.dateTime[lte]": dateRange.lte,
    };
  }, [page, rowsPerPage, selectedDate]);

  const { data, isLoading, isFetching } = useGetDispatchBookingsQuery(queryArgs);
  const { data: dispatchBookings = [], pagination } = usePaginate({ data, isLoading });

  const rawBookings = useMemo(() => {
    return dispatchBookings.map(b => ({
      ...b,
      priority: getPriority(b?.flight?.dateTime),
    }));
  }, [dispatchBookings]);

  useEffect(() => {
    if (preSelectedBookingId) {
      const match = rawBookings.find(b => b.bookingId === preSelectedBookingId || b._id === preSelectedBookingId);
      if (match) setSelectedBooking(match._id);
    }
  }, [preSelectedBookingId, rawBookings]);

  return (
    <RootContainer>
      <MainHeadingAndCTA heading="Assign Concierge" description="Complete concierge assignment in 4 simple steps" />

      <div className="w-full">
        <div className="flex items-center justify-between text-sm font-medium text-gray-600">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: "#409EDB" }}>
              1
            </div>
            <span className="font-semibold text-primary-dark ">Pick Assignments</span>
          </div>

          <div className="flex-1 border-t border-dashed border-gray-300 mx-4"></div>

          <div className="flex items-center gap-2 opacity-60">
            <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center">2</div>
            <span className="text-gray-600">Choose Concierge</span>
          </div>

          <div className="flex-1 border-t border-dashed border-gray-300 mx-4"></div>

          <div className="flex items-center gap-2 opacity-60">
            <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center">3</div>
            <span className="text-gray-600">Assignment Details</span>
          </div>

          <div className="flex-1 border-t border-dashed border-gray-300 mx-4"></div>

          <div className="flex items-center gap-2 opacity-60">
            <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center">4</div>
            <span className="text-gray-600">Assignment Status</span>
          </div>
        </div>
      </div>

      <Container
        containerClassName="rounded-[32px]"
        heading="Step 1: Select Bookings to Assign"
        button={<DateRangePicker selectedDate={selectedDate} selectedDateSet={selectedDateSet} className="w-fit sm:max-w-52" />}
      >
        <CustomRowTable
          pagination={pagination}
          page={page}
          items={rawBookings}
          pageSet={pageSet}
          isLoading={isLoading || isFetching}
          hideTopContent
          emptyContent={<EmptyContent heading="No Bookings" description="There are no bookings awaiting assignment." />}
          customRow={item => <CustomRow b={item} isSelected={selectedBooking === item._id} setSelectedBooking={setSelectedBooking} />}
        />

        {selectedBooking && (
          <div className="flex justify-end">
            <Button
              as={Link}
              to={`/assign-concierge/choose/${selectedBooking}`}
              className="w-auto min-w-fit px-8 py-3 rounded-xl text-white text-sm font-medium shadow-sm"
              style={{ backgroundColor: "#001C34" }}
            >
              Continue
            </Button>
          </div>
        )}
      </Container>
    </RootContainer>
  );
}
