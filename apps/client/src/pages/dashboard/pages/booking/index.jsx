import { useState, useMemo } from "react";
import { Link } from "react-router";
import { BOOKING_STATUS_OPTIONS } from "@config";
import {
  MainHeadingAndCTA,
  RootContainer,
  DateRangePicker,
} from "@ui/components";
import { UserAnalytics } from "../../components/UserAnalytics";
import { useGetDashboardBookingsQuery } from "@ui/api";
import {
  Search,
  Upload,
  ChevronDown,
  Calendar,
  Clock,
  Plane,
  MapPin,
  User,
  Eye,
  Check,
  Navigation,
  CheckCircle2,
  CheckCheck,
  AlertCircle,
  Info,
  Loader2
} from "lucide-react";

// ------------------------- Components -------------------------

function StatusBadge({ status }) {
  const configs = {
    "PENDING": { bg: "bg-[#FFF4E5]", text: "text-[#F59E0B]", icon: AlertCircle },
    "ASSIGNED": { bg: "bg-[#E6F4FF]", text: "text-[#1890FF]", icon: Check },
    "IN PROGRESS": { bg: "bg-[#F9F0FF]", text: "text-[#722ED1]", icon: Loader2 },
    "ON SITE": { bg: "bg-[#F6FFED]", text: "text-[#52C41A]", icon: CheckCircle2 },
    "EN ROUTE": { bg: "bg-[#E6FFFB]", text: "text-[#13C2C2]", icon: Navigation },
    "COMPLETED": { bg: "bg-[#F6FFED]", text: "text-[#52C41A]", icon: CheckCheck },
    "CANCELLED": { bg: "bg-[#FFF1F0]", text: "text-[#F5222D]", icon: Info }
  };

  const config = configs[status] || configs.PENDING;
  const Icon = config.icon;

  return (
    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${config.bg} ${config.text}`}>
      {status}
      <Icon size={14} strokeWidth={3} className={status === "IN PROGRESS" ? "animate-spin" : ""} />
    </div>
  );
}

function PriorityBadge({ priority }) {
  if (!priority) return null;
  const colorMap = {
    "High Priority": "border-[#F5222D] text-[#F5222D] bg-[#FFF1F0]",
    "Medium Priority": "border-[#F59E0B] text-[#F59E0B] bg-[#FFF4E5]",
    "Low Priority": "border-[#52C41A] text-[#52C41A] bg-[#F6FFED]"
  };
  return (
    <div className={`px-3 py-1 rounded-full border text-[11px] font-bold ${colorMap[priority] || "border-gray-200"}`}>
      {priority}
    </div>
  );
}

function BookingCard({ booking }) {
  const transformedBooking = {
    id: booking.bookingId,
    status: booking.status,
    priority: booking.priority,
    serviceType: booking.serviceType,
    passenger: {
      name: booking.passenger?.name || "N/A",
      avatar: booking.passenger?.avatar || null
    },
    airport: booking.airport || "N/A",
    flight: booking.flight || "N/A",
    dateTime: booking.dateTime || "N/A",
    request: booking.request || "No special requests",
    specialServices: booking.specialServices || [],
    concierge: booking.concierge ? {
      name: booking.concierge?.name || "Assigned Concierge",
      avatar: booking.concierge?.avatar || null,
      status: booking.concierge?.status || "Assigned"
    } : null,
    membership: booking.membership || "Standard",
    price: booking.price || "$0",
    paymentStatus: booking.paymentStatus || "Pending",
    date: booking.date || "N/A",
    time: booking.time || "N/A",
    duration: booking.duration || "-"
  };

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-[32px] p-8 shadow-sm hover:shadow-md transition-all">
      {/* Top Header */}
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-4">
          <h3 className="text-[20px] font-bold text-[#1A1A1A]">{transformedBooking.id}</h3>
          <StatusBadge status={transformedBooking.status} />
          <PriorityBadge priority={transformedBooking.priority} />
        </div>
        <div className="text-[13px] text-[#8C8C8C] font-medium">
          Duration: <span className="text-[#1A1A1A] font-bold">{transformedBooking.duration}</span>
        </div>
      </div>

      <div className="text-[14px] text-[#4D4D4D] font-medium mb-6">{transformedBooking.serviceType}</div>

      {/* Main Grid */}
      <div className="grid grid-cols-4 gap-8 mb-8">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[12px] text-[#8C8C8C] font-medium uppercase tracking-wider">
            <User size={14} /> Passenger
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gray-200 overflow-hidden">
              {transformedBooking.passenger.avatar && (
                <img src={transformedBooking.passenger.avatar} alt="" className="w-full h-full object-cover" />
              )}
            </div>
            <span className="text-[14px] font-bold text-[#1A1A1A]">{transformedBooking.passenger.name}</span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[12px] text-[#8C8C8C] font-medium uppercase tracking-wider">
            <MapPin size={14} /> Airport
          </div>
          <div className="text-[14px] font-bold text-[#1A1A1A]">{transformedBooking.airport}</div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[12px] text-[#8C8C8C] font-medium uppercase tracking-wider">
            <Plane size={14} className="rotate-45" /> Flight
          </div>
          <div className="text-[14px] font-bold text-[#1A1A1A]">{transformedBooking.flight}</div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[12px] text-[#8C8C8C] font-medium uppercase tracking-wider">
            <Clock size={14} /> Asst. Date & Time
          </div>
          <div className="text-[14px] font-bold text-[#1A1A1A]">{transformedBooking.dateTime}</div>
        </div>
      </div>

      {/* Request Box */}
      <div className="mb-6">
        <div className="text-[12px] text-[#1A1A1A] font-bold mb-2 uppercase tracking-wider">Request:</div>
        <p className="text-[13px] text-[#4D4D4D] leading-relaxed bg-gray-50/50 p-4 rounded-2xl">
          {transformedBooking.request}
        </p>
      </div>

      {/* Special Services */}
      {transformedBooking.specialServices.length > 0 && (
        <div className="mb-8">
          <div className="text-[12px] text-[#1A1A1A] font-bold mb-3 uppercase tracking-wider">Special Services:</div>
          <div className="flex flex-wrap gap-2">
            {transformedBooking.specialServices.map((service, idx) => (
              <div key={idx} className="bg-white border border-[#E2E8F0] px-4 py-1.5 rounded-full text-[11px] text-[#4D4D4D] font-medium shadow-sm">
                {service}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Assigned Concierge */}
      {transformedBooking.concierge && (
        <div className="mb-8 p-4 bg-[#F8FAFC] rounded-2xl border border-[#EDF2F7]">
          <div className="text-[12px] text-[#1A1A1A] font-bold mb-3 uppercase tracking-wider">Assigned Concierge</div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 overflow-hidden">
              {transformedBooking.concierge.avatar ? (
                <img src={transformedBooking.concierge.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                <User size={16} />
              )}
            </div>
            <div>
              <div className="text-[14px] font-bold text-[#1A1A1A]">{transformedBooking.concierge.name}</div>
              <div className="text-[12px] text-[#8C8C8C] font-medium">{transformedBooking.concierge.status}</div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex justify-between items-center pt-6 border-t border-[#E2E8F0]">
        <div className="flex items-center gap-6">
          <div className="text-[13px] text-[#4D4D4D] font-medium">
            <span className="text-[#1A1A1A] font-bold">{transformedBooking.membership}</span>
            <span className="mx-2">•</span>
            <span className="text-[#1A1A1A] font-bold font-sans">{transformedBooking.price}</span>
            <span className="mx-2">•</span>
            <span className={`font-bold ${transformedBooking.paymentStatus === 'Paid' ? 'text-[#52C41A]' : transformedBooking.paymentStatus === 'Refunded' ? 'text-[#F5222D]' : 'text-blue-500'}`}>{transformedBooking.paymentStatus}</span>
          </div>

          <div className="flex items-center gap-4 text-[13px] text-[#8C8C8C] font-medium">
            <div className="flex items-center gap-1.5"><Calendar size={14} /> {transformedBooking.date}</div>
            <div className="flex items-center gap-1.5"><Clock size={14} /> {transformedBooking.time}</div>
          </div>
        </div>

        <Link to={`/dashboard/booking/${booking._id}`} className="flex items-center gap-2 text-[#4D4D4D] text-[13px] font-bold hover:text-primary transition-colors">
          View Details
          <div className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center">
            <Eye size={14} />
          </div>
        </Link>
      </div>
    </div>
  );
}

// ------------------------- Main Page -------------------------

export function DashboardBooking() {
  const [activeTab, setActiveTab] = useState("upcoming");
  const [searchValue, setSearchValue] = useState("");
  const [status, setStatus] = useState("");
  const [dateRange, setDateRange] = useState({ start: null, end: null });
  // Fetch bookings with filters
  const { data: bookingsResponse, isLoading: bookingsLoading, isFetching } = useGetDashboardBookingsQuery({
    tab: activeTab,
    status: status || undefined,
    search: searchValue?.trim() || undefined,
    startDate: dateRange.start || undefined,
    endDate: dateRange.end || undefined,
    page: 1,
    limit: 100
  });

  const bookings = bookingsResponse?.data || [];
  const summaryCounts = bookingsResponse?.summary?.counts || {};
  const pagination = bookingsResponse?.pagination;

  const handleExport = () => {
    // Generate CSV content
    const headers = ["Booking ID", "Status", "Service Type", "Passenger", "Airport", "Flight", "Date", "Time", "Price"];
    const csvContent = [
      headers.join(","),
      ...bookings.map(b => [
        `"${b.bookingId}"`,
        `"${b.status}"`,
        `"${b.serviceType}"`,
        `"${b.passenger?.name || 'N/A'}"`,
        `"${b.airport || 'N/A'}"`,
        `"${b.flight || 'N/A'}"`,
        `"${b.date || 'N/A'}"`,
        `"${b.time || 'N/A'}"`,
        `"${b.price || '$0'}"`
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `bookings_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const tabCounts = useMemo(() => ({
    upcoming: Number(summaryCounts.upcoming || 0),
    past: Number(summaryCounts.past || 0),
    cancelled: Number(summaryCounts.cancelled || 0),
  }), [summaryCounts]);

  const isLoading = bookingsLoading || isFetching;

  return (
    <RootContainer>
      {/* Header & Stats */}
      <MainHeadingAndCTA
        heading="Booking"
        description="Here’s a summary of your booking activities."
      />
      <UserAnalytics />

      <div className="py-6 px-4">
        {/* Tabs and Content */}
        <div className="bg-white rounded-[40px] border border-[#E2E8F0] p-5 shadow-sm min-h-[800px]">

          {/* Custom Tabs */}
          <div className="flex bg-[#F1F3F4] w-fit p-1.5 rounded-[32px] mb-10 mx-auto md:mx-0">
            {(["upcoming", "past", "cancelled"]).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-10 py-3.5 rounded-[28px] text-[15px] font-bold transition-all capitalize ${activeTab === tab
                  ? "bg-white text-[#001C34] shadow-sm"
                  : "text-[#8C8C8C] hover:text-[#4D4D4D]"
                  }`}
              >
                {tab} ({tabCounts[tab]})
              </button>
            ))}
          </div>

          {/* Filters Toolbar */}
          <div className="flex flex-col lg:flex-row justify-between gap-6 mb-10">
            <div className="relative flex-1 max-w-lg">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Look up your booking using the ID"
                className="w-full bg-white border border-[#E2E8F0] rounded-2xl py-3.5 pl-12 pr-4 text-[14px] font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-gray-400"
              />
            </div>

            <div className="flex flex-wrap gap-4 items-center">
              {/* All Status Dropdown */}
              <div className="relative group">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="appearance-none flex items-center justify-between gap-4 px-5 py-3.5 border border-[#E2E8F0] rounded-2xl min-w-[170px] text-[14px] font-medium text-[#4D4D4D] bg-white hover:bg-gray-50 transition-all focus:outline-none cursor-pointer"
                >
                  <option value="">All Status</option>
                  {BOOKING_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="text-gray-400 absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Date Range Picker */}
              <DateRangePicker
                selectedDate={dateRange}
                selectedDateSet={setDateRange}
                className="!bg-white !border !border-[#E2E8F0] !rounded-2xl !px-5 !py-3.5 !h-auto !w-auto !text-[14px] !font-medium !text-[#4D4D4D] hover:!bg-gray-50 !transition-all"
              />

              {/* Export Button */}
              <button
                onClick={handleExport}
                className="flex items-center gap-3 px-6 py-3.5 border border-[#E2E8F0] rounded-2xl text-[14px] font-medium text-[#4D4D4D] hover:bg-gray-50 transition-all bg-white shadow-sm"
              >
                Export
                <Upload size={18} className="text-gray-400" />
              </button>
            </div>
          </div>

          {/* Bookings List */}
          <div className="flex flex-col gap-8">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 size={40} className="text-primary animate-spin mb-4" />
                <p className="text-[14px] text-[#8C8C8C] font-medium">Loading bookings...</p>
              </div>
            ) : bookings.length > 0 ? (
              bookings.map((booking) => (
                <BookingCard key={booking._id} booking={booking} />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="bg-gray-50 p-6 rounded-full mb-4">
                  <Search size={40} className="text-gray-300" />
                </div>
                <h3 className="text-[18px] font-bold text-[#1A1A1A] mb-1">No bookings found</h3>
                <p className="text-[14px] text-[#8C8C8C] font-medium">There are no bookings in this category at the moment.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </RootContainer>
  );
}
