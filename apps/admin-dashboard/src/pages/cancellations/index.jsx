import { DATE_FORMATS } from "@config";
import { useGetCancellationRequestsQuery, useRejectCancellationRequestMutation } from "@ui/api";
import { Button, Container, EmptyContent, MainHeadingAndCTA, RootContainer, StatusChip, Table, Tooltip } from "@ui/components";
import { useDisclosure, usePaginate, usePagination, useUpdateRTKCache } from "@ui/hooks";
import { useDayjs } from "@ui/lib";
import { callApi, getFullName } from "@ui/utils";
import { AcceptCancellationModal } from "./components/AcceptCancellationModal";
import { Check, X } from "lucide-react";
import { useMemo, useState } from "react";

const HEADER_COLUMNS = [
  { name: "bookingId", label: "Booking Id", align: "start" },
  { name: "passenger", label: "Customer", align: "center" },
  { name: "price", label: "Amount", align: "center" },
  { name: "airport", label: "Airport", align: "center" },
  { name: "subStatus", label: "Status", align: "center" },
  { name: "cancellation", label: "Requested At", align: "center" },
  { name: "actions", label: "Actions", align: "center" },
];

export function CancellationRequestsPage() {
  const { page, pageSet, rowsPerPage, rowsPerPageSet } = usePagination({ defaultRowsPerPage: 8 });
  const [rejectCancellationRequest] = useRejectCancellationRequestMutation();
  const { updateCache } = useUpdateRTKCache();

  const queryArgs = useMemo(
    () => ({
      page,
      limit: rowsPerPage,
    }),
    [page, rowsPerPage]
  );
  const { data, isLoading, isFetching } = useGetCancellationRequestsQuery(queryArgs);
  const { data: bookings, pagination } = usePaginate({ isLoading, data });

  const { smartFormat } = useDayjs();

  const { isOpen, onOpenChange, onOpen } = useDisclosure();
  const [acceptBooking, acceptBookingSet] = useState({});

  return (
    <>
      <AcceptCancellationModal isOpen={isOpen} onOpenChange={onOpenChange} acceptBooking={acceptBooking} queryArgs={queryArgs} />
      <RootContainer>
        <MainHeadingAndCTA heading="Cancellation Requests" description="Manage bookings customers requested cancellation" />

        <Container>
          <Table
            hideHoveringOnRow
            renderCell={{
              airport: ({ item }) => {
                return (
                  <Tooltip closeDelay={0} content={`${item.flight.airport.name}, ${item.flight.airport.city}`}>
                    <div className="text-gray-700">{item.flight.airport.code}</div>
                  </Tooltip>
                );
              },
              passenger: ({ value }) => {
                return (
                  <div className="flex flex-col items-center text-nowrap">
                    <div className="text-gray-700">{getFullName(value)}</div>
                    <div className="text-xs text-gray-600">{value.email}</div>
                  </div>
                );
              },
              subStatus: ({ value }) => {
                return <StatusChip status={value} className="*:text-sm" />;
              },
              price: ({ value }) => {
                return (
                  <div className="flex justify-center">
                    <div>$ {value.basePrice}</div>
                  </div>
                );
              },
              cancellation: ({ value }) => {
                return (
                  <div className="flex justify-center">
                    <div>{smartFormat(value?.requestedAt)}</div>
                  </div>
                );
              },
              actions: ({ item }) => {
                return (
                  <div className="flex items-center justify-center gap-2">
                    <Tooltip closeDelay={0} content="Approve Cancellation">
                      <Button
                        onClick={() => {
                          acceptBookingSet(item);
                          onOpen();
                        }}
                        fit
                        className="text-white bg-[#4CAF50]"
                        startContent={<Check size={18} className="shrink-0" />}
                      >
                        Approve
                      </Button>
                    </Tooltip>
                    <Tooltip closeDelay={0} content="Decline Cancellation">
                      <Button
                        onClick={() =>
                          callApi(
                            rejectCancellationRequest,
                            { bookingId: item._id },
                            { serverSuccess: true, serverError: true },
                            () => {
                              updateCache("getCancellationRequests", queryArgs, { remove: item._id });
                            }
                          )
                        }
                        fit
                        className="text-white bg-[#D31308]"
                        startContent={<X size={18} className="shrink-0" />}
                      >
                        Decline
                      </Button>
                    </Tooltip>
                  </div>
                );
              },
            }}
            headerColumns={HEADER_COLUMNS}
            pagination={pagination}
            page={page}
            pageSet={pageSet}
            isLoading={isLoading || isFetching}
            searchFilterItemPlaceholder="passenger"
            searchFilterKeys={["passenger.firstName", "passenger.lastName"]}
            items={bookings}
            emptyContent={<EmptyContent heading="No Booking" description={`You Currently Do not have any Cancellation Requests`} />}
            searchFilterContainerClassName="max-md:!flex-col"
            customAddButton={
              <div className="max-md:w-full flex flex-col xs:flex-row items-center gap-4">
                {/* <DateRangePicker selectedDate={selectedDate} selectedDateSet={selectedDateSet} /> */}
              </div>
            }
          />
        </Container>
      </RootContainer>
    </>
  );
}
