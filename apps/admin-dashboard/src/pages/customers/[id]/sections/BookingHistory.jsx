import { Calendar, Clock, Plane, Eye, CheckCircle } from "lucide-react";
import dayjs from "@ui/lib/dayjs";
import { useNavigate } from "react-router";
import { useCurrency } from "@ui/hooks";
import { useDayjs } from "@ui/lib";

const statusClasses = {
  COMPLETED: "bg-green-50 border-green-100 text-green-600",
  ACTIVE: "bg-blue-50 border-blue-100 text-blue-600",
  PENDING: "bg-orange-50 border-orange-100 text-orange-600",
  CANCELLED: "bg-red-50 border-red-100 text-red-600",
  ADMIN_REVIEW: "bg-gray-50 border-gray-200 text-gray-600",
};

const formatStatus = (status) => {
  const raw = String(status || "");
  return raw
    .split("_")
    .map(word => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");
};

export function BookingHistory({ bookings = [], isLoading = false }) {
  const navigate = useNavigate();
  const { formatCurrency } = useCurrency();
  const { dayjstz } = useDayjs();

  return (
    <div className="bg-white rounded-[32px] border border-gray-100 p-10 shadow-sm flex flex-col gap-8">
      <h3 className="text-[24px] font-bold text-[#111827]">Booking History</h3>

      <div className="flex flex-col gap-6">
        {isLoading ? (
          [1, 2, 3].map(i => <div key={i} className="border border-gray-100 rounded-[20px] h-[132px] animate-pulse" />)
        ) : bookings.length === 0 ? (
          <p className="text-gray-500 text-[14px]">No bookings found for this customer.</p>
        ) : (
          bookings.map(booking => {
            const dt = booking?.flight?.dateTime ? dayjstz(booking.flight.dateTime) : null;
            const status = String(booking?.status || "PENDING");
            const statusUi = statusClasses[status] || "bg-gray-50 border-gray-200 text-gray-600";

            return (
              <div key={booking._id} className="border border-gray-100 rounded-[20px] p-6 hover:shadow-md transition-all flex flex-col gap-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex flex-col gap-2">
                    <h4 className="text-[20px] font-bold text-[#111827]">{booking?.bookingId || "-"}</h4>
                    <div className="flex flex-wrap items-center gap-6 text-[13px] text-[#6B7280]">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-gray-400" />
                        <span>{dt?.isValid?.() ? dt.format("YYYY-MM-DD") : "-"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock size={16} className="text-gray-400" />
                        <span>{dt?.isValid?.() ? dt.format("HH:mm") : "-"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Plane size={16} className="text-gray-400" />
                        <span>{`${booking?.flight?.airline || "-"} ${booking?.flight?.flightNo || ""}`.trim()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <button onClick={() => navigate("/bookings")} className="text-gray-400 hover:text-[#409EDB] transition-colors p-2">
                      <Eye size={22} />
                    </button>
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-full border ${statusUi}`}>
                      <span className="text-[13px] font-bold">{formatStatus(status)}</span>
                      <div className="flex items-center justify-center rounded-full w-4 h-4 bg-current">
                        <CheckCircle size={10} className="text-white" />
                      </div>
                    </div>
                    <div className="text-[24px] font-bold text-[#111827] min-w-[80px] text-right">{formatCurrency(booking?.price?.basePrice, booking?.price?.currency)}</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-8 pt-4 border-t border-gray-50 text-[14px]">
                  <div className="flex items-center gap-2">
                    <span className="text-[#111827] font-bold">Concierge:</span>
                    <span className="text-[#6B7280]">{booking?.concierge ? `${booking.concierge.firstName || ""} ${booking.concierge.lastName || ""}`.trim() : "Not Assigned"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#111827] font-bold">Service Type:</span>
                    <span className="text-[#6B7280]">{booking?.serviceType || "-"}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
