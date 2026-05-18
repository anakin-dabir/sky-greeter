import { Check, CircleX, Eye } from "lucide-react";
import { BOOKING_STATUSES } from "../../../../config";
import { ShowChildren, StatusChip, Button, Tooltip } from "..";
import { Link } from "react-router";

/**
 * @param {{
 *  booking: object;
 *  acceptCallback: () => void;
 *  rejectCallback: () => void;
 *  acceptLoading: boolean;
 *  rejectLoading: boolean;
 *  viewDetailsCallback: () => void;
 *  viewDetailsHref: string;
 *  admin: boolean;
 *  viewDetailsasLink: boolean;
 *  lock: boolean;
 * }} param0
 * @returns
 */
export function AcceptRejectButtonSet({
  booking,
  acceptCallback,
  rejectCallback,
  acceptLoading,
  rejectLoading,
  viewDetailsasLink,
  viewDetailsCallback,
  viewDetailsHref = "",
  admin,
  lock,
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-center gap-4">
      <Tooltip closeDelay={0} content="View Details">
        <Button
          as={viewDetailsasLink ? Link : "button"}
          to={viewDetailsHref}
          onClick={viewDetailsCallback}
          size="sm"
          className="w-full gap-2 max-md:h-12 md:w-fit"
          isIconOnly
          variant="flat"
          color="default"
        >
          <Eye size={18} className="shrink-0 text-[#409EDB]" />
          <div className="md:hidden ml-2">View Details</div>
        </Button>
      </Tooltip>

      <ShowChildren ef={!admin && BOOKING_STATUSES.PENDING !== booking.status}>
        <StatusChip status={booking.status} className="h-10" />
      </ShowChildren>

      <ShowChildren ef={booking.status === BOOKING_STATUSES.PENDING}>
        <Button
          disabled={lock}
          loading={acceptLoading}
          onClick={acceptCallback}
          className="text-white bg-[#4CAF50]"
          startContent={<Check size={18} className="shrink-0" />}
        >
          Accept
        </Button>
        <Button
          disabled={lock}
          loading={rejectLoading}
          onClick={rejectCallback}
          className="text-white bg-[#D00707]"
          startContent={<CircleX size={18} className="shrink-0" />}
        >
          Reject
        </Button>
      </ShowChildren>
    </div>
  );
}
