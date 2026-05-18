import { Link, useParams } from "react-router";
import { useEffect, useState, useRef } from "react";
import SuccessSvg from "@ui/assets/svg/success.svg";
import { Loader, InvalidToken } from "@ui/components";
import { capitalizeFirst } from "@ui/utils";
import { useGetDashboardBookingByIdQuery, useLazyGetBookingStatusQuery } from "@ui/api";

function formatAirportLabel(airport) {
  if (!airport) return "-";
  if (typeof airport === "string") return airport;

  const code = airport.code || airport.iata || airport.icao;
  if (airport.name && code) return `${airport.name} (${code})`;
  return airport.name || code || "-";
}

function formatFlightLabel(flight) {
  if (!flight) return "-";
  if (typeof flight === "string") return flight;

  const flightNumber = flight.flightNumber || flight.flightNo || flight.code;
  const airline = typeof flight.airline === "string" ? flight.airline : flight.airline?.name;

  if (airline && flightNumber) return `${airline} ${flightNumber}`;
  return flightNumber || airline || "-";
}

function formatPackageLabel(booking) {
  const value = booking?.package || booking?.membership;
  if (!value) return "-";
  if (typeof value === "string") return value;
  return value.name || value.title || value.type || "-";
}

export function ThankYouPage() {
  const { id } = useParams();
  if (!id || id.length < 24) return <InvalidToken />;

  const [getBookingStatus] = useLazyGetBookingStatusQuery();
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [valid, setValid] = useState(false);
  const hasConfirmed = useRef(false);
  const [shouldFetch, setShouldFetch] = useState(false);
  
  const { data: bookingResponse } = useGetDashboardBookingByIdQuery(
    { id },
    { skip: !shouldFetch }
  );
  const booking = bookingResponse?.data || null;

  useEffect(() => {
    sessionStorage.removeItem("booking");
  }, []);

  useEffect(() => {
    if (!id || id.length < 24) return;

    let interval;
    let timeout;
    const PENDING_STATUS = "PENDING";

    const fetchStatus = async () => {
      try {
        const res = await getBookingStatus({ id }).unwrap();
        setValid(true);
        
        // Only update status if we haven't confirmed yet
        if (!hasConfirmed.current && res.status !== PENDING_STATUS) {
          setStatus(res.status);
          hasConfirmed.current = true;
          setShouldFetch(true);
          clearInterval(interval);
        } else if (res.status === PENDING_STATUS) {
          setStatus(res.status);
        }

        return res.status;
      } catch {
        setValid(false);
        clearInterval(interval);
      } finally {
        setLoading(false);
      }
    };

    const init = async () => {
      const first = await fetchStatus();
      if (first !== PENDING_STATUS) return;
      interval = setInterval(fetchStatus, 3000);
      timeout = setTimeout(() => clearInterval(interval), 45000);
    };

    init();

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [getBookingStatus, id]);

  if (loading) return <Loader />;
  if (!valid) return <InvalidToken />;

  const isConfirmed = hasConfirmed.current && status !== "PENDING";
  const displayStatus = !hasConfirmed.current 
    ? "Confirming..." 
    : status === "PENDING" 
      ? "Pending Payment" 
      : booking?.billing?.paymentStatus || capitalizeFirst(status);
  
  const passengerName = booking?.passenger?.firstName && booking?.passenger?.lastName
    ? `${booking.passenger.firstName} ${booking.passenger.lastName}`
    : booking?.passenger?.firstName || booking?.passenger?.lastName || "-";
  
  const airportLabel = formatAirportLabel(booking?.flight?.airport || booking?.airport);
  const flightLabel = formatFlightLabel(booking?.flight);
  const packageLabel = formatPackageLabel(booking);

  const detailRows = [
    ["Booking ID", booking?.bookingId || booking?.id || id],
    ["Status", displayStatus],
    ["Passenger", passengerName],
    ["Flight", flightLabel],
    ["Airport", airportLabel],
    ["Package", packageLabel],
    ["Transaction ID", booking?.billing?.transactionId || "-"],
  ];

  return (
    <div className="bg-[#f4f6fa] min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-[620px] rounded-[28px] bg-white shadow-[0_18px_50px_rgba(15,23,42,0.08)] border border-[#E5E7EB] overflow-hidden">
        <div className="px-6 sm:px-10 pt-10 pb-6 text-center border-b border-[#EEF2F7]">
          <img src={SuccessSvg} className="size-20 mx-auto" />
          <div className="text-[34px] font-bold text-[#001C34] mt-4">Booking Confirmed!</div>
          <div className="text-[#667085] mt-2 text-[15px]">
            {isConfirmed
              ? "Your booking has been confirmed. Our team will ensure a seamless airport experience for your arrival."
              : status === "PENDING"
                ? "We are confirming your payment. This usually takes a few seconds."
                : "Confirming your booking..."}
          </div>
        </div>

        <div className="px-6 sm:px-10 py-6">
          <div className="rounded-[18px] border border-[#EEF2F7] overflow-hidden">
            {detailRows.map(([label, value], index) => (
              <div
                key={label}
                className={`flex items-center justify-between gap-4 px-4 sm:px-5 py-3 ${index !== detailRows.length - 1 ? "border-b border-[#F3F4F6]" : ""}`}
              >
                <div className="text-[#6B7280] text-[14px]">{label}:</div>
                <div className="text-[#001C34] text-[14px] font-semibold text-right">{value}</div>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-[16px] bg-[#EEF7FF] text-[#47749B] px-4 py-3 text-[13px]">
            Confirmation and status updates will be available in your dashboard.
          </div>

          <div className="mt-6">
            <div className="font-bold text-[#001C34] mb-2">What&apos;s Next?</div>
            <ul className="list-disc pl-5 text-[14px] text-[#4B5563] space-y-1.5">
              <li>A concierge will be assigned within 24 hours.</li>
              <li>You&apos;ll receive updates via email and SMS.</li>
              <li>Track your service in real time on the booking dashboard.</li>
            </ul>
          </div>

          <div className="mt-6 text-[14px] text-[#4B5563]">
            <div className="font-bold text-[#001C34] mb-1">Support Contact</div>
            <div>24/7 Customer Service: +1 800 705 5518</div>
            <div>Email: info@worldwidegreeter.com</div>
          </div>

          <div className="mt-6 text-[12px] text-[#6B7280] border-t border-[#EEF2F7] pt-4">
            <span className="font-bold text-[#001C34]">Cancellation Policy:</span> Enjoy the flexibility of free cancellation up to 24 hours prior to your scheduled service.
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Link
              to="/"
              className="flex-1 h-12 rounded-full border border-[#D0D5DD] text-[#344054] font-semibold flex items-center justify-center"
            >
              Close
            </Link>
            <Link
              to="/dashboard/booking"
              className="flex-1 h-12 rounded-full bg-[#001C34] text-white font-semibold flex items-center justify-center"
            >
              View My Trips
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
