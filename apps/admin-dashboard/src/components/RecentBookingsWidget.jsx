import { Spinner, EmptyContent } from "@ui/components";
import { getFullName } from "@ui/utils";
import dayjs from "@ui/lib/dayjs";
import { MapPin, ChevronRight } from "lucide-react";
import { Link, useNavigate } from "react-router";

export function RecentBookingsWidget({ bookings = [], loading }) {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 flex items-center justify-center min-h-[300px]">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col gap-6">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-xl font-bold text-gray-800">Recent Bookings</h3>
          <p className="text-gray-500 text-sm">Latest customer bookings and their status</p>
        </div>
        <Link to="/bookings" className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
          View More <ChevronRight size={16} />
        </Link>
      </div>

      {bookings.length > 0 ? (
        <div className="flex flex-col gap-3">
          {bookings.map((booking) => (
            <div
              key={booking._id}
              onClick={() => navigate("/bookings")}
              className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className={`w-2.5 h-2.5 rounded-full ${getStatusColor(booking.status)}`} />
                <div>
                  <div className="font-semibold text-gray-800 text-sm">{getFullName(booking.customer || {})}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{booking._id} • {booking.serviceType}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-gray-700 text-xs flex items-center justify-end gap-1">
                  <MapPin size={14} className="text-gray-400" /> {booking.flight?.airportCode}
                </div>
                <div className="text-xs text-gray-400 mt-1">{dayjs(booking.createdAt).fromNow()}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <EmptyContent heading="No bookings" />
        </div>
      )}
    </div>
  );
}

function getStatusColor(status) {
  switch (status) {
    case 'COMPLETED': return 'bg-green-500';
    case 'ACTIVE': return 'bg-green-500';
    case 'PENDING': return 'bg-yellow-500';
    case 'CANCELLED': return 'bg-red-500';
    default: return 'bg-gray-500';
  }
}
