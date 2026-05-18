import { Button, Container, EmptyContent, Spinner, StatusChip, Tooltip } from "..";
import { useGetRecentActivityBookingsQuery } from "../../api";
import { Calendar, Clock8, Eye, Plane } from "lucide-react";
import { getFullName } from "../../utils";
import { Link } from "react-router";
import dayjs from "../../lib/dayjs";

/**
 * @param {object} props
 * @param {string} props.userId
 * @param {string} props.heading
 * @param {string} [props.description]
 * @param {boolean} [props.allowViewDetails]
 * @param {Array<object>} [props.bookings] - Optional pre-fetched or mock bookings to render.
 */
export function RecentBookingActivity({ heading, description, userId, allowViewDetails, bookings: bookingsProp }) {
  const { data, isLoading, isFetching } = useGetRecentActivityBookingsQuery(
    userId && !bookingsProp ? { user: userId } : undefined,
    { skip: Boolean(bookingsProp) }
  );

  const bookings = bookingsProp || data?.data || [];
  const loading = bookingsProp ? false : isLoading || isFetching;

  return (
    <Container heading={heading} description={description} className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm mt-8">
      {loading ? (
        <Spinner containerClassName="min-h-96" />
      ) : bookings?.length ? (
        <div className="flex flex-col gap-4">
          {bookings?.map((booking, index) => {
            return <RecentActivityRow {...booking} key={index} allowViewDetails={allowViewDetails} />;
          })}
        </div>
      ) : (
        <EmptyContent containerClassName="min-h-96" heading="No Recent Activity" description="No booking history for this user" />
      )}
    </Container>
  );
}

function formatBookingAmount({ price, priceAmount, priceCurrency }) {
  if (typeof price === "string" && price.trim()) return price;

  if (typeof priceAmount === "number" && Number.isFinite(priceAmount)) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: priceCurrency || "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(priceAmount);
  }

  if (typeof price === "number" && Number.isFinite(price)) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: priceCurrency || "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(price);
  }

  const basePrice = price?.basePrice;
  if (typeof basePrice === "number" && Number.isFinite(basePrice)) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: price?.currency || priceCurrency || "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(basePrice);
  }

  return "$0";
}

function RecentActivityRow({ _id, bookingId, status, serviceType, concierge, flight, date, time, price, priceAmount, priceCurrency, allowViewDetails }) {
  const flightDateTime = flight?.dateTime ? dayjs(flight.dateTime) : null;
  const displayAmount = formatBookingAmount({ price, priceAmount, priceCurrency });
  const displayDate = date || (flightDateTime?.isValid() ? flightDateTime.format("YYYY-MM-DD") : "-");
  const displayTime = time || (flightDateTime?.isValid() ? flightDateTime.format("HH:mm") : "-");
  const displayFlight = typeof flight === "string" ? flight : (flight?.airline || flight?.flightNo || "-");
  const conciergeName = concierge?.name || getFullName(concierge) || "-";

  return (
    <div className="rounded-xl border border-gray-100 p-6 bg-white hover:border-gray-200 transition-colors">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">

        {/* Left Column: 3 Rows */}
        <div className="flex flex-col gap-3 w-full">
          {/* Row 1: ID */}
          <div className="text-[20px] font-bold text-[#001C34]">
            {bookingId || _id}
          </div>

          {/* Row 2: Date, Time, Flight */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[#6B7280]">
            <div className="flex items-center gap-2 text-[15px]">
              <Calendar size={18} strokeWidth={1.5} />
              {displayDate}
            </div>

            <div className="flex items-center gap-2 text-[15px]">
              <div className="w-[18px] flex justify-center">
                <Clock8 size={18} strokeWidth={1.5} />
              </div>
              {displayTime}
            </div>

            <div className="flex items-center gap-2 text-[15px]">
              <Plane size={18} strokeWidth={1.5} />
              {displayFlight}
            </div>
          </div>

          {/* Row 3: Concierge, Service Type */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[16px]">
            <div>
              <span className="font-bold text-[#374758]">Concierge:</span> <span className="text-[#6B7280] ml-1">{conciergeName}</span>
            </div>
            <div>
              <span className="font-bold text-[#374758]">Service Type:</span> <span className="text-[#6B7280] ml-1">{serviceType}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Actions & Price */}
        <div className="flex items-center gap-5 shrink-0">
          <Tooltip closeDelay={0} content="View Details">
            <Button hidden={!allowViewDetails} fit as={Link} to={`/dashboard/booking/${_id}`} isIconOnly size="sm" variant="light" className="text-[#409EDB] min-w-8 w-8 h-8 data-[hover=true]:bg-gray-100">
              <Eye size={20} />
            </Button>
          </Tooltip>

          <StatusChip status={status} />

          <div className="text-[#001C34] font-bold text-[28px] tabular-nums tracking-tight">
            {displayAmount}
          </div>
        </div>

      </div>
    </div>
  );
}
