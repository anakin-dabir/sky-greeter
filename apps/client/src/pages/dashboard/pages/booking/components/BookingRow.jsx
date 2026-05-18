import { Button, IconText, ShowChildren, StatusChip, ThemeButton } from "@ui/components";
import { BOOKING_STATUSES, DATE_FORMATS } from "@config";
import { Plane } from "lucide-react";
import { Clock8 } from "lucide-react";
import { Calendar } from "lucide-react";
import { Link } from "react-router";
import { getFullName } from "@ui/utils";
import { useDayjs } from "@ui/lib";
import { useDispatch } from "@ui/hooks";
import { openRatingModal } from "@ui/store";

export const BookingRow = ({ item, receiptRequestedIdSet, openModal, cancellationRequestedIdSet, openCancellationModal, queryArgs }) => {
  const cancellationRequested = item?.cancellation?.requested;
  const { dayjstz } = useDayjs();
  const dispatch = useDispatch();

  return (
    <div className="shrink-0 rounded-xl border border-gray-200 p-4">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="text-xl font-bold text-gray-700">
              {item?.flight.airport.name} ({item?.flight.airport?.code})
            </div>
            <StatusChip status={item.subStatus} />
          </div>

          <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
            <div className="flex items-center gap-6 max-md:justify-between">
              <IconText text={dayjstz(item.flight.dateTime).format(DATE_FORMATS.INFO)} Icon={Calendar} />
              <IconText text={dayjstz(item.flight.dateTime).format(DATE_FORMATS.TIME)} Icon={Clock8} />
            </div>
            <IconText text={item.flight.airline} Icon={Plane} />
          </div>

          <div hidden={!item?.concierge} className="flex items-center gap-1 text-gray-600">
            <div className="font-bold">Concierge:</div>
            <div>{getFullName(item?.concierge)}</div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center max-md:w-full gap-3">
          {item.status === BOOKING_STATUSES.COMPLETED ? (
            <Button
              onClick={() => {
                receiptRequestedIdSet(item._id);
                openModal();
              }}
              fit
              variant="bordered"
              color="default"
              className="w-full md:w-fit border"
            >
              View Receipt
            </Button>
          ) : (
            <Button as={Link} to={`/dashboard/booking/${item._id}`} fit variant="bordered" color="default" className="w-full md:w-fit border">
              View Details
            </Button>
          )}
          <ShowChildren ef={item.status === BOOKING_STATUSES.COMPLETED && !item?.reviews?.userReview}>
            <ThemeButton onClick={() => dispatch(openRatingModal({ bookingId: item._id, queryArgs }))} className="w-full md:w-fit" size="lg">
              Rate Concierge
            </ThemeButton>
          </ShowChildren>
          <ShowChildren ef={item.status === BOOKING_STATUSES.PENDING}>
            <Button
              onClick={() => {
                cancellationRequestedIdSet(item._id);
                openCancellationModal();
              }}
              disabled={cancellationRequested}
              variant="bordered"
              color="default"
              className="w-full md:w-fit border bg-white-bg text-danger disabled:opacity-50"
            >
              {cancellationRequested ? "Cancellation Requested!" : "Request Cancellation"}
            </Button>
          </ShowChildren>
        </div>
      </div>
    </div>
  );
};
