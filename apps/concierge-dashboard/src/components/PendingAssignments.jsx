import { Link } from "react-router";
import { MapPin, Plane, Clock, Calendar, Eye, AlertCircle, CheckCircle2 } from "lucide-react";
import { useGetConciergeAssignmentsQuery } from "@ui/api";
import { useSocketListeners } from "@ui/socket";
import { SOCKET_EVENTS } from "@config";

function getAssignmentDisplayStatus(booking) {
  if (booking?.status === "CANCELLED") return "Rejected";

  switch (booking?.dispatchStatus) {
    case "COMPLETED":
    case "DONE":
      return "Completed";
    case "ACCEPTED":
      return "Accepted";
    case "ASSIGNED":
    case "PENDING":
    case "UNASSIGNED":
      return "Pending";
    case "IN_PROGRESS":
    case "EN_ROUTE":
    case "ON_SITE":
    case "WITH_CLIENT":
      return "Active";
    default:
      break;
  }

  switch (booking?.status) {
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Rejected";
    case "ACTIVE":
      return "Active";
    case "PENDING":
    case "ADMIN_REVIEW":
      return booking?.dispatchStatus === "ACCEPTED" ? "Accepted" : "Pending";
    default:
      return "Pending";
  }
}

function BookingCard({ booking }) {
  const displayStatus = getAssignmentDisplayStatus(booking);
  const isPending = displayStatus === "Pending";
  
  // Map API response to component format
  const passengerName = `${booking.passenger?.firstName || ""} ${booking.passenger?.lastName || ""}`.trim();
  const airportCode = booking.flight?.airport?.code || "N/A";
  const flightNumber = `${booking.flight?.airline || ""} ${booking.flight?.flightNo || ""}`.trim();
  const assignmentDateTime = booking.assignment?.assignedAt 
    ? new Date(booking.assignment.assignedAt).toLocaleString('en-US', { 
        month: 'short', 
        day: '2-digit', 
        year: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    : "N/A";
  const flightDateTime = booking.flight?.dateTime
    ? new Date(booking.flight.dateTime).toLocaleString('en-US', { 
        month: '2-digit', 
        day: '2-digit', 
        year: 'numeric' 
      })
    : "N/A";
  const flightTime = booking.flight?.dateTime
    ? new Date(booking.flight.dateTime).toLocaleString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true
      })
    : "N/A";

  return (
    <div className="bg-white rounded-[24px] border border-gray-100 p-6 shadow-sm hover:border-gray-200 transition-all flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-[24px] font-bold text-[#001C34]">{booking.bookingId}</h3>

          <div className={`px-4 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 border uppercase ${
            isPending
              ? "bg-[#FFF6E9] text-[#FFA726] border-[#FFF6E9]"
              : "bg-[#F0F7FF] text-[#0070F3] border-[#D0E5FF]"
            }`}>
            {displayStatus}
            {isPending ? <AlertCircle size={14} /> : <CheckCircle2 size={14} />}
          </div>

          <div className="bg-[#FFF1F1] text-[#F5222D] border-[#FFA39E] px-4 py-1.5 rounded-full text-[11px] font-bold border uppercase">
            High Priority
          </div>
        </div>
        <div className="text-[#64748B] text-[13px] font-medium">Duration: -</div>
      </div>

      <div className="text-[15px] font-bold text-[#334155]">{booking.serviceType}</div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="flex items-start gap-3">
          <div className="size-10 rounded-full overflow-hidden flex-shrink-0">
            <img 
              src={`https://i.pravatar.cc/150?u=${passengerName}`} 
              alt="" 
              className="w-full h-full object-cover" 
            />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-wider text-[#94A3B8] font-bold">Passenger</span>
            <span className="text-[14px] font-bold text-[#001C34]">{passengerName || "N/A"}</span>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="size-10 rounded-full bg-gray-50 flex items-center justify-center text-[#94A3B8] flex-shrink-0">
            <MapPin size={20} />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-wider text-[#94A3B8] font-bold">Airport</span>
            <span className="text-[14px] font-bold text-[#001C34]">{airportCode}</span>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="size-10 rounded-full bg-gray-50 flex items-center justify-center text-[#94A3B8] flex-shrink-0">
            <Plane size={20} className="-rotate-45" />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-wider text-[#94A3B8] font-bold">Flight</span>
            <span className="text-[14px] font-bold text-[#001C34]">{flightNumber}</span>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="size-10 rounded-full bg-gray-50 flex items-center justify-center text-[#94A3B8] flex-shrink-0">
            <Clock size={20} />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-wider text-[#94A3B8] font-bold">Assig. Date & Time</span>
            <span className="text-[14px] font-bold text-[#001C34]">{assignmentDateTime}</span>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-[13px] font-bold text-[#001C34]">Request:</div>
        <p className="text-[13px] text-[#64748B] leading-relaxed max-w-4xl">
          {booking.passenger?.note || "No special requests"}
        </p>
      </div>

      {booking.passenger?.specialServices && booking.passenger.specialServices.length > 0 && (
        <div className="space-y-3">
          <div className="text-[13px] font-bold text-[#001C34]">Special Services:</div>
          <div className="flex flex-wrap gap-2">
            {booking.passenger.specialServices.map((service, i) => (
              <span key={i} className="px-4 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-full text-[11px] font-bold text-[#475569]">
                {service}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="pt-6 border-t border-[#F1F5F9] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-[14px] text-[#64748B] font-medium">
          <span className="flex items-center gap-1.5 font-bold text-[#001C34]">You will earn</span>
          <span className="size-1.5 rounded-full bg-gray-300" />
          <span className="text-[#1E8E3E] font-bold">${(booking.financials?.conciergeEarnings ?? booking.payoutSnapshot?.breakdown?.finalPayout ?? 0).toFixed(2)}</span>
          <span className="size-1.5 rounded-full bg-gray-300" />
          <span className="text-[#D97706] font-bold">{booking.pricingSnapshot?.input?.packageTier || "N/A"}</span>
          <span className="size-1.5 rounded-full bg-gray-300" />
          <span className="flex items-center gap-2"><Calendar size={14} /> {flightDateTime}</span>
          <span className="size-1.5 rounded-full bg-gray-300" />
          <span className="flex items-center gap-2"><Clock size={14} /> {flightTime}</span>
        </div>

        <Link
          to={`/assignments/${booking._id}`}
          className="flex items-center gap-2 px-6 py-2 bg-white border border-[#E2E8F0] rounded-full text-[13px] font-bold text-[#64748B] hover:bg-gray-50 transition-all shadow-sm"
        >
          View Assignment Details
          <Eye size={18} />
        </Link>
      </div>
    </div>
  );
}

export function PendingAssignments() {
  const { data, isLoading, isError, refetch } = useGetConciergeAssignmentsQuery({ 
    page: 1, 
    limit: 10, 
    status: "upcoming" 
  });

  useSocketListeners({
    [SOCKET_EVENTS.CACHE_INVALIDATE]: (_socket, payload) => {
      if (payload?.type === "Bookings") {
        refetch();
      }
    },
  });

  const assignments = data?.data?.data || [];
  const pendingAssignments = assignments.filter(assignment => getAssignmentDisplayStatus(assignment) === "Pending");

  if (isLoading) {
    return (
      <div className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm mt-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-[24px] font-black text-[#001C34]">Pending Assignments</h2>
        </div>
        <div className="flex flex-col gap-6">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="bg-gray-50 rounded-[24px] p-6 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm mt-8">
        <div className="bg-red-50 border border-red-200 rounded-[24px] p-6 text-center">
          <p className="text-red-600 font-medium">Failed to load assignments. Please try again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm mt-8">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-[24px] font-black text-[#001C34]">
          Pending Assignments ({pendingAssignments.length})
        </h2>
      </div>

      {pendingAssignments.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-[#64748B] text-[15px] font-medium">No pending assignments at the moment.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-[24px]">
          {pendingAssignments.map(assignment => (
            <BookingCard key={assignment._id} booking={assignment} />
          ))}
        </div>
      )}
    </div>
  );
}
