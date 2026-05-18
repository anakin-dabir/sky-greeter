import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router";
import { MainHeadingAndCTA, RootContainer, EmptyContent, Input } from "@ui/components";
import { AssignmentCard } from "./components/AssignmentCard";
import { Search, Calendar, Upload } from "lucide-react";
import { cn } from "@ui/utils";
import { useGetConciergeAssignmentsQuery } from "@ui/api";
import { useSocketListeners } from "@ui/socket";
import { SOCKET_EVENTS } from "@config";

const STATUS_FILTERS = [
  { label: "All Status", value: "all" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Accepted", value: "Accepted" },
  { label: "In Progress", value: "Active" },
  { label: "Completed", value: "Completed" },
  { label: "Rejected", value: "Rejected" },
];

function mapAssignmentDisplayStatus(assignment) {
  if (assignment?.status === "CANCELLED") return "Rejected";

  switch (assignment?.dispatchStatus) {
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

  switch (assignment?.status) {
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Rejected";
    case "ACTIVE":
      return "Active";
    case "PENDING":
    case "ADMIN_REVIEW":
      return assignment?.dispatchStatus === "ACCEPTED" ? "Accepted" : "Pending";
    default:
      return "Pending";
  }
}

function formatAssignmentDuration(assignment) {
  const seconds = assignment?.assignment?.serviceDurationSeconds;
  if (typeof seconds === "number" && Number.isFinite(seconds)) {
    const totalMinutes = Math.floor(seconds / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    if (!hours && !minutes) return "0m";
    if (!hours) return `${minutes}m`;
    if (!minutes) return `${hours}h`;
    return `${hours}h-${String(minutes).padStart(2, "0")}m`;
  }

  if (assignment?.status === "COMPLETED" && assignment?.assignment?.startedAt) {
    const end = assignment?.assignment?.completedAt || assignment?.updatedAt;
    if (end) {
      const diffMinutes = Math.max(0, Math.floor((new Date(end).getTime() - new Date(assignment.assignment.startedAt).getTime()) / 60000));
      const hours = Math.floor(diffMinutes / 60);
      const minutes = diffMinutes % 60;
      if (!hours && !minutes) return "0m";
      if (!hours) return `${minutes}m`;
      if (!minutes) return `${hours}h`;
      return `${hours}h-${String(minutes).padStart(2, "0")}m`;
    }
  }

  return null;
}

function matchesTab(status, activeTab) {
  if (activeTab === "completed") return status === "Completed";
  if (activeTab === "rejected") return status === "Rejected";
  return status !== "Completed" && status !== "Rejected";
}

const DUMMY_ASSIGNMENTS = [
  {
    id: "1",
    bookingId: "WG2026- FGDH34JF",
    serviceType: "Arrival Service",
    status: "Pending",
    priority: "High Priority",
    price: 200,
    tier: "Gold",
    duration: null,
    passenger: { name: "Ezekiel Olayiwola" },
    airport: "DEN",
    flightNo: "UA 345423",
    assigDateTime: "Feb 23, 2026 14:32",
    request: "Client mentioned they have mobility assistance requirements. Please ensure vehicle accessibility.",
    specialServices: ["Wheelchair Assistance", "Premium Lounge Access", "Unaccompanied Minor Service"],
    date: "02-20-2026",
    time: "7:30 PM",
    isFlagged: false,
  },
  {
    id: "2",
    bookingId: "WG2026- FGHJ56KL",
    serviceType: "Departure Service",
    status: "Accepted",
    priority: "Medium Priority",
    price: 260,
    tier: "Premium",
    duration: null,
    passenger: { name: "Ezekiel Olayiwola" },
    airport: "LAX",
    flightNo: "AA 987654",
    assigDateTime: "Feb 24, 2026 09:00",
    request: "The client requires special accommodations due to a hearing impairment. Please ensure that the driver is informed and equipped with appropriate communication devices to facilitate easy interaction.",
    specialServices: ["Wheelchair Assistance", "Premium Lounge Access", "Unaccompanied Minor Service"],
    date: "02-21-2026",
    time: "5:00 PM",
    isFlagged: true,
  },
  {
    id: "3",
    bookingId: "WG2026- QWERTY78",
    serviceType: "Ground Transportation",
    status: "Active",
    priority: "Low Priority",
    price: 280,
    tier: "Premium",
    duration: "3h-35m",
    passenger: { name: "Ezekiel Olayiwola" },
    airport: "LAX",
    flightNo: "AA 987654",
    assigDateTime: "Feb 24, 2026 09:00",
    request: "The client requires special accommodations due to a hearing impairment. Please ensure that the driver is informed and equipped with appropriate communication devices to facilitate easy interaction.",
    specialServices: ["Wheelchair Assistance", "Premium Lounge Access", "Unaccompanied Minor Service"],
    date: "01-20-2026",
    time: "7:30 PM",
    isFlagged: true,
  },
  {
    id: "4",
    bookingId: "WG2026- ZXC12345",
    serviceType: "Connection Services",
    status: "Active",
    priority: "High Priority",
    price: 240,
    tier: "Gold",
    duration: null,
    passenger: { name: "Ezekiel Olayiwola" },
    airport: "LAX",
    flightNo: "AA 987654",
    assigDateTime: "Feb 24, 2026 09:00",
    request: "The client requires special accommodations due to a hearing impairment. Please ensure that the driver is informed and equipped with appropriate communication devices to facilitate easy interaction.",
    specialServices: ["Wheelchair Assistance", "Premium Lounge Access", "Unaccompanied Minor Service"],
    date: "02-20-2026",
    time: "7:30 PM",
    isFlagged: true,
  },
  {
    id: "5",
    bookingId: "WG2026- ZXC12345",
    serviceType: "Curbside Coordination",
    status: "Active",
    priority: "Medium Priority",
    price: 220,
    tier: "Gold",
    duration: null,
    passenger: { name: "Ezekiel Olayiwola" },
    airport: "LAX",
    flightNo: "AA 987654",
    assigDateTime: "Feb 24, 2026 09:00",
    request: "The client requires special accommodations due to a hearing impairment. Please ensure that the driver is informed and equipped with appropriate communication devices to facilitate easy interaction.",
    specialServices: ["Wheelchair Assistance", "Premium Lounge Access", "Unaccompanied Minor Service"],
    date: "02-20-2026",
    time: "7:30 PM",
    isFlagged: true,
  },
  {
    id: "6",
    bookingId: "WG2026- FGHJ56KL",
    serviceType: "Departure Service",
    status: "Completed",
    priority: null,
    price: 205,
    tier: "Gold",
    duration: "3h-35m",
    passenger: { name: "Ezekiel Olayiwola" },
    airport: "DEN",
    flightNo: "UA 346423",
    assigDateTime: "Feb 23, 2026 14:32",
    request: "Client mentioned they have mobility assistance requirements. Please ensure vehicle accessibility.",
    specialServices: ["Wheelchair Assistance", "Premium Lounge Access", "Unaccompanied Minor Service"],
    date: "02-23-2026",
    time: "7:30 PM",
    isFlagged: true,
  },
  {
    id: "7",
    bookingId: "WG2026- FGHJ56KL",
    serviceType: "Departure Service",
    status: "Completed",
    priority: null,
    price: 260,
    tier: "Premium",
    duration: "3h-35m",
    passenger: { name: "Ezekiel Olayiwola" },
    airport: "LAX",
    flightNo: "AA 987654",
    assigDateTime: "Feb 24, 2026 09:00",
    request: "The client requires special accommodations due to a hearing impairment. Please ensure that the driver is informed and equipped with appropriate communication devices to facilitate easy interaction.",
    specialServices: ["Wheelchair Assistance", "Premium Lounge Access", "Unaccompanied Minor Service"],
    date: "02-23-2026",
    time: "7:30 PM",
    isFlagged: true,
  },
  {
    id: "8",
    bookingId: "WG2026- FGHJ56KL",
    serviceType: "Departure Service",
    status: "Completed",
    priority: null,
    price: 280,
    tier: "Premium",
    duration: "3h-35m",
    passenger: { name: "Ezekiel Olayiwola" },
    airport: "LAX",
    flightNo: "AA 987654",
    assigDateTime: "Feb 24, 2026 09:00",
    request: "The client requires special accommodations due to a hearing impairment. Please ensure that the driver is informed and equipped with appropriate communication devices to facilitate easy interaction.",
    specialServices: ["Wheelchair Assistance", "Premium Lounge Access", "Unaccompanied Minor Service"],
    date: "01-20-2026",
    time: "7:30 PM",
    isFlagged: true,
  },
  {
    id: "9",
    bookingId: "WG2026- FGDH34JF",
    serviceType: "Arrival Service",
    status: "Rejected",
    priority: null,
    price: 200,
    tier: "Gold",
    duration: null,
    passenger: { name: "Ezekiel Olayiwola" },
    airport: "DEN",
    flightNo: "UA 345423",
    assigDateTime: "Feb 23, 2026 14:32",
    request: "Client mentioned they have mobility assistance requirements. Please ensure vehicle accessibility.",
    specialServices: ["Wheelchair Assistance", "Premium Lounge Access", "Unaccompanied Minor Service"],
    date: "02-20-2026",
    time: "7:30 PM",
    isFlagged: true,
  },
  {
    id: "10",
    bookingId: "WG2026- FGDH34JF",
    serviceType: "Arrival Service",
    status: "Rejected",
    priority: null,
    price: 260,
    tier: "Premium",
    duration: null,
    passenger: { name: "Ezekiel Olayiwola" },
    airport: "LAX",
    flightNo: "AA 987654",
    assigDateTime: "Feb 24, 2026 09:00",
    request: "The client requires special accommodations due to a hearing impairment. Please ensure that the driver is informed and equipped with appropriate communication devices to facilitate easy interaction.",
    specialServices: ["Wheelchair Assistance", "Premium Lounge Access", "Unaccompanied Minor Service"],
    date: "02-20-2026",
    time: "7:30 PM",
    isFlagged: true,
  },
];

export function AssignmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "upcoming");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const tabFromUrl = searchParams.get("tab") || "upcoming";
    if (tabFromUrl !== activeTab) setActiveTab(tabFromUrl);
  }, [searchParams, activeTab]);

  useEffect(() => {
    setStatusFilter("all");
    setPage(1);
  }, [activeTab]);

  // Map activeTab to API status parameter
  const getApiStatus = () => {
    if (activeTab === "upcoming") return "upcoming";
    if (activeTab === "completed") return "completed";
    if (activeTab === "rejected") return "cancelled";
    return "upcoming";
  };

  // Fetch assignments from API
  const { data, isLoading, isError, refetch } = useGetConciergeAssignmentsQuery({
    page,
    limit: 10,
    status: getApiStatus(),
    search: searchQuery || undefined,
  });

  useSocketListeners({
    [SOCKET_EVENTS.CACHE_INVALIDATE]: (_socket, payload) => {
      if (payload?.type === "Bookings") {
        refetch();
      }
    },
  });

  const assignments = data?.data?.data || [];
  const pagination = data?.data?.pagination;
  const summaryCounts = data?.data?.summary?.counts;

  // Transform API data to match component format
  const transformedAssignments = useMemo(() => {
    return assignments.map(assignment => ({
      id: assignment._id,
      bookingId: assignment.bookingId,
      serviceType: assignment.serviceType,
      status: mapAssignmentDisplayStatus(assignment),
      dispatchStatus: assignment.dispatchStatus || null,
      priority: assignment.priority || null,
      price: assignment.financials?.conciergeEarnings ?? assignment.payoutSnapshot?.breakdown?.finalPayout ?? assignment.price?.basePrice ?? 0,
      tier: assignment.pricingSnapshot?.input?.packageTier || "N/A",
      duration: formatAssignmentDuration(assignment),
      passenger: {
        name: `${assignment.passenger?.firstName || ""} ${assignment.passenger?.lastName || ""}`.trim()
      },
      airport: assignment.flight?.airport?.code || "N/A",
      flightNo: `${assignment.flight?.airline || ""} ${assignment.flight?.flightNo || ""}`.trim(),
      assigDateTime: assignment.assignment?.assignedAt
        ? new Date(assignment.assignment.assignedAt).toLocaleString('en-US', {
            month: 'short',
            day: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })
        : "N/A",
      request: assignment.passenger?.note || "No special requests",
      specialServices: assignment.passenger?.specialServices || [],
      date: assignment.flight?.dateTime
        ? new Date(assignment.flight.dateTime).toLocaleDateString('en-US', {
            month: '2-digit',
            day: '2-digit',
            year: 'numeric'
          })
        : "N/A",
      time: assignment.flight?.dateTime
        ? new Date(assignment.flight.dateTime).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
          })
        : "N/A",
      isFlagged: false,
    }));
  }, [assignments]);

  const counts = useMemo(() => {
    return {
      upcoming: Number(summaryCounts?.upcoming ?? (activeTab === "upcoming" ? pagination?.total : 0) ?? 0),
      completed: Number(summaryCounts?.completed ?? (activeTab === "completed" ? pagination?.total : 0) ?? 0),
      rejected: Number(summaryCounts?.cancelled ?? (activeTab === "rejected" ? pagination?.total : 0) ?? 0),
    };
  }, [summaryCounts, pagination, activeTab]);

  const filteredAssignments = useMemo(() => {
    let filtered = transformedAssignments.filter(assignment => matchesTab(assignment.status, activeTab));

    // Status dropdown filter (only if not "all" or "upcoming")
    if (statusFilter !== "all" && statusFilter !== "upcoming") {
      filtered = filtered.filter(a => a.status === statusFilter);
    }

    return filtered;
  }, [transformedAssignments, statusFilter]);

  const tabs = [
    { key: "upcoming", label: `Upcoming (${counts.upcoming || 0})` },
    { key: "completed", label: `Completed (${counts.completed || 0})` },
    { key: "rejected", label: `Rejected (${counts.rejected || 0})` },
  ];

  return (
    <RootContainer>
      <MainHeadingAndCTA
        heading="Assignments"
        description="Manage your current and upcoming assignments."
      />

      <div className="bg-white rounded-[28px] border border-gray-100 shadow-sm p-8">
        <h2 className="text-[24px] font-bold text-[#001C34] mb-6">Assignment Requests</h2>

        {/* Pill Tabs */}
        <div className="w-full overflow-x-auto hide-scrollbar mb-6">
          <div className="bg-[#F1F5F9] w-max p-[12px] rounded-full flex items-center gap-2">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key);
                  setSearchParams(prev => {
                    const next = new URLSearchParams(prev);
                    next.set("tab", tab.key);
                    return next;
                  });
                }}
                className={cn(
                  "px-5 py-2 rounded-full text-[14px] font-semibold border transition-all whitespace-nowrap",
                  activeTab === tab.key
                    ? "bg-[#FFFFFF] text-[#001C34] border-[#E2E8F0] shadow-sm"
                    : "text-[#64748B] border-transparent hover:text-[#001C34]"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8 items-center">
          <div className="flex-1 relative">
            <Input
              placeholder="Enter the ID to check your assignment"
              value={searchQuery}
              onValueChange={setSearchQuery}
              startContent={<Search className="text-gray-400" size={16} />}
              classNames={{
                inputWrapper: "bg-white border border-[#E2E8F0] shadow-none hover:border-gray-300 focus-within:!border-[#47b0f3] rounded-[12px] h-11 pl-1",
              }}
            />
          </div>

          {/* Status dropdown */}
          <div className="relative shrink-0">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-fit appearance-none bg-white border border-[#E2E8F0] rounded-[12px] h-11 px-5 pr-10 text-[14px] font-medium text-[#374151] focus:outline-none focus:border-[#47b0f3] cursor-pointer"
            >
              {STATUS_FILTERS.map(f => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
            <svg className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" width="12" height="7" viewBox="0 0 12 7" fill="none">
              <path d="M1 1L6 6L11 1" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          {/* Date Range */}
          <button className="flex items-center gap-2 h-11 px-5 bg-white border border-[#E2E8F0] rounded-[12px] text-[14px] font-medium text-[#374151] hover:border-gray-300 transition-all shrink-0">
            <Calendar size={16} className="text-gray-400" />
            Date Range
          </button>

          {/* Export */}
          <button className="flex items-center gap-2 h-11 px-5 bg-white border border-[#E2E8F0] rounded-[12px] text-[14px] font-medium text-[#374151] hover:border-gray-300 transition-all shrink-0">
            Export
            <Upload size={14} className="text-gray-400" />
          </button>
        </div>

        {/* Assignment List */}
        {isLoading ? (
          <div className="flex flex-col gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-gray-50 rounded-[24px] p-6 animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="py-16 flex justify-center items-center">
            <div className="bg-red-50 border border-red-200 rounded-[24px] p-6 text-center">
              <p className="text-red-600 font-medium">Failed to load assignments. Please try again.</p>
            </div>
          </div>
        ) : filteredAssignments.length > 0 ? (
          <div className="flex flex-col gap-6">
            {filteredAssignments.map((assignment) => (
              <AssignmentCard
                key={assignment.id}
                assignment={assignment}
                queryArgs={{}}
                onActionComplete={() => {}}
              />
            ))}
          </div>
        ) : (
          <div className="py-16 flex justify-center items-center">
            <EmptyContent
              heading="No Assignments Found"
              description="Try adjusting your search or filters to find what you're looking for."
            />
          </div>
        )}
      </div>
    </RootContainer>
  );
}
