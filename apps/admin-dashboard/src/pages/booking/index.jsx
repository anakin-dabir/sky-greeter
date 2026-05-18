import { useFlagBookingAssignmentMutation, useGetAdminRevenueStatsQuery, useGetConciergesQuery, useGetDispatchBookingsQuery, useGetRecentActivityBookingsQuery, useLazyGetFlightStatusQuery, useUpdateBookingMutation, useUpdateBookingStatusMutation, useUpdateDispatchStatusMutation } from "@ui/api";
import { EmptyContent, DateRangePicker, RootContainer, Container, Tooltip } from "@ui/components";
import { useState, useMemo, Fragment, useEffect } from "react";
import { useDisclosure, usePaginate } from "@ui/hooks";
import { buildQueryDateRange, callApi } from "@ui/utils";
import { DEFAULT_DATE_RANGE } from "@ui/config";
import { useSocketListeners } from "@ui/socket";
import { SOCKET_EVENTS } from "@config";
import { BOOKING_STATUS_OPTIONS, getDefaultSubStatus } from "@config";
import { BookingDetailsModal } from "./components/BookingDetailsModal";
import { BookingEditModal } from "./components/BookingEditModal";
import { Eye, Edit, Loader2, ChevronLeft, ChevronRight, ArrowLeft, RefreshCw, X, AlertCircle, MoreHorizontal, UserPlus, User, Flag, CheckCheck, Bell, Clock, ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router";
import { AssignBackupModal } from "./components/AssignBackupModal";
import { Popover, PopoverTrigger, PopoverContent } from "@heroui/react";

const formatDateTime = value => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

const formatAmount = value => Number(value || 0);

const getFullNameFromUser = user => {
  const firstName = user?.firstName || "";
  const lastName = user?.lastName || "";
  return `${firstName} ${lastName}`.trim() || "-";
};

const getTravelerCount = booking =>
  Number(booking?.extras?.adults || 0) +
  Number(booking?.extras?.children || 0) +
  Number(booking?.extras?.infants || 0);

const getAddOnSummary = booking => {
  const count = Array.isArray(booking?.selectedAddOns) ? booking.selectedAddOns.length : 0;
  if (!count) return "-";
  return `${count} ${count === 1 ? "Add-On" : "Add-Ons"}`;
};

const getOperationalCountdown = flightDateTime => {
  if (!flightDateTime) return "--:--:--";
  const diff = new Date(flightDateTime).getTime() - Date.now();
  if (Number.isNaN(diff)) return "--:--:--";
  if (diff <= 0) return "00:00:00";
  const totalSeconds = Math.floor(diff / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map(n => String(n).padStart(2, "0")).join(":");
};

const getCountdownAlert = flightDateTime => {
  if (!flightDateTime) return false;
  const diff = new Date(flightDateTime).getTime() - Date.now();
  return diff > 0 && diff <= 60 * 60 * 1000;
};

const normalizeToken = value => String(value || "").toUpperCase().replace(/[\s-]+/g, "_");

const formatDurationFromSeconds = seconds => {
  if (!Number.isFinite(seconds)) return "-";
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const totalMinutes = Math.floor(safeSeconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (!hours) return `${minutes} min`;
  if (!minutes) return `${hours}h`;
  return `${hours}h ${minutes}m`;
};

const getLivePriority = flightDateTime => {
  if (!flightDateTime) return "Low Priority";
  const diffHours = (new Date(flightDateTime).getTime() - Date.now()) / (1000 * 60 * 60);
  if (Number.isNaN(diffHours)) return "Low Priority";
  if (diffHours <= 6) return "High Priority";
  if (diffHours <= 24) return "Medium Priority";
  return "Low Priority";
};

const getOperationalDuration = booking => {
  const storedSeconds = booking?.assignment?.serviceDurationSeconds;
  if (Number.isFinite(storedSeconds)) return formatDurationFromSeconds(storedSeconds);

  const startedAt = booking?.assignment?.startedAt;
  if (!startedAt) return "-";

  const endAt = booking?.assignment?.completedAt || Date.now();
  const diffMs = new Date(endAt).getTime() - new Date(startedAt).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return "-";
  return formatDurationFromSeconds(diffMs / 1000);
};

const formatDispatchLabel = value => {
  const normalized = normalizeToken(value);
  if (!normalized) return "-";
  return normalized.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, char => char.toUpperCase());
};

const mapDispatchBooking = (booking, liveFlightByBookingId = {}) => {
  const liveFlight = liveFlightByBookingId[booking?._id] || {};
  const liveTerminal = liveFlight?.departure?.terminal || liveFlight?.arrival?.terminal || booking?.flight?.terminal || "-";
  const liveFlightStatus = liveFlight?.status || booking?.flight?.status || "-";

  return {
    ...booking,
    _dispatchStatus: booking?.dispatchStatus || "UNASSIGNED",
    _bookingStatus: booking?.status || "-",
    _bookingSubStatus: booking?.subStatus || "-",
    bookingId: booking?.bookingId || booking?._id || "-",
    status: booking?.dispatchStatus || booking?.status || "-",
    priority: booking?.priority || getLivePriority(booking?.flight?.dateTime),
    reservation: booking?.reservationType || booking?.serviceType || "-",
    service: booking?.serviceType || "-",
    bookingDateTime: formatDateTime(booking?.createdAt),
    airport: booking?.flight?.airport?.code || booking?.flight?.airport?.name || "-",
    terminal: liveTerminal,
    airline: booking?.flight?.airline || "-",
    flightNo: booking?.flight?.flightNo || "-",
    flightDateTime: formatDateTime(booking?.flight?.dateTime),
    flightStatus: liveFlightStatus,
    passenger: getFullNameFromUser(booking?.passenger),
    travelers: getTravelerCount(booking),
    addOnServices: getAddOnSummary(booking),
    concierge: getFullNameFromUser(booking?.concierge),
    conciergeId: booking?.concierge?._id || null,
    backupConciergeId: booking?.backupConcierge?._id || null,
    backupConciergeReason: booking?.backupConciergeReason || "",
    assignmentStatus: formatDispatchLabel(booking?.dispatchStatus || booking?.subStatus || "-"),
    backup: booking?.backupConcierge ? getFullNameFromUser(booking.backupConcierge) : "-",
    pickup: booking?.pickupLocation?.name || booking?.pickupLocation || "-",
    dropoff: booking?.dropOffLocation?.name || booking?.dropOffLocation || "-",
    operationalDateTime: formatDateTime(booking?.flight?.dateTime || booking?.createdAt),
    countdown: getOperationalCountdown(booking?.flight?.dateTime),
    countdownAlert: getCountdownAlert(booking?.flight?.dateTime),
    operationalDuration: getOperationalDuration(booking),
    payment: booking?.payment?.status === "PAID" || booking?.payment?.status === "COMPLETED" ? "Paid" : "Unpaid",
    value: formatAmount(booking?.payment?.amountPaid?.amount || booking?.price?.basePrice),
    conciergeEarns: formatAmount(booking?.financials?.conciergeEarnings),
    isFlagged: Boolean(booking?.isFlagged),
    flagReason: booking?.flagReason || null,
  };
};

const formatRelativeTime = value => {
  if (!value) return "-";
  const diffMs = Date.now() - new Date(value).getTime();
  if (Number.isNaN(diffMs)) return "-";
  const diffMins = Math.max(1, Math.floor(diffMs / 60000));
  if (diffMins < 60) return `${diffMins} min ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hr ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
};

const getActivityItem = booking => {
  const passengerName = getFullNameFromUser(booking?.passenger);
  const conciergeName = getFullNameFromUser(booking?.concierge);
  const status = booking?.dispatchStatus || booking?.status || "UPDATED";
  const accent = STATUS_COLORS[normalizeToken(status)] || "#64748B";
  let text = `${booking?.bookingId || "Booking"} updated`;

  if (booking?.status === "COMPLETED") {
    text = `${booking?.bookingId || "Booking"} completed for ${passengerName}`;
  } else if (booking?.status === "CANCELLED" || booking?.subStatus === "ADMIN_REJECTED") {
    text = `${booking?.bookingId || "Booking"} was cancelled`;
  } else if (booking?.dispatchStatus === "UNASSIGNED" || !booking?.concierge?._id) {
    text = `${booking?.bookingId || "Booking"} awaiting concierge assignment`;
  } else if (booking?.dispatchStatus && conciergeName !== "-") {
    text = `${booking?.bookingId || "Booking"} is ${String(booking.dispatchStatus).replaceAll("_", " ").toLowerCase()} with ${conciergeName}`;
  } else if (booking?.flight?.status) {
    text = `${booking?.bookingId || "Booking"} flight status changed to ${booking.flight.status}`;
  }

  return {
    time: formatRelativeTime(booking?.updatedAt || booking?.createdAt),
    text,
    accent,
  };
};

const getInitials = user => {
  const first = user?.firstName?.[0] || "";
  const last = user?.lastName?.[0] || "";
  return `${first}${last}`.toUpperCase() || "CG";
};

const getAvailabilityMeta = status => {
  const normalized = normalizeToken(status);
  switch (normalized) {
    case "AVAILABLE":
      return { label: "Available", dotClassName: "bg-green-500", textClassName: "text-green-600" };
    case "UNAVAILABLE":
      return { label: "Unavailable", dotClassName: "bg-orange-500", textClassName: "text-orange-600" };
    case "OFF_DUTY":
      return { label: "Off-Duty", dotClassName: "bg-purple-500", textClassName: "text-purple-600" };
    case "OFFLINE":
      return { label: "Offline", dotClassName: "bg-gray-500", textClassName: "text-gray-600" };
    case "ON_BREAK":
    case "BREAK":
      return { label: "On-Break", dotClassName: "bg-yellow-500", textClassName: "text-yellow-600" };
    case "BLOCKED":
    case "SUSPENDED":
      return { label: "Blocked", dotClassName: "bg-rose-500", textClassName: "text-rose-600" };
    case "BUSY":
      return { label: "Busy", dotClassName: "bg-sky-500", textClassName: "text-sky-600" };
    default:
      return { label: formatDispatchLabel(normalized), dotClassName: "bg-slate-300", textClassName: "text-slate-500" };
  }
};

const STATUS_COLORS = {
  ORDER: "#1E3A8A",
  ADMIN_REVIEW: "#4338CA",
  PENDING: "#F59E0B",
  ACTIVE: "#10B981",
  CANCELLED: "#DC2626",
  COMPLETED: "#0D9488",
  DRAFT: "#6B7280",
  PAYMENT_PROCESSING: "#FBBF24",
  PAYMENT_FAILED: "#EF4444",
  AWAITING_APPROVAL: "#6366F1",
  ADMIN_REJECTED: "#B91C1C",
  AWAITING_ASSIGNMENT: "#F97316",
  ASSIGNMENT_PROGRESS: "#0EA5E9",
  CANCELLATION_REQUESTED: "#EA580C",
  UNASSIGNED: "#F59E0B",
  ASSIGNED: "#6366F1",
  ON_THE_WAY: "#0284C7",
  ON_LOCATION: "#0EA5E9",
  IN_PROGRESS: "#10B981",
  DONE: "#0D9488",
  NO_SHOW: "#DC2626",
};

const PRIORITY_COLORS = {
  "High Priority": "#DC2626",
  "Medium Priority": "#F97316",
  "Low Priority": "#10B981",
};

const hexToRgba = (hex, alpha) => {
  const normalized = String(hex || "").replace("#", "");
  const value = normalized.length === 3 ? normalized.split("").map(c => `${c}${c}`).join("") : normalized;
  if (!/^[0-9a-fA-F]{6}$/.test(value)) return `rgba(100, 116, 139, ${alpha})`;
  const intValue = Number.parseInt(value, 16);
  const r = (intValue >> 16) & 255;
  const g = (intValue >> 8) & 255;
  const b = intValue & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const getStatusStyles = (status = "") => {
  const s = normalizeToken(status);
  const color = STATUS_COLORS[s] || "#64748B";
  return {
    style: { color },
    rowStyle: { backgroundColor: hexToRgba(color, 0.10) },
    rowClassName: "hover:brightness-[0.97] transition-all duration-200",
  };
};

const AUTOMATIC_STATUS_STYLES = {
  UNASSIGNED: { text: "#F59E0B", bg: "#FEF7EB" },
  ASSIGNED: { text: "#6366F1", bg: "#F2F2FE" },
  IN_PROGRESS: { text: "#10B77F", bg: "#ECF9F5" },
  ON_THE_WAY: { text: "#0284C7", bg: "#EBF8FD" },
  ON_LOCATION: { text: "#0EA5E9", bg: "#EBF8FD" },
  DONE: { text: "#0D9488", bg: "#EBF6F5" },
  NO_SHOW: { text: "#DC2626", bg: "#FEF2F2" },
};

const BOOKING_SECTION_STATUS_MAP = {
  PENDING: "UNASSIGNED",
  UNASSIGNED: "UNASSIGNED",
  ASSIGNED: "ASSIGNED",
  ACCEPTED: "ASSIGNED",
  IN_PROGRESS: "IN_PROGRESS",
  WITH_CLIENT: "IN_PROGRESS",
  ON_THE_WAY: "ON_THE_WAY",
  EN_ROUTE: "ON_THE_WAY",
  ON_LOCATION: "ON_LOCATION",
  ON_SITE: "ON_LOCATION",
  COMPLETED: "DONE",
  DONE: "DONE",
  NO_SHOW: "NO_SHOW",
};

const CONCIERGE_STATUS_STYLES = {
  PENDING: { text: "#FFA726", bg: "#FEF7EB", label: "Pending" },
  ACCEPTED: { text: "#6366F1", bg: "#F2F2FE", label: "Accepted" },
  IN_PROGRESS: { text: "#883788", bg: "#ECF9F5", label: "In Progress" },
  EN_ROUTE: { text: "#34819C", bg: "#EAF5FA", label: "En Route" },
  ON_SITE: { text: "#73762A", bg: "#EBF8FD", label: "On Site" },
  WITH_CLIENT: { text: "#4CAF50", bg: "#ECF9F5", label: "With Client" },
  COMPLETED: { text: "#0D9488", bg: "#EBF6F5", label: "Completed" },
  NO_SHOW: { text: "#F59E0B", bg: "#D8EEEC", label: "No Show" },
};

const mapConciergeStatusToken = value => {
  const s = normalizeToken(value);
  if (["UNASSIGNED", "PENDING"].includes(s)) return "PENDING";
  if (["ASSIGNED", "ACCEPTED"].includes(s)) return "ACCEPTED";
  if (s === "IN_PROGRESS") return "IN_PROGRESS";
  if (["EN_ROUTE", "ON_THE_WAY"].includes(s)) return "EN_ROUTE";
  if (["ON_SITE", "ON_LOCATION"].includes(s)) return "ON_SITE";
  if (s === "WITH_CLIENT") return "WITH_CLIENT";
  if (["DONE", "COMPLETED"].includes(s)) return "COMPLETED";
  if (s === "NO_SHOW") return "NO_SHOW";
  return s;
};

const getConciergeStatusStyles = (value = "") => {
  const token = mapConciergeStatusToken(value);
  return CONCIERGE_STATUS_STYLES[token] || { text: "#64748B", bg: "transparent", label: formatDispatchLabel(value) };
};

const getAutomaticStatusStyles = (value = "") => {
  const token = BOOKING_SECTION_STATUS_MAP[normalizeToken(value)];
  if (!token) return { text: "#64748B", bg: "transparent", label: formatDispatchLabel(value) };
  return { ...AUTOMATIC_STATUS_STYLES[token], label: token };
};

const BOOKING_STATE_STYLES = {
  ADMIN_REVIEW: { text: "#6366F1", bg: "#EEF2FF", label: "Admin Review" },
  PENDING: { text: "#F59E0B", bg: "#FEF7EB", label: "Pending" },
  ACTIVE: { text: "#10B981", bg: "#ECFDF5", label: "Active" },
  COMPLETED: { text: "#0D9488", bg: "#EBF6F5", label: "Completed" },
  CANCELLED: { text: "#DC2626", bg: "#FEF2F2", label: "Cancelled" },
};

const getBookingStateStyles = (value = "") => {
  const token = normalizeToken(value);
  return BOOKING_STATE_STYLES[token] || { text: "#64748B", bg: "transparent", label: formatDispatchLabel(value) };
};

const getBookingSectionStatusToken = booking => {
  const dispatchStatus = normalizeToken(booking?._dispatchStatus || booking?.dispatchStatus);
  const bookingStatus = normalizeToken(booking?._bookingStatus || booking?.status);
  const bookingSubStatus = normalizeToken(booking?._bookingSubStatus || booking?.subStatus);

  if (BOOKING_SECTION_STATUS_MAP[dispatchStatus]) return BOOKING_SECTION_STATUS_MAP[dispatchStatus];
  if (BOOKING_SECTION_STATUS_MAP[bookingStatus]) return BOOKING_SECTION_STATUS_MAP[bookingStatus];

  if (bookingStatus === "COMPLETED") return "DONE";
  if (bookingStatus === "CANCELLED") return "NO_SHOW";
  if (bookingStatus === "ACTIVE") return "IN_PROGRESS";

  if (bookingStatus === "PENDING") {
    if (["AWAITING_ASSIGNMENT", "AWAITING_APPROVAL", "DRAFT"].includes(bookingSubStatus)) return "UNASSIGNED";
    if (["CONFIRMED", "ASSIGNMENT_PROGRESS", "ACTIVE"].includes(bookingSubStatus)) return "ASSIGNED";
  }

  if (bookingStatus === "ADMIN_REVIEW") return "UNASSIGNED";

  return dispatchStatus || bookingStatus;
};

const DISPATCH_STATUS_OPTIONS = [
  { label: "Pending", value: "PENDING" },
  { label: "Accepted", value: "ACCEPTED" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "En Route", value: "EN_ROUTE" },
  { label: "On Site", value: "ON_SITE" },
  { label: "With Client", value: "WITH_CLIENT" },
  { label: "Completed", value: "COMPLETED" },
  { label: "No Show", value: "NO_SHOW" },
];

// Column groups matching the new design
const COLUMN_GROUPS = [
  {
    key: "actions",
    title: "ACTIONS",
    columns: [
      { name: "actions", label: "" },
    ],
  },
  {
    key: "bookingControl",
    title: "BOOKING CONTROL",
    columns: [
      { name: "bookingId", label: "Booking ID" },
      { name: "status", label: "Booking State" },
      { name: "priority", label: "Priority" },
      { name: "reservation", label: "Reservation" },
      { name: "service", label: "Service" },
      { name: "bookingDateTime", label: "Date & Time" },
    ],
  },
  {
    key: "passenger",
    title: "PASSENGER",
    columns: [
      { name: "passenger", label: "Passenger" },
      { name: "travelers", label: "Travelers" },
      { name: "addOnServices", label: "Add-On Services" },
    ],
  },
  {
    key: "airportFlight",
    title: "AIRPORT & FLIGHT",
    columns: [
      { name: "airport", label: "Airport" },
      { name: "terminal", label: "Terminal" },
      { name: "airline", label: "Airline" },
      { name: "flightNo", label: "Flight #" },
      { name: "flightDateTime", label: "Fl. Date & Time" },
      { name: "flightStatus", label: "Flight Status" },
    ],
  },
  {
    key: "assignment",
    title: "ASSIGNMENT",
    columns: [
      { name: "concierge", label: "Concierge" },
      { name: "assignmentStatus", label: "Dispatch Status" },
      { name: "backup", label: "Backup" },
    ],
  },
  {
    key: "operational",
    title: "OPERATIONAL",
    columns: [
      { name: "pickup", label: "Pickup" },
      { name: "dropoff", label: "Drop-off" },
      { name: "operationalDateTime", label: "Date & Time" },
      { name: "countdown", label: "Countdown" },
      { name: "operationalDuration", label: "Duration" },
    ],
  },
  {
    key: "financial",
    title: "FINANCIAL",
    columns: [
      { name: "payment", label: "Payment" },
      { name: "value", label: "Value" },
      { name: "conciergeEarns", label: "Concierge Earns" },
    ],
  },
];

const StatusCell = ({ booking, colName, handleStatusChange, updatingCell }) => {
  const [isOpen, setIsOpen] = useState(false);
  const isBookingState = colName === "status";
  const currentToken = getBookingSectionStatusToken(booking);
  const styles = isBookingState 
    ? getAutomaticStatusStyles(currentToken)
    : getConciergeStatusStyles(currentToken);

  const isUpdating = updatingCell?.bookingId === booking._id &&
    updatingCell?.field === (isBookingState ? "bookingState" : "status");

  const options = isBookingState ? [
    { label: "UNASSIGNED", value: "UNASSIGNED" },
    { label: "ASSIGNED", value: "ASSIGNED" },
    { label: "IN_PROGRESS", value: "IN_PROGRESS" },
    { label: "ON_THE_WAY", value: "ON_THE_WAY" },
    { label: "ON_LOCATION", value: "ON_LOCATION" },
    { label: "DONE", value: "DONE" },
    { label: "NO_SHOW", value: "NO_SHOW" },
  ] : [
    { label: "Pending", value: "PENDING" },
    { label: "Accepted", value: "ACCEPTED" },
    { label: "In Progress", value: "IN_PROGRESS" },
    { label: "En Route", value: "EN_ROUTE" },
    { label: "On Site", value: "ON_SITE" },
    { label: "With Client", value: "WITH_CLIENT" },
    { label: "Completed", value: "COMPLETED" },
  ];

  const currentLabelByOption = options.find(o => o.value === mapConciergeStatusToken(currentToken))?.label;
  const currentLabel = isBookingState ? currentToken : (currentLabelByOption || styles.label || currentToken);

  return (
    <td className="px-3 py-3 whitespace-nowrap">
      <Popover 
        isOpen={isOpen} 
        onOpenChange={setIsOpen} 
        placement="bottom-start" 
        offset={0}
      >
        <PopoverTrigger>
          <button 
            disabled={isUpdating}
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(true);
            }}
            className="flex items-center justify-center w-full min-w-[140px] px-3 py-2 outline-none hover:brightness-95 transition-all text-center rounded-lg"
            style={{ backgroundColor: !isBookingState ? styles.bg : "transparent" }}
          >
            <span 
              className={`text-[12px] font-bold tracking-tight whitespace-nowrap ${isBookingState ? 'uppercase' : ''}`}
              style={{ color: styles.text }}
            >
              {currentLabel}
            </span>
            {isUpdating && <Loader2 size={12} className="ml-2 animate-spin opacity-50" />}
          </button>
        </PopoverTrigger>
        <PopoverContent className="p-0 border border-gray-100 rounded-[22px] shadow-2xl overflow-hidden min-w-[200px]">
          <div className="bg-white py-2 flex flex-col">
            {options.map((opt) => (
              <button
                key={opt.value}
                onClick={(e) => {
                  e.stopPropagation();
                  handleStatusChange(booking, opt.value);
                  setIsOpen(false);
                }}
                className="w-full text-left px-6 py-3 text-[14px] font-medium text-[#64748B] hover:bg-gray-50 transition-colors tracking-tight"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </td>
  );
};

export function DashboardBooking() {
  const navigate = useNavigate();
  const [page, pageSet] = useState(1);
  const rowsPerPage = 10;
  const [alertDismissed, alertDismissedSet] = useState(false);
  const [autoRefresh, autoRefreshSet] = useState(true);
  const [selectedDate, selectedDateSet] = useState(DEFAULT_DATE_RANGE);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchIn, setSearchIn] = useState("bookingId");
  const [searchFor, setSearchFor] = useState("");
  const [redPager, setRedPager] = useState("DM");
  const [show, setShow] = useState("");
  const [hide, setHide] = useState("");
  const [online, setOnline] = useState(false);
  const [incPaidJobs, setIncPaidJobs] = useState(false);
  const [incSettledJobs, setIncSettledJobs] = useState(false);
  const [alias, setAlias] = useState("All");
  const [vehicle, setVehicle] = useState("All");
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [appliedFilters, setAppliedFilters] = useState({
    selectedDate: null,
    searchIn: "bookingId",
    searchFor: "",
    searchQuery: "",
    show: "",
    hide: "",
  });

  const [editRequested, editRequestedSet] = useState("");
  const [viewRequested, viewRequestedSet] = useState("");

  const { isOpen, onOpenChange, onOpen } = useDisclosure();
  const { isOpen: isEditRequestedOpen, onOpenChange: onEditRequestedOpenChange, onOpen: onEditRequestedOpen } = useDisclosure();
  const { isOpen: isBackupModalOpen, onOpenChange: onBackupModalOpenChange, onOpen: onBackupModalOpen } = useDisclosure();

  const [activeActionId, setActiveActionId] = useState(null);
  const [backupModalBooking, setBackupModalBooking] = useState(null);
  const [updatingCell, setUpdatingCell] = useState(null);
  const [nowTick, nowTickSet] = useState(Date.now());
  const [liveFlightByBookingId, setLiveFlightByBookingId] = useState({});

  const queryArgs = useMemo(() => {
    const statusValue = appliedFilters.searchFor === "pending" ? "PENDING" : appliedFilters.searchFor === "completed" ? "COMPLETED" : "";
    const dateRange = appliedFilters.selectedDate ? buildQueryDateRange(appliedFilters.selectedDate) : null;
    return {
      page,
      limit: rowsPerPage,
      ...(dateRange ? { "flight.dateTime[gte]": dateRange.gte, "flight.dateTime[lte]": dateRange.lte } : {}),
      ...(statusValue ? { status: statusValue } : {}),
      ...(appliedFilters.searchQuery ? { search: appliedFilters.searchQuery } : {}),
      ...(appliedFilters.searchIn ? { searchIn: appliedFilters.searchIn } : {}),
    };
  }, [page, rowsPerPage, appliedFilters]);

  useEffect(() => {
    const interval = setInterval(() => nowTickSet(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const refreshQueryOptions = useMemo(
    () => ({
      pollingInterval: autoRefresh ? 10000 : 0,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    }),
    [autoRefresh]
  );

  const { data, isLoading, isFetching, refetch: refetchBookings } = useGetDispatchBookingsQuery(queryArgs, refreshQueryOptions);
  const { data: dispatchBookings = [], pagination } = usePaginate({ data, isLoading });
  const [fetchFlightStatus] = useLazyGetFlightStatusQuery();
  const ACTIVE_DISPATCH_STATUSES = new Set(["ACCEPTED", "IN_PROGRESS", "EN_ROUTE", "ON_SITE", "WITH_CLIENT", "ON_THE_WAY", "ON_LOCATION"]);
  const bookings = useMemo(() => {
    let result = dispatchBookings.map(booking => mapDispatchBooking(booking, liveFlightByBookingId));
    if (appliedFilters.show === "active") result = result.filter(b => ACTIVE_DISPATCH_STATUSES.has(b._dispatchStatus));
    if (appliedFilters.hide === "cancelled") result = result.filter(b => b._bookingStatus !== "CANCELLED");
    return result;
  }, [dispatchBookings, liveFlightByBookingId, nowTick, appliedFilters.show, appliedFilters.hide]);
  const totalCount = pagination?.totalDocuments || 0;
  const revenueQueryArgs = useMemo(
    () => ({
      scope: "dispatch",
      ...(queryArgs?.status ? { status: queryArgs.status } : {}),
      ...(queryArgs?.search ? { search: queryArgs.search } : {}),
      ...(queryArgs?.searchIn ? { searchIn: queryArgs.searchIn } : {}),
      ...(queryArgs?.["flight.dateTime[gte]"] ? { "flight.dateTime[gte]": queryArgs["flight.dateTime[gte]"] } : {}),
      ...(queryArgs?.["flight.dateTime[lte]"] ? { "flight.dateTime[lte]": queryArgs["flight.dateTime[lte]"] } : {}),
    }),
    [queryArgs]
  );
  const { data: revenueStats } = useGetAdminRevenueStatsQuery(revenueQueryArgs, refreshQueryOptions);
  const totalRevenue = Number(revenueStats?.data?.totalRevenue ?? 0);
  const unassignedCount = useMemo(() => bookings.filter(b => b._dispatchStatus === "UNASSIGNED").length, [bookings]);

  const { data: recentActivityResponse, refetch: refetchActivity } = useGetRecentActivityBookingsQuery(
    { page: 1, limit: 5 },
    refreshQueryOptions
  );

  const conciergeQueryArgs = useMemo(
    () => ({
      page: 1,
      limit: 200,
      statusMode: "stored",
    }),
    []
  );
  const { data: conciergesResponse, isLoading: conciergesLoading, refetch: refetchConcierges } = useGetConciergesQuery(
    conciergeQueryArgs,
    refreshQueryOptions
  );
  const { data: conciergeUsers = [] } = usePaginate({ data: conciergesResponse, isLoading: conciergesLoading });
  const conciergeSelectOptions = useMemo(
    () =>
      conciergeUsers.map(item => ({
        value: item?._id,
        label: getFullNameFromUser(item),
      })),
    [conciergeUsers]
  );

  useSocketListeners({
    [SOCKET_EVENTS.CACHE_INVALIDATE]: (_socket, payload) => {
      if (payload?.type === "Bookings") {
        refetchBookings();
        refetchActivity();
      }

      if (payload?.type === "Users") {
        refetchConcierges();
      }
    },
  });

  useEffect(() => {
    let cancelled = false;

    const syncVisibleFlightData = async () => {
      const visibleBookings = dispatchBookings.filter(item => item?._id && item?.flight?.flightNo);
      if (!visibleBookings.length) return;

      const results = await Promise.allSettled(
        visibleBookings.map(async item => {
          const response = await fetchFlightStatus({ id: item._id }, true);
          return [item._id, response?.data?.data || null];
        })
      );

      if (cancelled) return;

      setLiveFlightByBookingId(prev => {
        const next = { ...prev };
        results.forEach(result => {
          if (result.status !== "fulfilled") return;
          const [bookingId, flightData] = result.value || [];
          if (bookingId && flightData) next[bookingId] = flightData;
        });
        return next;
      });
    };

    syncVisibleFlightData();

    return () => {
      cancelled = true;
    };
  }, [dispatchBookings, fetchFlightStatus]);
  const recentActivityItems = useMemo(
    () => (recentActivityResponse?.data || []).slice(0, 5).map(getActivityItem),
    [recentActivityResponse, nowTick]
  );

  const availableConcierges = useMemo(() => {
    const baselineConcierges = Array.isArray(conciergeUsers) ? conciergeUsers : [];
    return [...baselineConcierges]
      .filter(item => {
        const status = normalizeToken(item?.availabilityStatus || item?.profile?.status || item?.status);
        return status === "AVAILABLE" || status === "ACTIVE";
      })
      .sort((a, b) => {
        const jobDiff = Number(b?.stats?.totalJobs || 0) - Number(a?.stats?.totalJobs || 0);
        if (jobDiff !== 0) return jobDiff;
        return Number(b?.stats?.satisfactionRate ?? b?.analytics?.rating ?? 0) - Number(a?.stats?.satisfactionRate ?? a?.analytics?.rating ?? 0);
      })
      .map(item => {
        const ratingValue = Number(item?.stats?.satisfactionRate ?? item?.analytics?.rating ?? 0);
        const jobsValue = Number(item?.stats?.totalJobs ?? 0);
        const availability = item?.availabilityStatus || item?.profile?.status || item?.status || "AVAILABLE";
        return {
          _id: item?._id,
          name: getFullNameFromUser(item),
          rating: Number.isFinite(ratingValue) ? ratingValue : 0,
          jobs: Number.isFinite(jobsValue) ? jobsValue : 0,
          availabilityStatus: availability,
          initials: getInitials(item),
        };
      });
  }, [conciergeUsers]);

  const liveActivity = recentActivityItems.length ? recentActivityItems : bookings.slice(0, 5).map(getActivityItem);

  const applyFilters = () => {
    const isDefaultDate = selectedDate?.start === DEFAULT_DATE_RANGE.start && selectedDate?.end === DEFAULT_DATE_RANGE.end;
    setAppliedFilters({ selectedDate: isDefaultDate ? null : selectedDate, searchIn, searchFor, searchQuery: searchQuery.trim(), show, hide });
    pageSet(1);
  };

  const clearFilters = () => {
    selectedDateSet(DEFAULT_DATE_RANGE);
    setSearchIn("bookingId"); setSearchFor(""); setSearchQuery(""); setShow(""); setHide("");
    setAppliedFilters({ selectedDate: null, searchIn: "bookingId", searchFor: "", searchQuery: "", show: "", hide: "" });
    pageSet(1);
  };

  const [updateDispatchStatus] = useUpdateDispatchStatusMutation();
  const [updateBookingStatus] = useUpdateBookingStatusMutation();
  const [flagBookingAssignment] = useFlagBookingAssignmentMutation();
  const [updateBooking] = useUpdateBookingMutation();

  const handleBookingStateChange = async (booking, newStatus) => {
    if (!booking?._id || !newStatus || booking?._bookingStatus === newStatus) return;
    setUpdatingCell({ bookingId: booking._id, field: "bookingState" });
    await callApi(
      updateBookingStatus,
      {
        bookingId: booking._id,
        status: newStatus,
        subStatus: getDefaultSubStatus(newStatus),
      },
      { serverSuccess: true, serverError: true },
      () => refetchBookings(),
      () => setUpdatingCell(null)
    );
  };

  const handleStatusChange = async (booking, newStatus) => {
    if (!booking?._id || !newStatus || booking?._dispatchStatus === newStatus) return;
    setUpdatingCell({ bookingId: booking._id, field: "status" });
    await callApi(
      updateDispatchStatus,
      { bookingId: booking._id, dispatchStatus: newStatus },
      { serverSuccess: true, serverError: true },
      () => refetchBookings(),
      () => setUpdatingCell(null)
    );
  };

  const handleBackupChange = async (booking, nextBackupConcierge) => {
    if (!booking?._id || !nextBackupConcierge || booking?.backupConciergeId === nextBackupConcierge) return;
    setUpdatingCell({ bookingId: booking._id, field: "backup" });
    await callApi(
      updateBooking,
      {
        bookingId: booking._id,
        backupConcierge: nextBackupConcierge,
        backupConciergeReason: booking?.backupConciergeReason || undefined,
      },
      { serverSuccess: true, serverError: true },
      () => refetchBookings(),
      () => setUpdatingCell(null)
    );
  };

  const handleFlagBooking = async booking => {
    if (!booking?._id || booking?.isFlagged) return;
    await callApi(flagBookingAssignment, { bookingId: booking._id, reason: "Flagged from dispatch admin" }, { serverSuccess: true, serverError: true });
    setActiveActionId(null);
  };

  const toggleGroup = (key) => {
    setCollapsedGroups(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Visible columns after collapse
  const visibleGroups = COLUMN_GROUPS.map(group => ({
    ...group,
    collapsed: !!collapsedGroups[group.key],
    visibleColumns: collapsedGroups[group.key] ? [] : group.columns,
  }));

  const renderCell = (booking, groupKey, colName) => {
    const value = booking[colName];

    if (colName === "actions") {
      const isActive = activeActionId === booking._id;

      return (
        <td className="px-3 py-3 whitespace-nowrap">
          <Popover
            isOpen={isActive}
            onOpenChange={(open) => setActiveActionId(open ? booking._id : null)}
            placement="bottom-end"
            offset={8}
          >
            <PopoverTrigger>
              <div className="flex items-center justify-center">
                <button
                  className={`p-2 rounded-lg transition-all outline-none ${isActive ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:text-gray-800 hover:bg-gray-100"}`}
                >
                  <MoreHorizontal size={20} />
                </button>
              </div>
            </PopoverTrigger>

            <PopoverContent className="p-0 border-none bg-transparent shadow-none">
              <div className="w-64 bg-white border border-gray-100 rounded-[24px] shadow-2xl overflow-hidden py-3">
                <div className="px-5 mb-2">
                  <span className="text-sm font-medium text-[#94A3B8]">Action</span>
                </div>

                <div className="mx-2 my-2 border-t border-gray-100 border-dashed" />

                <div className="px-2 flex flex-col gap-1">
                  <button
                    onClick={() => {
                      editRequestedSet(booking);
                      onEditRequestedOpen();
                      setActiveActionId(null);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-[#001C34] bg-[#F1F5F9] rounded-xl transition-colors"
                  >
                    <CheckCheck size={18} />
                    Edit Booking
                  </button>

                  <button
                    onClick={() => {
                      if (booking?._id) {
                        setBackupModalBooking(booking);
                        onBackupModalOpen();
                      }
                      setActiveActionId(null);
                    }}
                    disabled={!booking?._id}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#64748B] hover:bg-gray-50 rounded-xl transition-colors disabled:opacity-50"
                  >
                    <UserPlus size={18} />
                    Assign Backup Concierge
                  </button>

                  <button
                    onClick={() => {
                      if (booking?._id) navigate(`/dispatch/${booking._id}`);
                      setActiveActionId(null);
                    }}
                    disabled={!booking?._id}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#64748B] hover:bg-gray-50 rounded-xl transition-colors disabled:opacity-50"
                  >
                    <Eye size={18} />
                    View Booking Details
                  </button>

                  <button
                    onClick={() => {
                      if (booking?.conciergeId) navigate(`/dispatch/concierge/${booking.conciergeId}`);
                      setActiveActionId(null);
                    }}
                    disabled={!booking?.conciergeId}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#64748B] hover:bg-gray-50 rounded-xl transition-colors disabled:opacity-50"
                  >
                    <User size={18} />
                    View Concierge Profile
                  </button>
                </div>

                <div className="mx-2 my-2 border-t border-gray-100 border-dashed" />

                <div className="px-2">
                  <button
                    onClick={() => handleFlagBooking(booking)}
                    disabled={booking?.isFlagged}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-[#BE123C] bg-[#FFF1F2] rounded-xl transition-colors disabled:opacity-50"
                  >
                    <Flag size={18} />
                    {booking?.isFlagged ? "Booking Flagged" : "Flag Booking"}
                  </button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </td>
      );
    }

    if (colName === "bookingId") {
      return (
        <td className="px-3 py-3 whitespace-nowrap">
          <span className="text-xs font-bold text-gray-800 font-mono tracking-tight">{value}</span>
        </td>
      );
    }

    if (colName === "status" || colName === "assignmentStatus") {
      return (
        <StatusCell
          booking={booking}
          colName={colName}
          handleStatusChange={handleStatusChange}
          updatingCell={updatingCell}
        />
      );
    }

    if (colName === "priority") {
      const color = PRIORITY_COLORS[value] || "#64748B";
      return (
        <td className="px-3 py-3 whitespace-nowrap">
          <span className="text-[11px] font-semibold" style={{ color }}>{value}</span>
        </td>
      );
    }

    if (colName === "flightStatus") {
      const normalizedFlightStatus = String(value || "").trim().toLowerCase();
      const flightStyles = {
        "on time": { text: "#4CAF50", bg: "#F0F9F0" },
        delayed: { text: "#9333EA", bg: "#FDF2F8", icon: Bell },
        landed: { text: "#247C5C", bg: "#ECFDF5" },
        boarding: { text: "#3B82F6", bg: "#EFF6FF" },
        canceled: { text: "#C51A1A", bg: "#FFF7ED" },
        cancelled: { text: "#C51A1A", bg: "#FFF7ED" },
      };
      const style = flightStyles[normalizedFlightStatus] || { text: "#64748B", bg: "transparent" };
      const Icon = style.icon;
      return (
        <td className="px-3 py-3 whitespace-nowrap">
          <div
            className="px-3 py-1.5 rounded-lg flex items-center justify-center gap-1.5"
          >
            {Icon && <Icon size={12} style={{ color: "#FBBF24" }} fill="#FBBF24" />}
            <span className="text-[11px] font-bold" style={{ color: style.text }}>{value}</span>
          </div>
        </td>
      );
    }



    if (colName === "backup") {
      const isUpdating = updatingCell?.bookingId === booking._id && updatingCell?.field === "backup";
      const backupOptions = conciergeSelectOptions.filter(option => option.value !== booking?.conciergeId || option.value === booking?.backupConciergeId);
      return (
        <td className="px-3 py-3 whitespace-nowrap">
          <select
            value={booking?.backupConciergeId || ""}
            onChange={e => handleBackupChange(booking, e.target.value)}
            onClick={e => e.stopPropagation()}
            disabled={isUpdating}
            className="min-w-[180px] rounded-full border border-gray-200 bg-white px-3 py-1.5 text-[11px] font-bold text-[#344256] outline-none cursor-pointer appearance-none pr-8 hover:border-blue-300 hover:shadow-sm transition-all disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">Select backup</option>
            {backupOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </td>
      );
    }

    if (colName === "countdown") {
      const isRed = booking.countdownAlert;
      return (
        <td className="px-3 py-3 whitespace-nowrap">
          <div className="flex items-center justify-center gap-2">
            <Clock size={14} className="text-[#E2E8F0]" />
            <span className={`text-[12px] font-bold ${isRed ? "text-[#C51A1A]" : "text-[#334155]"}`}>
              {value}
            </span>
          </div>
        </td>
      );
    }

    if (colName === "payment") {
      const isPaid = value === "Paid";
      return (
        <td className="px-3 py-3 whitespace-nowrap">
          <span className={`text-[11px] font-semibold ${isPaid ? "text-emerald-600" : "text-rose-500"}`}>{value}</span>
        </td>
      );
    }

    if (colName === "value" || colName === "conciergeEarns") {
      return (
        <td className="px-3 py-3 whitespace-nowrap">
          <span className="text-xs font-bold text-gray-800">${Number(value || 0).toFixed(0)}</span>
        </td>
      );
    }

    return (
      <td className="px-3 py-3 whitespace-nowrap">
        <span className="text-xs text-gray-600">{value ?? "-"}</span>
      </td>
    );
  };

  return (
    <>
      <BookingDetailsModal isOpen={isOpen} onOpenChange={onOpenChange} viewRequested={viewRequested} />
      <BookingEditModal isOpen={isEditRequestedOpen} onOpenChange={onEditRequestedOpenChange} editRequested={editRequested} queryArgs={queryArgs} />
      <AssignBackupModal isOpen={isBackupModalOpen} onOpenChange={onBackupModalOpenChange} booking={backupModalBooking} />

      <RootContainer>

        {/* ── Custom Page Header ── */}
        <div className="border-b border-gray-100 bg-white px-8 py-8 flex flex-col gap-[24px]">
          <div className="flex items-center justify-between">
            {/* Left: back + title */}
            <div className="flex items-center gap-6">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-lg text-[#1E293B] border border-gray-200 rounded-md px-3.5 py-1.5 hover:bg-gray-50 transition-all font-bold"
              >
                <ChevronLeft size={20} strokeWidth={2.5} />
                Back
              </button>
              <div>
                <h1 className="text-[26px] font-bold text-[#1E293B] leading-none tracking-tight">Dispatch Operations</h1>
                <p className="text-sm text-gray-500 mt-2 font-medium">Live Operations Floor</p>
              </div>
            </div>

            {/* Right: auto-refresh + live */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => autoRefreshSet(v => !v)}
                className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors"
              >
                <RefreshCw size={13} className={autoRefresh ? "animate-spin [animation-duration:3s]" : ""} />
                Auto-Refresh {autoRefresh ? "ON" : "OFF"}
              </button>
              <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-600 text-xs font-semibold px-3 py-1.5 rounded-full">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                Live
              </div>
            </div>
          </div>
          {/* ── Alert Banner ── */}
          {!alertDismissed && unassignedCount > 0 && (
            <div className="flex items-center justify-between gap-3 bg-rose-50 rounded-lg px-4 py-2.5">
              <div className="flex items-center gap-2 text-rose-600">
                <AlertCircle size={14} className="flex-shrink-0" />
                <span className="text-xs font-medium">{unassignedCount} unassigned booking{unassignedCount === 1 ? "" : "s"} require immediate attention</span>
              </div>
              <button
                onClick={() => alertDismissedSet(true)}
                className="text-[#344256] hover:text-rose-600 transition-colors flex-shrink-0"
              >
                <X size={14} />
              </button>
            </div>
          )}
        </div>

        <div className="px-4 xl:px-8 flex flex-col gap-8">

          {/* Outer flex: table area + sidebar */}
          <div className="flex gap-[24px] items-stretch">
            <div className="flex-1 min-w-0">
              {/* Header + Filters Card */}
              <div className="bg-white border border-gray-200 rounded-t-[32px] p-6 shadow-sm">
                {/* Title row */}
                <div className="flex items-start justify-between gap-6 mb-5">
                  <h2 className="text-[22px] font-bold text-[#00010E] leading-none">
                    All Dispatches <span className="text-[#6B7280] font-semibold">({totalCount.toLocaleString()})</span>
                  </h2>
                  <div className="flex flex-col items-end gap-1 text-right">
                    <div className="text-[11px] font-semibold text-[#DC2626] uppercase tracking-[0.16em]">
                      Total Result: {totalCount.toLocaleString()}
                    </div>
                    <div className="text-sm font-semibold text-[#00010E] leading-none">
                      Total Revenue:{" "}
                      <span className="text-blue-600 font-bold">${totalRevenue.toFixed(2)}</span>
                      <span className="text-xs font-normal text-gray-400 ml-1">(USD)</span>
                    </div>
                  </div>
                </div>

                {/* Filter Row 1 */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-3 mb-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.18em]">Service Date</label>
                    <DateRangePicker selectedDate={selectedDate} selectedDateSet={selectedDateSet} />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.18em]">Search In</label>
                    <select value={searchIn} onChange={e => setSearchIn(e.target.value)}
                      className="h-11 px-3 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white text-gray-700 min-w-[120px]">
                      <option value="">Select</option>
                      <option value="bookingId">Booking ID</option>
                      <option value="passenger">Passenger</option>
                      <option value="location">Location</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.18em]">Search For</label>
                    <select value={searchFor} onChange={e => setSearchFor(e.target.value)}
                      className="h-11 px-3 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white text-gray-700 min-w-[120px]">
                      <option value="">Select</option>
                      <option value="all">All</option>
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.18em]">Items/Page</label>
                    <select value={redPager} onChange={e => setRedPager(e.target.value)}
                      className="h-11 px-3 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white text-gray-700 min-w-[80px]">
                      <option value="DM">DM</option>
                      <option value="100">100</option>
                      <option value="250">250</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.18em]">Show</label>
                    <select value={show} onChange={e => setShow(e.target.value)}
                      className="h-11 px-3 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white text-gray-700 min-w-[100px]">
                      <option value="">Show</option>
                      <option value="all">All</option>
                      <option value="active">Active</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.18em]">Hide</label>
                    <select value={hide} onChange={e => setHide(e.target.value)}
                      className="h-11 px-3 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white text-gray-700 min-w-[100px]">
                      <option value="">Hide</option>
                      <option value="none">None</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                {/* Filter Row 2 */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Checkboxes */}
                  <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer select-none">
                    <input type="checkbox" checked={online} onChange={e => setOnline(e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 w-3.5 h-3.5" />
                    Online
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer select-none">
                    <input type="checkbox" checked={incPaidJobs} onChange={e => setIncPaidJobs(e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 w-3.5 h-3.5" />
                    Inc Paid Jobs
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer select-none">
                    <input type="checkbox" checked={incSettledJobs} onChange={e => setIncSettledJobs(e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 w-3.5 h-3.5" />
                    Inc Settled Jobs
                  </label>

                  <div className="flex items-center gap-1.5">
                    <label className="text-xs font-semibold text-gray-600">Alias:</label>
                    <select value={alias} onChange={e => setAlias(e.target.value)}
                      className="h-11 px-3 border border-gray-200 rounded-xl text-xs bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400">
                      <option value="All">All</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <label className="text-xs font-semibold text-gray-600">Vehicle:</label>
                    <select value={vehicle} onChange={e => setVehicle(e.target.value)}
                      className="h-11 px-3 border border-gray-200 rounded-xl text-xs bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400">
                      <option value="All">All</option>
                      <option value="Sedan">Sedan</option>
                      <option value="SUV">SUV</option>
                      <option value="Van">Van</option>
                    </select>
                  </div>

                  <input
                    type="text"
                    placeholder="Quick Search"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && applyFilters()}
                    className="h-11 px-3 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-400 min-w-[180px] bg-white text-gray-800"
                  />

                  <button onClick={applyFilters}
                    className="h-11 px-5 bg-blue-600 text-white text-xs font-semibold rounded-xl hover:bg-blue-700 transition-all shadow-sm">
                    Go
                  </button>
                  <button onClick={clearFilters}
                    className="h-11 px-5 bg-gray-700 text-white text-xs font-semibold rounded-xl hover:bg-gray-800 transition-all shadow-sm">
                    Clear Filter
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto border border-gray-200 shadow-sm custom-scrollbar">
                <table className="min-w-full border-collapse">
                  <thead>
                    {/* Group Header Row */}
                    <tr className="border-b border-gray-100">
                      {visibleGroups.map((group, i) => {
                        const colSpan = group.collapsed ? 1 : group.columns.length;
                        return (
                          <th
                            key={group.key}
                            colSpan={colSpan}
                            className={`py-3 px-2 text-center ${i !== 0 ? "border-l border-gray-100" : ""}`}
                          >
                            <button
                              onClick={() => toggleGroup(group.key)}
                              className="flex items-center justify-center gap-1.5 w-full group"
                            >
                              <ChevronLeft size={11} className="text-gray-400 group-hover:text-blue-500 transition-colors flex-shrink-0" />
                              <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-widest group-hover:text-blue-600 transition-colors whitespace-nowrap">
                                {group.title}
                              </span>
                              <ChevronRight size={11} className="text-gray-400 group-hover:text-blue-500 transition-colors flex-shrink-0" />
                            </button>
                          </th>
                        );
                      })}
                    </tr>

                    {/* Column Sub-Header Row */}
                    <tr className="border-b border-gray-100 bg-gray-50/60">
                      {visibleGroups.map((group, i) => {
                        if (group.collapsed) {
                          return (
                            <th key={group.key} className={`px-3 py-2 ${i !== 0 ? "border-l border-gray-100" : ""}`} />
                          );
                        }
                        return group.columns.map((col, j) => (
                          <th
                            key={col.name}
                            className={`px-3 py-2 text-[11px] font-bold text-[#001C34] whitespace-nowrap text-center tracking-tight ${j === 0 && i !== 0 ? "border-l border-gray-100" : ""}`}
                          >
                            {col.label}
                          </th>
                        ));
                      })}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-50">
                    {bookings.map(booking => {
                      const rowStyles = getAutomaticStatusStyles(getBookingSectionStatusToken(booking));
                      const styles = {
                        style: { color: rowStyles.text },
                        rowStyle: rowStyles.bg ? { backgroundColor: rowStyles.bg } : undefined,
                        rowClassName: "hover:brightness-[0.97] transition-all duration-200",
                      };
                      return (
                        <tr key={booking._id} style={styles.rowStyle} className={styles.rowClassName}>
                          {visibleGroups.map((group, i) => {
                            if (group.collapsed) {
                              return (
                                <td key={group.key} className={`px-3 py-3 ${i !== 0 ? "border-l border-gray-100/60" : ""}`} />
                              );
                            }
                            return group.columns.map((col, j) => (
                              <Fragment key={col.name}>
                                {(() => {
                                  const cell = renderCell(booking, group.key, col.name);
                                  // Clone cell to add border-l on first col of each group (except first group)
                                  if (j === 0 && i !== 0) {
                                    return (
                                      <td
                                        key={col.name}
                                        className={`px-3 py-3 whitespace-nowrap border-l border-gray-100/60`}
                                      >
                                        {cell.props.children}
                                      </td>
                                    );
                                  }
                                  return cell;
                                })()}
                              </Fragment>
                            ));
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {bookings.length === 0 && !isLoading && !isFetching && (
                  <div className="py-16 flex flex-col items-center justify-center text-gray-400">
                    <EmptyContent heading="No Dispatches Found" description="Try adjusting your filters or search query" />
                  </div>
                )}

                {(isLoading || isFetching) && (
                  <div className="p-8 flex items-center justify-center gap-3 text-sm text-gray-500">
                    <Loader2 className="animate-spin text-blue-500" size={20} />
                    <span>Synchronizing dispatch data...</span>
                  </div>
                )}
              </div>

              {/* Pagination hint */}
              <div className="mt-3 flex items-center justify-between text-xs text-gray-400 px-1">
                <span>{totalCount.toLocaleString()} total records</span>
                <span>Page {page}</span>
              </div>

            </div>{/* end main column */}

            {/* ─── Right Sidebar ─── */}
            <div className="w-72 flex-shrink-0 flex flex-col gap-8 bg-white border border-gray-200 rounded-[32px] p-5 shadow-sm max-h-full overflow-y-auto custom-scrollbar">

              {/* Live Activity Feed */}
              <div className="">
                <h3 className="text-[20px] font-medium text-[#001C34] mb-1">Live Activity Feed</h3>
                <div className="border-b border-gray-100 mb-4" />
                <div className="flex flex-col gap-4">
                  {liveActivity.length > 0 ? liveActivity.map((item, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="w-0.5 rounded-full flex-shrink-0 mt-0.5" style={{ backgroundColor: item.accent, minHeight: "100%" }} />
                      <div>
                        <p className="text-[10px] text-gray-400 mb-0.5">{item.time}</p>
                        <p className="text-xs font-semibold text-gray-800 leading-snug">{item.text}</p>
                      </div>
                    </div>
                  )) : (
                    <p className="text-xs text-gray-400 font-medium">No live dispatch activity yet.</p>
                  )}
                </div>
              </div>

              {/* Available Concierges */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-[20px] font-medium text-[#001C34]">
                    Available Concierges <span className="text-gray-400 font-normal">({availableConcierges.length})</span>
                  </h3>
                  <button 
                    onClick={() => navigate("/concierges")}
                    className="p-1.5 hover:bg-gray-100 rounded-full transition-colors group"
                    title="View All Concierges"
                  >
                    <ArrowUpRight size={18} className="text-gray-400 group-hover:text-blue-500" />
                  </button>
                </div>
                <div className="border-b border-[#E2E8F0] mb-4" />
                <div className="flex flex-col gap-4">
                  {availableConcierges.length > 0 ? availableConcierges.map((c, i) => {
                    const availability = getAvailabilityMeta(c.availabilityStatus);
                    return (
                      <div
                        key={c._id || i}
                        className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-1.5 -m-1.5 rounded-xl transition-colors"
                        onClick={() => c._id && navigate(`/dispatch/concierge/${c._id}`)}
                      >
                        {/* Avatar */}
                        <div className="relative flex-shrink-0">
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold"
                            style={{ backgroundColor: "#6366F1" }}
                          >
                            {c.initials}
                          </div>
                          {/* Online dot */}
                          <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 border-2 border-white rounded-full ${availability.dotClassName}`} />
                        </div>
                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-gray-800 truncate">{c.name}</p>
                          <p className="text-[10px] text-gray-500">
                            <span className="text-yellow-400">★</span> {c.rating.toFixed(1)} Rating · {c.jobs} total jobs
                          </p>
                          <p className={`text-[10px] font-semibold ${availability.textClassName}`}>
                            {availability.label}
                          </p>
                        </div>
                      </div>
                    );
                  }) : (
                    <p className="text-xs text-gray-400 font-medium">No concierge data available.</p>
                  )}
                </div>
              </div>

            </div>{/* end sidebar */}
          </div>{/* end outer flex */}
        </div>{/* end padding wrapper */}

      </RootContainer>
    </>
  );
}
