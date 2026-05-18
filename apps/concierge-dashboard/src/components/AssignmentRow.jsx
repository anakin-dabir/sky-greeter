import { DATE_FORMATS, INTERNAL_BOOKING_STATUSES } from "@config";
import { Button, Divider, IconText, ShowChildren, StatusChip, ThemeButton, Tooltip } from "@ui/components";
import { MapPin, Calendar, Clock2, Check, CircleX, Eye } from "lucide-react";
import { getFullName, getImageUrl } from "@ui/utils";
import { Link } from "react-router";
import { useDayjs } from "@ui/lib";
import { useAssignmentAction } from "@/hooks/useAssignment";

export function AssignmentRow({ booking, queryArgs }) {
  const { dayjstz } = useDayjs();

  const { assignmentAction, assignmentLoading, lock } = useAssignmentAction({ bookingId: booking._id, queryArgs });

  return (
    <div className="rounded-xl border border-gray-200 p-4 flex flex-col gap-4">
      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <div className="text-xl font-bold text-gray-700">{booking.serviceType}</div>
          <StatusChip status={booking.subStatus} />
        </div>
        <div className="font-semibold text-gray-700">$ {booking?.price?.basePrice}</div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="flex items-center gap-2">
          <img src={getImageUrl(booking.user?.img_url)} className="size-8 rounded-full object-cover object-center bg-gray-200" />
          <div className="text-gray-600">{getFullName(booking.user)}</div>
        </div>

        <IconText text={booking.flight?.airport?.name} Icon={MapPin} />
      </div>

      <div hidden={!booking.passenger?.note} className="flex flex-col">
        <div className="text-gray-700 font-semibold">Request:</div>
        <div className="text-gray-500 sm:max-w-2/3">{booking.passenger?.note}</div>
      </div>

      <Divider />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <IconText text={dayjstz(booking.flight?.dateTime).format(DATE_FORMATS.GLOBAL)} Icon={Calendar} />
          <IconText text={dayjstz(booking.flight?.dateTime).format(DATE_FORMATS.TIME)} Icon={Clock2} />
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <Tooltip closeDelay={0} content="View Details">
            <Button
              as={Link}
              to={`/assignments/${booking._id}`}
              state={{ queryArgs }}
              size="sm"
              className="w-full gap-2 max-md:h-12 md:w-fit"
              isIconOnly
              variant="flat"
              color="default"
            >
              <Eye size={18} className="shrink-0" />
              <div className="md:hidden ml-2">View Details</div>
            </Button>
          </Tooltip>

          <ShowChildren ef={booking.subStatus === INTERNAL_BOOKING_STATUSES.ACTIVE}>
            <Button
              disabled={lock}
              loading={assignmentLoading("cancel")}
              onClick={() => assignmentAction("cancel")}
              className="text-white bg-[#D00707] md:w-fit"
              startContent={<CircleX size={18} className="shrink-0" />}
            >
              Cancel
            </Button>

            <ThemeButton
              disabled={lock}
              loading={assignmentLoading("complete")}
              onClick={() => assignmentAction("complete")}
              className="md:w-fit"
              size="lg"
              startContent={<Check size={18} className="shrink-0" />}
            >
              Mark Complete
            </ThemeButton>
          </ShowChildren>

          <ShowChildren ef={booking.subStatus === INTERNAL_BOOKING_STATUSES.ASSIGNMENT_PROGRESS}>
            <Button
              disabled={lock}
              loading={assignmentLoading("accept")}
              onClick={() => assignmentAction("accept")}
              className="text-white bg-[#4CAF50]"
              startContent={<Check size={18} className="shrink-0" />}
            >
              Accept
            </Button>
            <Button
              disabled={lock}
              loading={assignmentLoading("reject")}
              onClick={() => assignmentAction("reject")}
              className="text-white bg-[#D00707]"
              startContent={<CircleX size={18} className="shrink-0" />}
            >
              Reject
            </Button>
          </ShowChildren>
        </div>
      </div>
    </div>
  );
}
