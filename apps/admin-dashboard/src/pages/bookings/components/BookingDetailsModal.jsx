import { Modal, Avatar } from "@ui/components";
import { useDayjs } from "@ui/lib";
import { getFullName } from "@ui/utils";
import { MapPin, Phone, Mail, Calendar, Clock, Plane, CreditCard, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router";
import { useGetBookingByIdQuery } from "@ui/api";

export const BookingDetailsModal = ({ isOpen, onOpenChange, viewRequested: booking }) => {
  const { dayjstz } = useDayjs();
  const navigate = useNavigate();
  const bookingId = booking?._id;
  const { data, isLoading, isFetching } = useGetBookingByIdQuery(
    { id: bookingId, populate: ["concierge:firstName,lastName,email,phoneNo", "user:firstName,lastName,email,phoneNo"] },
    { skip: !isOpen || !bookingId }
  );

  if (!booking) return null;
  const bookingData = data?.data;
  const passenger = bookingData?.passenger || {};
  const flight = bookingData?.flight || {};
  const payment = bookingData?.payment || {};
  const extras = bookingData?.extras || {};
  const driver = flight?.driver || {};
  const hasDriver = Boolean(flight?.driverDropoff);
  const bookingDateTime = flight?.dateTime ? dayjstz(flight.dateTime) : null;

  const handleAssignConcierge = () => {
    if (!bookingData?._id) return;
    navigate(`/assign-concierge/choose/${bookingData._id}`);
    onOpenChange(false);
  };

  const isCompleted = bookingData?.status === "COMPLETED";

  const getStatusStyles = (status) => {
    const normalized = status?.toUpperCase();
    switch (normalized) {
      case "PENDING":
      case "AWAITING_APPROVAL":
      case "AWAITING_ASSIGNMENT":
        return "bg-[#FFF7ED] text-[#F97316] border-[#FED7AA]";
      case "COMPLETED":
      case "DONE":
        return "bg-[#F0FDF4] text-[#16A34A] border-[#DCFCE7]";
      case "ACTIVE":
      case "ASSIGNED":
      case "IN_PROGRESS":
        return "bg-[#EFF6FF] text-[#2563EB] border-[#DBEAFE]";
      case "CANCELLED":
      case "ADMIN_REJECTED":
      case "NO_SHOW":
        return "bg-[#FEF2F2] text-[#DC2626] border-[#FEE2E2]";
      default:
        return "bg-gray-50 text-gray-600 border-gray-200";
    }
  };

  const statusLabel = bookingData?.status
    ? bookingData.status.charAt(0).toUpperCase() + bookingData.status.slice(1).toLowerCase().replace("_", " ")
    : "-";

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      heading={`Booking Details – ${bookingData?.bookingId || booking?.bookingId || "-"}`}
      size="2xl"
      hideButtons
      classNames={{
        header: "border-b-0 pt-6 px-8 text-[20px] font-bold text-[#111827]",
        body: "pb-8 px-8 pt-2",
      }}
    >
      {isLoading || isFetching ? (
        <div className="h-64 flex items-center justify-center text-[#6B7280] font-medium">Loading booking details...</div>
      ) : !bookingData?._id ? (
        <div className="h-64 flex items-center justify-center text-[#6B7280] font-medium">Booking details not available.</div>
      ) : (
        <div className="flex flex-col gap-6 max-h-[75vh] overflow-y-auto pr-2 custom-scrollbar">
          {/* Customer Information */}
          <section className="flex flex-col gap-3">
            <h3 className="text-[16px] font-bold text-[#111827]">Customer Information</h3>
            <div className="border border-gray-200 rounded-[20px] p-5 flex flex-col gap-5">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <Avatar
                    src={passenger?.avatar}
                    name={getFullName(passenger)}
                    className="w-[56px] h-[56px] rounded-full"
                  />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[18px] font-bold text-[#111827]">{getFullName(passenger) || "-"}</span>
                    <span className="text-[#6B7280] text-[14px] font-medium">Client</span>
                  </div>
                </div>
                <div className={`px-4 py-1.5 rounded-full text-[13px] font-bold border ${getStatusStyles(bookingData?.status)}`}>
                  {statusLabel}
                </div>
              </div>

              <div className="flex flex-wrap gap-y-4 items-center justify-between text-[14px]">
                <div className="flex items-center gap-2">
                  <span className="text-[#6B7280]">Amount:</span>
                  <span className="font-bold text-[#111827]">${Number(bookingData?.price?.basePrice || 0).toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail size={18} className="text-[#6B7280]" />
                  <span className="text-[#4B5563] font-medium">{passenger?.email || "-"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone size={18} className="text-[#6B7280]" />
                  <span className="text-[#4B5563] font-medium">{passenger?.phoneNo || "N/A"}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Service Details */}
          <section className="flex flex-col gap-3">
            <h3 className="text-[16px] font-bold text-[#111827]">Service Details</h3>
            <div className="border border-gray-200 rounded-[20px] p-5 flex flex-col gap-5">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <Plane size={20} className="text-[#6B7280]" strokeWidth={1.5} />
                  <span className="text-[15px] font-bold text-[#111827]">{flight?.airline || "-"}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin size={20} className="text-[#6B7280]" strokeWidth={1.5} />
                  <span className="text-[15px] font-bold text-[#111827]">{flight?.airport?.code || "-"}</span>
                </div>
              </div>

              <div className="flex gap-10">
                <div className="flex items-center gap-2.5">
                  <Calendar size={20} className="text-[#6B7280]" strokeWidth={1.5} />
                  <span className="text-[15px] font-bold text-[#111827]">{bookingDateTime?.isValid?.() ? bookingDateTime.format("YYYY-MM-DD") : "-"}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock size={20} className="text-[#6B7280]" strokeWidth={1.5} />
                  <span className="text-[15px] font-bold text-[#111827]">{bookingDateTime?.isValid?.() ? bookingDateTime.format("HH:mm") : "-"}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-2">
                <div className="flex flex-col gap-1">
                  <span className="text-[#6B7280] text-[13px] font-medium">Assigned Concierge:</span>
                  <span className="text-[#111827] text-[14px] font-bold">{getFullName(bookingData?.concierge) || "-"}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[#6B7280] text-[13px] font-medium">Service Type:</span>
                  <span className="text-[#111827] text-[14px] font-bold">{bookingData?.serviceType || "-"}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[#6B7280] text-[13px] font-medium">Reservation Type:</span>
                  <span className="text-[#111827] text-[14px] font-bold">{bookingData?.reservationType || "-"}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Flight Details */}
          <section className="flex flex-col gap-3">
            <h3 className="text-[16px] font-bold text-[#111827]">Flight Details</h3>
            <div className="border border-gray-200 rounded-[20px] p-5 flex flex-col gap-5">
              <div className="grid grid-cols-2 gap-y-4">
                <div className="flex gap-2 items-center text-[14px]">
                  <span className="font-bold text-[#111827]">Flight Type:</span>
                  <span className="text-[#4B5563] font-medium">{flight?.type || "-"}</span>
                </div>
                <div className="flex gap-2 items-center text-[14px] justify-end">
                  <span className="font-bold text-[#111827]">Flight No:</span>
                  <span className="text-[#4B5563] font-medium">{flight?.flightNo || "-"}</span>
                </div>
                <div className="flex gap-2 items-center text-[14px] col-span-2">
                  <span className="font-bold text-[#111827]">Airline:</span>
                  <span className="text-[#4B5563] font-medium">{flight?.airline || "-"}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 py-1">
                <div className="flex gap-2 items-center text-[14px]">
                  <span className="font-bold text-[#111827]">Adults:</span>
                  <span className="text-[#4B5563] font-medium">{extras?.adults || 0}</span>
                </div>
                <div className="flex gap-2 items-center text-[14px]">
                  <span className="font-bold text-[#111827]">Children:</span>
                  <span className="text-[#4B5563] font-medium">{extras?.children || 0}</span>
                </div>
                <div className="flex gap-2 items-center text-[14px]">
                  <span className="font-bold text-[#111827]">Infant:</span>
                  <span className="text-[#4B5563] font-medium">{extras?.infants || 0}</span>
                </div>
              </div>

              <div className="flex gap-12">
                <div className="flex gap-2 items-center text-[14px]">
                  <span className="font-bold text-[#111827]">Bag:</span>
                  <span className="text-[#4B5563] font-medium">{extras?.bags || 0}</span>
                </div>
                <div className="flex gap-2 items-center text-[14px]">
                  <span className="font-bold text-[#111827]">Pets:</span>
                  <span className="text-[#4B5563] font-medium">{extras?.pets || 0}</span>
                </div>
              </div>

              <div className="h-[1px] bg-gray-100 w-full" />

              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center text-[14px] text-[#6B7280]">
                  <div className="flex items-center gap-2">
                    <Calendar size={18} strokeWidth={1.5} />
                    <span>{bookingDateTime?.isValid?.() ? bookingDateTime.format("YYYY-MM-DD") : "-"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={18} strokeWidth={1.5} />
                    <span>{bookingDateTime?.isValid?.() ? bookingDateTime.format("HH:mm") : "-"}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center text-[14px] text-[#111827]">
                  <div className="flex items-center gap-2">
                    <Plane size={18} strokeWidth={1.5} className="rotate-45" />
                    <span className="font-[400]">{flight?.airline || "-"} {flight?.flightNo || ""}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={18} strokeWidth={1.5} />
                    <span className="font-[400]">{flight?.airport?.code || "-"}</span>
                  </div>
                </div>
              </div>

              <div className="h-[1px] bg-gray-100 w-full" />

              {/* Driver Info */}
              <div className="flex flex-col gap-4">
                <p className="text-[14px] font-[400] text-[#111827]">Do you have a driver dropping you off at the airport?</p>
                <p className="text-[14px] font-bold text-[#4B5563] -mt-2">{hasDriver ? "Yes" : "No"}</p>

                {hasDriver && (
                  <div className="flex flex-col gap-3.5 text-[14px]">
                    <div className="flex justify-between items-center">
                      <span className="text-[#6B7280] font-medium">Company Name:</span>
                      <span className="font-bold text-[#111827]">{driver?.companyName || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[#6B7280] font-medium">Confirm Number:</span>
                      <span className="font-bold text-[#111827]">{driver?.confirmationNo || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[#6B7280] font-medium">Driver Name:</span>
                      <span className="font-bold text-[#111827]">{driver?.name || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[#6B7280] font-medium">Contact Details:</span>
                      <span className="font-bold text-[#111827]">{driver?.phoneNo || "-"}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Note */}
          <section className="bg-[#F9FAFB] p-6 rounded-[20px] border border-gray-100 flex flex-col gap-2">
            <h3 className="text-[16px] font-bold text-[#111827]">Note:</h3>
            <p className="text-[14px] text-[#6B7280] font-medium leading-[1.6]">
              {passenger?.note || "No additional notes provided for this booking."}
            </p>
          </section>

          {/* Payment Information */}
          <section className="flex flex-col gap-3">
            <h3 className="text-[16px] font-bold text-[#111827]">Payment Information</h3>
            <div className="border border-gray-200 rounded-[20px] p-6 flex flex-col gap-5">
              <div className="flex justify-between items-center text-[14px]">
                <div className="flex flex-col gap-1.5">
                  <span className="text-[#6B7280] font-medium">Payment Method</span>
                  <span className="font-bold text-[#111827]">{payment?.method || payment?.note || "-"}</span>
                </div>
                <div className="flex flex-col gap-1.5 align-center text-center">
                  <span className="text-[#6B7280] font-medium">Payment ID</span>
                  <span className="font-bold text-[#111827]">{payment?.id || "-"}</span>
                </div>
                <div className="flex flex-col gap-1.5 text-right">
                  <span className="text-[#6B7280] font-medium">Transaction ID</span>
                  <span className="font-bold text-[#111827]">{payment?.transactionId || payment?.receiptId || payment?.id || "-"}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Footer Button - hide for completed bookings */}
          {!isCompleted && (
            <div className="flex justify-end pt-2">
              <button
                onClick={handleAssignConcierge}
                disabled={!bookingData?._id}
                className="bg-[#001C34] text-white font-bold px-10 py-3 rounded-full text-[15px] hover:bg-[#002545] transition-colors"
              >
                Assign Concierge
              </button>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};
