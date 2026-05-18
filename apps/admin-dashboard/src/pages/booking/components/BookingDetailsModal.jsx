import { DATE_FORMATS } from "@config";
import { IconText, Modal, RowWithHeadingAndValue, Skeleton, StatusChip, Tooltip } from "@ui/components";
import { useDayjs } from "@ui/lib";
import { getFullName } from "@ui/utils";
import { MapPin, Phone, Mail, Calendar, Clock8 } from "lucide-react";
import { useGetBookingByIdQuery } from "@ui/api";

export const BookingDetailsModal = ({ isOpen, onOpenChange, viewRequested: booking }) => {
  const { dayjstz } = useDayjs();
  const bookingId = booking?._id;
  const { data, isLoading, isFetching } = useGetBookingByIdQuery(
    { id: bookingId, populate: ["concierge:firstName,lastName,email,phoneNo", "user:firstName,lastName,email,phoneNo"] },
    { skip: !isOpen || !bookingId }
  );

  // ❗ SAFETY GUARD: Prevents null crashes before a booking is selected
  if (!booking) return null;
  const liveBooking = data?.data;

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} heading="Booking Details" hideButtons size="2xl">
      {isLoading || isFetching ? (
        <div className="h-48 flex items-center justify-center text-gray-500 font-medium">Loading booking details...</div>
      ) : !liveBooking?._id ? (
        <div className="h-48 flex items-center justify-center text-gray-500 font-medium">Booking details not available.</div>
      ) : (
      <div className="flex flex-col gap-4">

        {/* CUSTOMER INFO */}
        <Detail heading="Customer Information">
          <div className="flex justify-between gap-2">
            <div className="flex flex-col">
              <Skeleton className="min-w-32">
                <div className="text-lg font-semibold text-gray-700">
                  {getFullName(liveBooking.passenger)}
                </div>
              </Skeleton>
              <div className="text-gray-600">Customer</div>
            </div>

            <Skeleton className="rounded-full h-8">
              <StatusChip status={liveBooking?.subStatus} />
            </Skeleton>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center justify-between">
            <Skeleton>
              <IconText text={liveBooking.passenger?.email} Icon={Mail} textClassName="pb-0.5" />
            </Skeleton>
            <Skeleton>
              <IconText text={liveBooking.passenger?.phoneNo || "N/A"} Icon={Phone} />
            </Skeleton>
          </div>
        </Detail>

        {/* SERVICE DETAILS */}
        <Detail heading="Service Details">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center justify-between">

            <Tooltip 
              closeDelay={0} 
              content={`${liveBooking.flight?.airport?.name}, ${liveBooking.flight?.airport?.city}`}
            >
              <IconText text={liveBooking.flight?.airport?.code} Icon={MapPin} />
            </Tooltip>

            <Skeleton>
              <IconText 
                text={dayjstz(liveBooking.flight?.dateTime).format(DATE_FORMATS.INFO)} 
                Icon={Calendar} 
              />
            </Skeleton>

            <Skeleton>
              <IconText 
                text={dayjstz(liveBooking.flight?.dateTime).format(DATE_FORMATS.TIME)} 
                Icon={Clock8} 
              />
            </Skeleton>
          </div>

          <div className="flex flex-col gap-2">
            <RowWithHeadingAndValue heading="Service Type" value={liveBooking.serviceType} />

            {/* Concierge MAY be null */}
            <RowWithHeadingAndValue 
              heading="Assigned Concierge" 
              value={getFullName(liveBooking?.concierge) || "Not Assigned"} 
            />

            <RowWithHeadingAndValue heading="Flight No" value={liveBooking.flight?.flightNo} />
          </div>
        </Detail>

        {/* PAYMENT */}
        <Detail heading="Payment Information">
          <div className="flex flex-col gap-2">
            <RowWithHeadingAndValue 
              heading="Amount" 
              value={`$ ${liveBooking.price?.basePrice}`} 
            />
          </div>
        </Detail>

      </div>
      )}
    </Modal>
  );
};

function Detail({ heading = "", children }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="text-lg font-semibold text-gray-700">{heading}</div>
      <div className="border border-gray-200 rounded-xl p-2 flex flex-col gap-2">
        {children}
      </div>
    </div>
  );
}
