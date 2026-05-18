import { useParams, Link, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import tls from "../../../assets/booking/tls.svg";
import { openTidioChat } from "../../../components/TidioChatbot";
import logo from "@ui/assets/logo/logo-light-bg-v2.svg";
import {
  RootContainer,
  Button,
  Modal,
  toast,
  RouteMap,
} from "@ui/components";
import {
  Calendar,
  Clock,
  Plane,
  MapPin,
  User,
  Mail,
  Phone,
  Info,
  ChevronRight,
  ChevronLeft,
  Download,
  CheckCircle2,
  Navigation,
  MessageCircle,
  Briefcase,
  Star,
  CheckCheck,
  Flag,
  AlertCircle,
  PhoneCall,
  Tag,
  X,
  FileText,
  XCircle
} from "lucide-react";
import { cn } from "@ui/utils";
import { useDispatch, useStartChat } from "@ui/hooks";
import { startCall } from "@ui/peer/utils";
import { useGetConciergeAssignmentByIdQuery, useAcceptBookingAssignmentMutation, useRejectBookingAssignmentMutation, useUpdateAssignmentStatusMutation, useFlagBookingAssignmentMutation, useReportIssueMutation, useRateClientMutation, useGetConciergeAssignmentTrackingQuery, useToggleLocationSharingMutation, useGetFlightStatusQuery, useUpdateConciergeTrackingLocationMutation } from "@ui/api";
import { useSocketListeners } from "@ui/socket";
import { SOCKET_EVENTS } from "@config";


// RouteMap is imported from @ui/components

// ------------------------- Dummy Data -------------------------

const DUMMY_DETAILS = {
  id: "WG2026-FKGJ039KF",
  status: "PENDING", // "PENDING", "ACCEPTED", "IN_PROGRESS", "EN_ROUTE", "ON_SITE", "WITH_CLIENT", "COMPLETED"
  priority: "High Priority",
  reservationType: "Departing",
  serviceType: "Curbside Assistance",
  package: "Gold",
  pickupLocation: "Gate B12",
  dropOffLocation: "Gate C45",
  assignmentDateTime: "Feb 24, 2026 10:31",

  flight: {
    code: "DEN",
    name: "Denver International Airport",
    location: "Stonewall, USA",
    airline: "United Airline",
    flightNumber: "UAD 345450T",
    gate: "Gate B12",
    terminal: "West",
    scheduledDateTime: "Feb 23, 2026 14:32",
    status: "Boarding"
  },

  passenger: {
    firstName: "Ezekiel",
    lastName: "Olayiwola",
    title: "Mr.",
    age: 67,
    email: "ezeydesign1@gmail.com",
    phone: "+1 303 328 7104",
    language: "English",
    gender: "Male",
    counts: {
      adults: 2,
      children: 1,
      infants: 0,
      bags: 1,
      pets: 1,
      carSeats: 1
    },
    carSeatDetails: {
      count: 2,
      childrenAge: "2 Years",
      childrenWeight: "16kg"
    },
    travelingWithChildren: "Yes",
    lookingForCarSeat: "Yes",
    specialServices: ["Wheelchair Assistance", "Premium Lounge Access", "Unaccompanied Minor Service"],
    instructions: "Client mentioned they have mobility assistance requirements. Please ensure vehicle accessibility."
  },

  coordination: {
    locationType: "Stonewall, USA",
    terminal: "Terminal AB12",
    date: "2026-02-15",
    zone: "Area B12",
    time: "14:30",
    chauffeur: {
      company: "Rocky's Limo Worldwide",
      name: "Smith Jerry",
      confirmationNo: "RKY-86576-7563",
      plateNo: "DEN 345 LA",
      phone: "+1 (303) 328 7104"
    },
    driverName: "Michael Olayiwola",
    emergencyContact: "+1 (303) 328 7104",
    additionalNotes: "Client mentioned they have mobility assistance requirements. Please ensure vehicle accessibility."
  },

  earning: {
    packagePrice: 330.00,
    serviceFee: 80.00,
    travelCalculation: 30.00,
    timeAdjustment: 30.00,
    airportAdjustment: 10.00,
    addOns: [
      { label: "Wheelchair Assistance", price: 5.00 },
      { label: "Unaccompanied Minor Service", price: 5.00 },
      { label: "Premium Lounge Access", price: 0.00 }
    ],
    tax: 0.00,
    total: 234.00,
    bookingDate: "Feb 14, 2026 14:00",
    paymentStatus: "Paid"
  },

  client: {
    id: "user-dummy-id-123",
    _id: "user-dummy-id-123",
    name: "Jane Doe",
    rating: 4.8,
    avatar: "https://i.pravatar.cc/150?u=jane",
    email: "janedoe@gmail.com",
    phone: "+2349103287104"
  }
};

function normalizeAssignmentStatus(status) {
  if (!status) return "PENDING";
  const normalized = String(status).trim().toUpperCase().replaceAll(" ", "_");
  const aliases = {
    DONE: "COMPLETED",
    ON_THE_WAY: "EN_ROUTE",
    ON_LOCATION: "ON_SITE",
  };
  return aliases[normalized] || normalized;
}

export function AssignmentDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [view, setView] = useState("details");
  
  // Fetch assignment details from API
  const { data, isLoading, isError, refetch } = useGetConciergeAssignmentByIdQuery({ id }, { pollingInterval: 15000 });
  const apiData = data?.data;

  useSocketListeners({
    [SOCKET_EVENTS.CACHE_INVALIDATE]: (_socket, payload) => {
      if (payload?.type === "Bookings" && (payload?.id === id || payload?.id === apiData?._id?.toString())) {
        refetch();
      }
    },
  });

  useEffect(() => {
    if (!apiData) return;
    const isCancelled = apiData.status === "CANCELLED" || apiData.subStatus === "ADMIN_REJECTED";
    if (isCancelled) navigate("/assignments?tab=rejected", { replace: true });
  }, [apiData?.status, apiData?.subStatus, navigate]);
  
  // Transform API data to match component format
  const booking = apiData ? {
    id: apiData.bookingId || apiData._id,
    _id: apiData._id,
    status: normalizeAssignmentStatus(apiData.dispatchStatus || apiData.subStatus || apiData.status), // Prefer live assignment status, but keep safe fallbacks
    bookingStatus: apiData.status, // Keep original status as bookingStatus
    priority: apiData.priority || "NORMAL",
    reservationType: apiData.reservationType || "N/A",
    serviceType: apiData.serviceType,
    package: apiData.packageTier,
    pickupLocation: apiData.pickupLocation || "N/A",
    dropOffLocation: apiData.dropOffLocation || "N/A",
    assignmentDateTime: apiData.assignmentDateTime || "N/A",
    createdAt: apiData.createdAt || null,
    // Add raw timestamps for timer calculations
    flightDateTime: apiData.flight?.dateTime,
    assignedAt: apiData.assignment?.assignedAt,
    acceptedAt: apiData.assignment?.acceptedAt,
    startedAt: apiData.assignment?.startedAt,
    clientConfirmedAt: apiData.assignment?.clientConfirmedAt,
    completedAt: apiData.assignment?.completedAt,
    serviceDurationSeconds: apiData.assignment?.serviceDurationSeconds,
    flight: {
      code: apiData.flight?.code || "N/A",
      name: apiData.flight?.name || "N/A",
      location: apiData.flight?.location || "N/A",
      airline: apiData.flight?.airline || "N/A",
      flightNumber: apiData.flight?.flightNo || "N/A",
      gate: apiData.flight?.gate || "N/A",
      terminal: apiData.flight?.terminal || "N/A",
      scheduledDateTime: apiData.flight?.scheduledDateTime || "N/A",
      status: apiData.flight?.status || "N/A"
    },
    passenger: {
      firstName: apiData.passenger?.firstName || "",
      lastName: apiData.passenger?.lastName || "",
      title: apiData.passenger?.title || "Mr.",
      avatar: apiData.client?.avatar || null,
      age: apiData.passenger?.age || 0,
      email: apiData.passenger?.email || "N/A",
      phone: apiData.passenger?.phone || "N/A",
      language: apiData.passenger?.language || "N/A",
      gender: apiData.passenger?.gender || "N/A",
      counts: apiData.extras || {
        adults: 0,
        children: 0,
        infants: 0,
        bags: 0,
        pets: 0,
        carSeats: 0
      },
      carSeatDetails: apiData.passenger?.carSeatDetails || {
        count: 0,
        childrenAge: "N/A",
        childrenWeight: "N/A"
      },
      travelingWithChildren: apiData.passenger?.travelingWithChildren ? "Yes" : "No",
      lookingForCarSeat: apiData.passenger?.lookingForCarSeat ? "Yes" : "No",
      specialServices: apiData.passenger?.specialServices || [],
      instructions: apiData.passenger?.note || "No special instructions"
    },
    coordination: apiData.coordination || {},
    earning: apiData.earning ? {
      amount: apiData.earning.total || 0,
      tier: apiData.packageTier || "N/A",
      addOns: apiData.earning.addOns || [],
      packagePrice: apiData.earning.packagePrice,
      serviceFee: apiData.earning.serviceFee,
      travelCalculation: apiData.earning.travelCalculation,
      timeAdjustment: apiData.earning.timeAdjustment,
      airportAdjustment: apiData.earning.airportAdjustment,
      tax: apiData.earning.tax,
      total: apiData.earning.total || 0,
      bookingDate: apiData.earning.bookingDate,
      paymentStatus: apiData.earning.paymentStatus
    } : {
      amount: 0,
      tier: "N/A",
      addOns: []
    },
    client: apiData.client || {},
    tracking: apiData.tracking || {}
  } : null;

  if (isLoading) {
    return (
      <RootContainer>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
            <p className="text-[14px] text-[#64748B] font-medium">Loading assignment details...</p>
          </div>
        </div>
      </RootContainer>
    );
  }

  if (isError || !booking) {
    return (
      <RootContainer>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <XCircle size={48} className="text-[#F5222D] mx-auto mb-4" />
            <h3 className="text-[18px] font-bold text-[#0F172A] mb-2">Failed to load assignment</h3>
            <p className="text-[14px] text-[#64748B] font-medium mb-6">Unable to fetch assignment details. Please try again.</p>
            <Button onClick={() => navigate("/assignments")} className="bg-[#3B82F6] text-white px-6 py-3 rounded-full">
              Back to Assignments
            </Button>
          </div>
        </div>
      </RootContainer>
    );
  }

  return (
    <RootContainer>
      {/* Breadcrumb Header */}
      <div className="flex items-center gap-4 mb-2">
        {view === "tracking" ? (
          <button
            onClick={() => setView("details")}
            className="py-2 px-4 rounded-[8px] border border-[#E2E8F0] flex items-center gap-1.5 text-[20px] font-medium text-[#64748B] hover:text-[#0F172A] transition-colors"
          >
            <ChevronLeft size={16} />
            Back
          </button>
        ) : (
          <button onClick={() => navigate("/assignments")} className="py-2 px-4 rounded-[8px] border border-[#E2E8F0] flex items-center gap-1.5 text-[20px] font-medium text-[#001C34] hover:text-[#0F172A] transition-colors">
            <ChevronLeft size={16} />
            Back
          </button>
        )}
        <div className="flex items-center gap-2">
          <span
            className={`text-[24px] font-bold transition-colors ${view === "tracking" ? "text-[#64748B] hover:text-[#0F172A] cursor-pointer" : "text-[#0F172A]"}`}
            onClick={() => setView("details")}
          >
            Assignment
          </span>
          <ChevronRight size={16} className="text-[#CBD5E1]" />
          <span
            className={`text-[24px] font-medium transition-colors ${view === "tracking" ? "text-[#64748B] hover:text-[#3B82F6] cursor-pointer" : "text-[#3B82F6]"}`}
            onClick={() => setView("details")}
          >
            {booking.id}
          </span>
          {view === "tracking" && (
            <>
              <ChevronRight size={16} className="text-[#CBD5E1]" />
              <span className="text-[16px] font-medium text-[#3B82F6]">Tracking</span>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-col xl:flex-row gap-8">
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col gap-8">
          {view === "details" ? (
            <>
              <ServiceInformation booking={booking} />
              <FlightDetails flight={booking.flight} bookingId={booking._id} />
              <PassengerInformation passenger={booking.passenger} />
              <DropOffCoordination coordination={booking.coordination} />
              <EarningInformation earning={booking.earning} bookingId={booking.id} />
            </>
          ) : (
            <TrackingView booking={booking} />
          )}
        </div>

        {/* Right Sidebar */}
        {view === "details" && (
          <div className="w-full xl:w-[380px] flex flex-col gap-8">
            <AssignmentActions booking={booking} bookingId={booking._id} />

            {(booking.status === "ACCEPTED" || booking.status === "IN_PROGRESS" || booking.status === "EN_ROUTE" || booking.status === "ON_SITE" || booking.status === "WITH_CLIENT" || booking.status === "COMPLETED") && (
              <ServiceTimer booking={booking} />
            )}

              <Button
                onClick={() => setView("tracking")}
                className="w-full bg-[#00A63E] hover:opacity-90 text-white rounded-full h-14 font-medium text-[14px] shadow-sm flex items-center justify-center gap-2 transition-all"
              >
                <img src={tls} alt="Track Live service" className="w-5 h-5 brightness-0 invert" />
                {booking.status === "COMPLETED" ? "View Tracking Details" : "Track Live Service"}
              </Button>

            <ClientCard client={booking.client} status={booking.status} />

            {(booking.status !== "PENDING" && booking.status !== "REJECTED" && booking.status !== "CANCELLED") && (
              <QuickActions status={booking.status} bookingId={booking._id} />
            )}
          </div>
        )}
      </div>
    </RootContainer>
  );
}

// ------------------------- Sub-Components -------------------------

function ServiceInformation({ booking }) {
  const isPending = booking.status === "PENDING";
  const isAccepted = booking.status === "ACCEPTED";
  const isInProgress = booking.status === "IN_PROGRESS";
  const isOnSite = booking.status === "ON_SITE";
  const isCompleted = booking.status === "COMPLETED";
  const assignmentDateTimeParts = String(booking.assignmentDateTime || "N/A").split(" ");
  const assignmentDateLabel =
    assignmentDateTimeParts.length >= 2 ? `${assignmentDateTimeParts[0]} ${assignmentDateTimeParts[1]}` : String(booking.assignmentDateTime || "N/A");
  const assignmentTimeLabel =
    assignmentDateTimeParts.length >= 3 ? assignmentDateTimeParts.slice(2).join(" ") : "N/A";

  return (
    <div className="bg-white rounded-[32px] p-8 border border-[#E2E8F0] shadow-sm relative overflow-hidden">
      {/* Header Row */}
      <div className="flex justify-between items-center mb-6 pb-6 border-b border-[#F1F5F9]">
        <div className="flex items-center gap-3">
          <Briefcase size={24} className="text-[#0F172A]" />
          <h3 className="text-[16px] font-bold text-[#0F172A]">Service Information</h3>
        </div>
        <div className="flex items-center gap-3">
          <span className={cn(
            "px-4 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-2 border uppercase text-nowrap",
            isPending && "bg-[#FFF9F0] text-[#D97706] border-[#FFE7CC]",
            isAccepted && "bg-[#E6F4FF] text-[#0070F3] border-[#BAE0FF]",
            isInProgress && "bg-[#F3E8FF] text-[#9333EA] border-[#E9D5FF]",
            booking.status === "EN_ROUTE" && "bg-[#E0F2FE] text-[#0284C7] border-[#BAE6FD]",
            (isOnSite || booking.status === "WITH_CLIENT") && "bg-[#F7FEE7] text-[#65A30D] border-[#D9F99D]",
            isCompleted && "bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]",
          )}>
            {booking.status.replace("_", " ")}
            {isAccepted || isCompleted ? <CheckCheck size={14} className={isCompleted ? "text-[#2E7D32]" : "text-[#0070F3]"} /> : booking.status === "EN_ROUTE" || isOnSite || booking.status === "WITH_CLIENT" ? <CheckCheck size={14} /> : <Clock size={14} />}
          </span>
          <span className="bg-[#FFF1F1] text-[#F5222D] border border-[#F5222D] px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-tight">
            {booking.priority}
          </span>
        </div>
      </div>

      {/* Reservation Type Bar */}
      <div className="flex justify-between items-center mb-5">
        <div>
          <span className="text-[13px] font-bold text-[#001C34]">Reservation Type:</span>
        </div>
        <div className="bg-[#DFE7EF] border border-[#001A24] text-[#001A24] px-4 py-2 rounded-full flex items-center gap-2 text-[11px] font-bold">
          <Plane size={14} className="-rotate-45" />
          {booking.reservationType}
        </div>
      </div>

      {/* Information Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-12 mb-6">
        <div>
          <div className="text-[11px] text-[#6B7280] mb-2 font-[400] uppercase tracking-wide">Service Type:</div>
          <div className="text-[14px] font-bold text-[#001C34]">{booking.serviceType}</div>
        </div>
        <div>
          <div className="text-[11px] text-[#6B7280] mb-2 font-[400] uppercase tracking-wide">Package:</div>
          <div className="text-[14px] font-bold text-[#001C34]">{booking.package}</div>
        </div>
        <div>
          <div className="text-[11px] text-[#6B7280] mb-2 font-[400] uppercase tracking-wide">Pickup Location:</div>
          <div className="text-[14px] font-bold text-[#001C34]">{booking.pickupLocation}</div>
        </div>
        <div>
          <div className="text-[11px] text-[#6B7280] mb-2 font-[400] uppercase tracking-wide">Drop-off Location:</div>
          <div className="text-[14px] font-bold text-[#001C34]">{booking.dropOffLocation}</div>
        </div>
      </div>

      {/* Bottom Date/Time Section */}
      <div className="pt-8 border-t border-[#F1F5F9]">
        <div className="text-[11px] text-[#6B7280] mb-4 font-[400] uppercase tracking-wide">Assignment Date & Time</div>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3 text-[14px] font-bold text-[#001C34]">
            <Calendar size={18} className="text-[#94A3B8]" />
            {assignmentDateLabel}
          </div>
          <div className="flex items-center gap-3 text-[14px] font-bold text-[#001C34]">
            <Clock size={18} className="text-[#94A3B8]" />
            {assignmentTimeLabel}
          </div>
        </div>
      </div>
    </div>
  );
}

function FlightDetails({ flight, bookingId }) {
  const { data: flightStatusData, isLoading: isLoadingStatus } = useGetFlightStatusQuery(
    { id: bookingId },
    { skip: !bookingId, pollingInterval: 60000 }
  );
  const liveStatus = flightStatusData?.data?.status || flight.status || "N/A";

  return (
    <div className="bg-white rounded-[32px] p-8 border border-[#E2E8F0] shadow-sm">
      <div className="flex items-center gap-3 mb-5 pb-6 border-b border-[#F1F5F9]">
        <Plane size={24} className="text-[#0F172A]" />
        <h3 className="text-[16px] font-bold text-[#0F172A]">Flight Details</h3>
      </div>

      <div className="space-y-4 mb-5">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 text-[11px] text-[#6B7280] font-[400] uppercase tracking-wide mb-1">
              <Plane size={14} className="text-[#94A3B8]" />
              Airport Code:
            </div>
            <div className="text-[16px] font-bold text-[#001C34]">{flight.code}</div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`px-4 py-1 rounded-full text-[12px] font-bold uppercase bg-[#E6F7FF] text-[#3B82F6] border border-[#BAE0FF]`}>
              {isLoadingStatus ? "..." : liveStatus}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
          <div>
            <div className="flex items-center gap-2 text-[11px] text-[#6B7280] font-[400] uppercase tracking-wide mb-1">
              <Plane size={14} className="text-[#94A3B8]" />
              Airport Name:
            </div>
            <div className="text-[15px] font-bold text-[#001C34]">{flight.name}</div>
          </div>
          <div>
            <div className="flex items-center gap-2 text-[11px] text-[#6B7280] font-[400] uppercase tracking-wide mb-1">
              <MapPin size={14} className="text-[#94A3B8]" />
              Location:
            </div>
            <div className="text-[15px] font-bold text-[#001C34]">{flight.location}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
          <div>
            <div className="text-[11px] text-[#6B7280] font-[400] uppercase tracking-wide mb-2">Airline:</div>
            <div className="flex items-center gap-2 text-[15px] font-bold text-[#001C34]">
              <div className="size-6 bg-[#1A3668] rounded-full flex items-center justify-center p-1">
                <Plane size={14} className="text-white -rotate-45" />
              </div>
              {flight.airline}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#6B7280] font-[400] uppercase tracking-wide mb-2">Flight Number:</div>
            <div className="text-[15px] font-bold text-[#001C34]">{flight.flightNumber}</div>
          </div>
        </div>
      </div>

      <div className="pt-8 border-t border-[#F1F5F9] flex flex-wrap justify-between gap-8">
        <div>
          <div className="text-[11px] text-[#6B7280] font-[400] uppercase tracking-wide mb-2">Gate:</div>
          <div className="text-[14px] font-bold text-[#001C34]">{flight.gate}</div>
        </div>
        <div>
          <div className="text-[11px] text-[#6B7280] font-[400] uppercase tracking-wide mb-2">Terminal:</div>
          <div className="text-[14px] font-bold text-[#001C34]">{flight.terminal}</div>
        </div>
        <div className="md:text-right">
          <div className="text-[11px] text-[#6B7280] font-[400] uppercase tracking-wide mb-2">Scheduled Date & Time:</div>
          <div className="text-[14px] font-bold text-[#001C34]">{flight.scheduledDateTime}</div>
        </div>
      </div>
    </div>
  );
}

function PassengerInformation({ passenger }) {
  const DetailRow = ({ label, value }) => (
    <div className="text-[14px] text-[#64748B] font-medium">
      {label}: <span className="text-[#001C34] font-bold ml-1">{value}</span>
    </div>
  );

  return (
    <div className="bg-white rounded-[32px] p-8 border border-[#E2E8F0] shadow-sm">
      <div className="flex items-center gap-3 mb-8 pb-6 border-b border-[#F1F5F9]">
        <User size={24} className="text-[#0F172A]" />
        <h3 className="text-[16px] font-bold text-[#0F172A]">Passenger Information</h3>
      </div>

      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-8 pb-8 border-b border-[#F1F5F9]">
        <div className="relative">
          <div className="size-20 rounded-full border-[3px] border-[#F1F5F9] p-1 bg-white ring-4 ring-[#F8FAFC]">
            {passenger.avatar ? (
              <img
                src={passenger.avatar}
                alt=""
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-[#F8FAFC] flex items-center justify-center text-[#94A3B8]">
                <User size={28} />
              </div>
            )}
          </div>
        </div>
        <div className="flex-1 text-center md:text-left pt-2">
          <h4 className="text-[18px] font-bold text-[#0F172A] mb-2">{passenger.title} {passenger.firstName} {passenger.lastName}</h4>
          <div className="flex flex-wrap justify-center md:justify-start items-center gap-x-6 gap-y-2 text-[14px] text-[#64748B]">
            <span className="font-medium">Age: <span className="text-[#0F172A] font-bold">{passenger.age}</span></span>
            <span className="flex items-center gap-2 font-medium">
              <Mail size={16} className="text-[#94A3B8]" />
              {passenger.email}
            </span>
            <span className="flex items-center gap-2 font-medium">
              <Phone size={16} className="text-[#94A3B8]" />
              {passenger.phone}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-6 mb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-12">
          <DetailRow label="Language" value={passenger.language} />
          <DetailRow label="Gender" value={passenger.gender} />
          <div className="hidden lg:block"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-12">
          <DetailRow label="Adults" value={passenger.counts.adults} />
          <DetailRow label="Children" value={passenger.counts.children} />
          <DetailRow label="Infant" value={passenger.counts.infants} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-12">
          <DetailRow label="Bag" value={passenger.counts.bags} />
          <DetailRow label="Pets" value={passenger.counts.pets} />
          <DetailRow label="Car Seat" value={passenger.counts.carSeats} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-12">
          <DetailRow label="Car Seat" value={passenger.carSeatDetails.count} />
          <DetailRow label="Children Age" value={passenger.carSeatDetails.childrenAge} />
          <DetailRow label="Children Weight" value={passenger.carSeatDetails.childrenWeight} />
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between gap-6 mb-10 pb-8 border-b border-[#F1F5F9]">
        <div className="text-[14px] text-[#64748B] font-medium">
          Traveling with children: <span className="text-[#0F172A] font-bold">{passenger.travelingWithChildren}</span>
        </div>
        <div className="text-[14px] text-[#64748B] font-medium md:text-right">
          Looking for a car seat for your kids: <span className="text-[#0F172A] font-bold">{passenger.lookingForCarSeat}</span>
        </div>
      </div>

      <div className="mb-10">
        <h4 className="text-[14px] font-bold text-[#0F172A] mb-4">Special Services</h4>
        {passenger.specialServices.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {passenger.specialServices.map((service, idx) => (
              <span key={idx} className="px-5 py-2 bg-white border border-[#F1F5F9] rounded-full text-[12px] font-bold text-[#475569] shadow-sm">
                {service}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-[14px] text-[#64748B] font-medium">No special services</p>
        )}
      </div>

      <div className="bg-[#F8FAFC] border border-[#F1F5F9] rounded-[24px] p-6">
        <h5 className="text-[15px] font-bold text-[#0F172A] mb-3">Special Instructions</h5>
        <p className="text-[14px] text-[#64748B] leading-relaxed font-medium">
          {passenger.instructions}
        </p>
      </div>
    </div>
  );
}

function DropOffCoordination({ coordination }) {
  const chauffeur = coordination?.chauffeur || {};
  const hasDriver = Boolean(
    chauffeur.company ||
      chauffeur.name ||
      chauffeur.confirmationNo ||
      chauffeur.plateNo ||
      chauffeur.phone ||
      coordination?.driverName
  );

  return (
    <div className="bg-white rounded-[32px] p-8 border border-[#E2E8F0] shadow-sm">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2.5 bg-[#F5F3FF] rounded-xl text-[#8B5CF6]">
          <Navigation size={22} />
        </div>
        <h3 className="text-[16px] font-bold text-[#0F172A]">Drop-Off Coordination Details</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12 mb-10">
        <InfoItem label="Drop-Off Location Type:" value={coordination.locationType || "N/A"} icon={MapPin} />
        <InfoItem label="Airport Terminal:" value={coordination.terminal || "N/A"} />
        <InfoItem label="Drop-Off Date:" value={coordination.date || "N/A"} icon={Calendar} />
        <InfoItem label="Specific Zone / Area:" value={coordination.zone || "N/A"} />
        <InfoItem label="Drop-Off Time:" value={coordination.time || "N/A"} icon={Clock} />
      </div>

      <p className="text-[13px] text-[#64748B] font-medium mb-8">Do you have a driver dropping you off at the airport? <span className="text-[#0F172A] font-bold ml-2">{hasDriver ? "Yes" : "No"}</span></p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12 mb-10 py-8 border-y border-[#F1F5F9]">
        <InfoItem label="Chauffeur Company Name:" value={chauffeur.company || "N/A"} />
        <InfoItem label="Chauffeur Name:" value={chauffeur.name || "N/A"} />
        <InfoItem label="Confirmation Number:" value={chauffeur.confirmationNo || "N/A"} />
        <InfoItem label="Vehicle Plate Number:" value={chauffeur.plateNo || "N/A"} />
        <InfoItem label="Chauffeur Contact Number:" value={chauffeur.phone || "N/A"} icon={Phone} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12 mb-10">
        <InfoItem label="Enter Contact Full Name:" value={coordination.driverName || "N/A"} />
        <InfoItem label="Emergency Contact Phone Number:" value={coordination.emergencyContact || "N/A"} icon={Phone} />
      </div>

      <div className="bg-[#F8FAFC] border border-[#F1F5F9] rounded-2xl p-6">
        <h5 className="text-[12px] font-bold text-[#0F172A] mb-2 uppercase tracking-tight">Additional Instructions / Operational Notes</h5>
        <p className="text-[13px] text-[#64748B] leading-relaxed font-medium">{coordination.additionalNotes || "No additional instructions"}</p>
      </div>
    </div>
  );
}

function EarningInformation({ earning, bookingId }) {
  const packagePrice = Number(earning?.packagePrice || 0);
  const serviceFee = Number(earning?.serviceFee || 0);
  const travelCalculation = Number(earning?.travelCalculation || 0);
  const timeAdjustment = Number(earning?.timeAdjustment || 0);
  const airportAdjustment = Number(earning?.airportAdjustment || 0);
  const tax = Number(earning?.tax || 0);
  const addOns = earning?.addOns || [];
  const total = Number(earning?.total || earning?.amount || 0);
  const paymentStatus = earning?.paymentStatus || "Pending";
  const paymentStatusClass =
    paymentStatus === "Paid" ? "text-[#34A853]" : paymentStatus === "Refunded" ? "text-[#EA4335]" : "text-[#F59E0B]";

  const handleDownloadReceipt = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-[32px] p-8 border border-[#E2E8F0] shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A]">
          <Calendar size={22} />
        </div>
        <h3 className="text-[16px] font-bold text-[#0F172A]">Earning Information</h3>
      </div>

      <div className="border-t border-[#F1F5F9] pt-5">
        <div className="space-y-3">
          <h4 className="text-[14px] font-bold text-[#0F172A] uppercase tracking-tight">Service Package:</h4>
          <PriceRow label={`${earning.tier || "Service"} Package:`} value={packagePrice} />
          <PriceRow label="Service Fee:" value={serviceFee} />
          <PriceRow label="Traveler Calculation:" value={travelCalculation} />
          <PriceRow label="Time Adjustment:" value={timeAdjustment} />
          <PriceRow label="Airport Adjustment:" value={airportAdjustment} />
        </div>

        {addOns.length > 0 && (
          <div className="space-y-3 mt-5 pt-5 border-t border-[#F1F5F9]">
            <h4 className="text-[14px] font-bold text-[#0F172A] uppercase tracking-tight">Add-Ons Service:</h4>
            {addOns.map((addon, idx) => (
              <PriceRow key={idx} label={`${addon.label || addon.name || `Add-on ${idx + 1}`}:`} value={addon.price || 0} />
            ))}
          </div>
        )}

        <div className="mt-5 pt-5 border-t border-[#F1F5F9]">
          <PriceRow label="Tax:" value={tax} />
        </div>

        <div className="flex justify-between items-center pt-5 mt-5 border-t border-[#F1F5F9]">
          <span className="text-[20px] font-bold text-[#0F172A]">Estimated Earning:</span>
          <span className="text-[28px] font-bold text-[#0F172A]">${total.toFixed(2)}</span>
        </div>

        <div className="mt-5 pt-5 border-t border-[#F1F5F9] space-y-3 text-[13px]">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
            <span className="text-[#64748B] font-medium">Assignment ID:</span>
            <span className="text-[#0F172A] font-bold">{bookingId}</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
            <span className="text-[#64748B] font-medium">Booking Date & Time:</span>
            <span className="text-[#0F172A] font-bold">{earning?.bookingDate || "N/A"}</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
            <span className="text-[#64748B] font-medium">Payment Status:</span>
            <span className={`font-bold ${paymentStatusClass}`}>{paymentStatus}</span>
          </div>
        </div>

        <Button
          onPress={handleDownloadReceipt}
          variant="flat"
          className="w-full mt-6 h-12 bg-[#F1F5F9] text-[#64748B] border border-[#E2E8F0] rounded-full font-semibold flex items-center justify-center gap-2 transition-colors hover:bg-[#E2E8F0]"
        >
          <Download size={18} />
          Download Receipt
        </Button>
      </div>
    </div>
  );
}

function PriceRow({ label, value, isText }) {
  return (
    <div className="flex justify-between items-center gap-4 text-[13px] font-medium">
      <span className="text-[#64748B]">{label}</span>
      <span className="font-bold text-[#0F172A] text-right">
        {isText ? value : typeof value === 'number' ? `$${Math.abs(value).toFixed(2)}` : value}
      </span>
    </div>
  );
}

function AssignmentActions({ booking, bookingId }) {
  const [isPendingConfirmation, setIsPendingConfirmation] = useState(false);
  const [isCompletionModalOpen, setIsCompletionModalOpen] = useState(false);
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);
  const status = booking.status;
  
  const [acceptAssignment, { isLoading: isAccepting }] = useAcceptBookingAssignmentMutation();
  const [rejectAssignment, { isLoading: isRejecting }] = useRejectBookingAssignmentMutation();
  const [updateStatus, { isLoading: isUpdating }] = useUpdateAssignmentStatusMutation();

  const handleAccept = async () => {
    try {
      const response = await acceptAssignment({ bookingId }).unwrap();
      console.log("Accept response:", response);
      toast.success(response?.message || "Assignment accepted successfully!");
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      console.error("Failed to accept assignment:", error);
      toast.error(error?.data?.message || "Failed to accept assignment. Please try again.");
    }
  };

  const handleReject = async () => {
    if (!confirm("Are you sure you want to reject this assignment?")) return;
    
    try {
      const response = await rejectAssignment({ bookingId }).unwrap();
      console.log("Reject response:", response);
      toast.success(response?.message || "Assignment rejected successfully!");
      setTimeout(() => window.location.href = "/assignments", 1000);
    } catch (error) {
      console.error("Failed to reject assignment:", error);
      toast.error(error?.data?.message || "Failed to reject assignment. Please try again.");
    }
  };

  const handleStart = async () => {
    try {
      const response = await updateStatus({ bookingId, status: "IN_PROGRESS" }).unwrap();
      console.log("Start response:", response);
      toast.success(response?.message || "Assignment started successfully!");
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      console.error("Failed to start assignment:", error);
      toast.error(error?.data?.message || "Failed to start assignment. Please try again.");
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      const payload = { bookingId, status: newStatus };

      if (newStatus === "COMPLETED" && booking.startedAt) {
        payload.serviceDurationSeconds = Math.max(0, Math.round((Date.now() - new Date(booking.startedAt).getTime()) / 1000));
      }

      const response = await updateStatus(payload).unwrap();
      console.log("Status update response:", response);
      toast.success(response?.message || `Status updated to ${newStatus} successfully!`);
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      console.error("Failed to update status:", error);
      toast.error(error?.data?.message || "Failed to update status. Please try again.");
    }
  };

  return (
    <div className="bg-white p-6 rounded-[32px] border border-[#E2E8F0] shadow-sm">
      <h4 className="text-[18px] font-bold text-[#0F172A] mb-6 pb-4 border-b border-[#F1F5F9]">Assignment Actions</h4>

      {(status === "ASSIGNED" || status === "PENDING") && (
        <div className="flex flex-col gap-4 mt-4">
          <Button 
            onClick={handleAccept}
            disabled={isAccepting || isRejecting || isUpdating}
            className="w-full bg-[#4CAF50] hover:bg-[#43A047] text-white font-bold h-12 rounded-full shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAccepting ? "Accepting..." : "Accept Assignment"}
          </Button>
          <Button 
            onClick={handleReject}
            disabled={isAccepting || isRejecting || isUpdating}
            className="w-full bg-[#FFF1F0] text-[#F5222D] hover:bg-[#FFD8D8] font-bold h-12 rounded-full border border-[#FFA39E] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isRejecting ? "Rejecting..." : "Reject Assignment"}
          </Button>
        </div>
      )}

      {status === "ACCEPTED" && (
        <div className="flex flex-col gap-4 mt-4">
          <Button 
            onClick={handleStart}
            disabled={isUpdating}
            className="w-full bg-[#001C34] hover:bg-[#001426] text-white font-[500] h-12 rounded-full border border-[#001C34] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUpdating ? "Starting..." : "Start Assignment"}
          </Button>
        </div>
      )}

      {status === "IN_PROGRESS" && (
        <div className="flex flex-col gap-4 mt-4">
          <Button 
            onClick={() => handleStatusUpdate("EN_ROUTE")}
            disabled={isUpdating}
            className="w-full bg-[#6D7D28] hover:opacity-90 text-white font-[500] h-12 rounded-full border-none shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUpdating ? "Updating..." : "Mark En Route"}
          </Button>
        </div>
      )}

      {status === "EN_ROUTE" && (
        <div className="flex flex-col gap-4 mt-4">
          <Button 
            onClick={() => handleStatusUpdate("ON_SITE")}
            disabled={isUpdating}
            className="w-full bg-[#3080A4] hover:opacity-90 text-white font-[500] h-12 rounded-full border-none shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUpdating ? "Updating..." : "Arrived On Site"}
          </Button>
        </div>
      )}

      {status === "ON_SITE" && (
        <div className="flex flex-col gap-4 mt-4">
          {isPendingConfirmation ? (
            <div className="bg-[#FFF8E6] border border-[#FFEAC2] p-5 rounded-[16px] cursor-pointer" onClick={() => setIsPendingConfirmation(false)}>
              <h4 className="flex items-center gap-2 text-[14px] font-bold text-[#b2822a] mb-2 leading-none">
                <FileText size={18} />
                Pending Client Confirmation
              </h4>
              <p className="text-[12px] text-[#b2822a] font-medium leading-relaxed">
                You've arrived at the meeting spot. Waiting for client confirmation.
              </p>
            </div>
          ) : (
            <Button 
              onClick={() => handleStatusUpdate("WITH_CLIENT")}
              disabled={isUpdating}
              className="w-full bg-[#195F36] hover:opacity-90 text-white font-[500] h-12 rounded-full shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUpdating ? "Updating..." : "With Client"}
            </Button>
          )}
        </div>
      )}

      {status === "WITH_CLIENT" && (
        <div className="flex flex-col gap-4 mt-4">
          {booking.clientConfirmedAt ? (
            <Button 
              onClick={() => handleStatusUpdate("COMPLETED")}
              disabled={isUpdating}
              className="w-full bg-[#008542] hover:opacity-90 text-white font-[500] h-12 rounded-full border-none shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUpdating ? "Completing..." : "Mark as Complete"}
            </Button>
          ) : (
            <div className="bg-[#FFF8E6] border border-[#FFEAC2] p-5 rounded-[16px]">
              <h4 className="flex items-center gap-2 text-[14px] font-bold text-[#b2822a] mb-2 leading-none">
                <FileText size={18} />
                Pending Client Confirmation
              </h4>
              <p className="text-[12px] text-[#b2822a] font-medium leading-relaxed">
                You&apos;ve marked this booking as &quot;With Client&quot;. Please ask your client to confirm on their end so we can proceed with the booking.
              </p>
            </div>
          )}
        </div>
      )}

      {status === "COMPLETED" && (
        <div className="flex flex-col gap-4 mt-4 text-center">
          <Button onClick={() => setIsRateModalOpen(true)} className="w-full bg-[#F1F5F9] text-[#001C34] hover:bg-[#E2E8F0] font-bold h-12 rounded-full flex items-center justify-center gap-2">
            <Star size={18} />
            Rate your Client
          </Button>
        </div>
      )}

      <ServiceCompletionModal isOpen={isCompletionModalOpen} onOpenChange={setIsCompletionModalOpen} />
      <RateClientModal isOpen={isRateModalOpen} onOpenChange={setIsRateModalOpen} bookingId={bookingId} />
    </div>
  );
}

function RateClientModal({ isOpen, onOpenChange, bookingId }) {
  const [rating, setRating] = useState(5);
  const [recommendation, setRecommendation] = useState("");
  const [rateClient, { isLoading }] = useRateClientMutation();

  const handleSubmit = async () => {
    try {
      const response = await rateClient({ bookingId, rating, recommendation }).unwrap();
      console.log("Rate client response:", response);
      toast.success(response?.message || "Client rated successfully!");
      setRating(5);
      setRecommendation("");
      onOpenChange(false);
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      console.error("Failed to rate client:", error);
      toast.error(error?.data?.message || "Failed to rate client. Please try again.");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="xl"
      hideButtons
      hideCloseIcon={false}
      className="rounded-[24px]"
    >
      {/* Header box */}
      <div className="border border-[#E4E4E7] rounded-[16px] p-6 text-center mb-6 mt-2">
        <h3 className="text-[20px] font-bold text-[#001C34] mb-2">Evaluate Your Experience with Your Client</h3>
        <p className="text-[15px] text-[#475569] font-medium">
          Your feedback will guide us in enhancing our services for you.
        </p>
      </div>

      <div className="space-y-6">
        {/* Star Rating Section */}
        <div className="flex items-center gap-3">
          <span className="text-[15px] font-medium text-[#475569]">Rate your experience:</span>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                className="transition-transform hover:scale-110"
              >
                <Star
                  size={24}
                  className={cn(
                    "transition-colors",
                    star <= rating ? "fill-[#F59E0B] text-[#F59E0B]" : "text-[#D1D5DB]"
                  )}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Recommendations Section */}
        <div className="space-y-3">
          <label className="text-[16px] font-bold text-[#001C34]">
            Any Recommendations
          </label>
          <textarea
            value={recommendation}
            onChange={(e) => setRecommendation(e.target.value)}
            placeholder="Write your message here"
            rows={5}
            className="w-full border border-[#E2E8F0] rounded-[16px] px-5 py-4 text-[15px] text-[#1E293B] placeholder:text-[#94A3B8] resize-none focus:outline-none focus:border-[#3B82F6] transition-colors"
          />
        </div>
      </div>

      {/* Footer buttons */}
      <div className="flex items-center gap-4 pt-8">
        <button
          onClick={() => onOpenChange(false)}
          className="flex-1 h-14 rounded-full border border-[#E2E8F0] text-[#001C34] text-[16px] font-bold hover:bg-gray-50 transition-all"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="flex-1 h-14 rounded-full bg-[#001C34] text-white text-[16px] font-bold hover:bg-[#001C34]/90 transition-all disabled:opacity-50"
        >
          {isLoading ? "Sending..." : "Send"}
        </button>
      </div>
    </Modal>
  );
}

function ServiceCompletionModal({ isOpen, onOpenChange }) {
  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="2xl"
      hideButtons
      hideCloseIcon={false}
      className="rounded-[24px]"
    >
      {/* Info box */}
      <div className="border border-[#E4E4E7] rounded-[12px] p-4 text-center mb-10 mt-2">
        <h3 className="text-[18px] font-bold text-[#001C34] mb-3">Is The Service Fully Completed?</h3>
        <p className="font-[400] text-[15px] text-[#344256] leading-relaxed mx-auto">
          Could you please verify that the service has been successfully completed?
        </p>
      </div>

      {/* Footer buttons */}
      <div className="flex items-center gap-4 pt-2">
        <button
          onClick={() => onOpenChange(false)}
          className="flex-1 h-12 rounded-full border border-[#E2E8F0] text-[#374151] text-[15px] font-medium hover:bg-gray-50 transition-all"
        >
          Cancel
        </button>
        <button
          onClick={() => {
            // TODO: wire to API
            onOpenChange(false);
          }}
          className="flex-[1.5] h-12 rounded-full bg-[#007041] text-white text-[15px] font-medium hover:bg-[#007041]/90 transition-all"
        >
          Yes, I confirm the service is complete
        </button>
      </div>
    </Modal>
  );
}

function ClientCard({ client, status }) {
  const dispatch = useDispatch();
  const { start: startChat, isChartStartLoading } = useStartChat();
  const normalizedStatus = normalizeAssignmentStatus(status);
  const disabled = normalizedStatus === "PENDING" || normalizedStatus === "REJECTED" || normalizedStatus === "CANCELLED";

  const handleCall = () => {
    if (client?._id) {
      startCall(dispatch, client);
      return;
    }

    const fallbackPhone = String(client?.phone || "").replace(/[^\d+]/g, "");
    if (fallbackPhone && typeof window !== "undefined") {
      window.location.href = `tel:${fallbackPhone}`;
      return;
    }

    toast.error("Client call is unavailable for this assignment");
  };
  const handleMessage = () => {
    if (!client?._id) {
      toast.error("Client chat is unavailable for this assignment");
      return;
    }
    startChat({ targetUserId: client._id });
  };

  return (
    <div className="bg-white p-6 rounded-[32px] border border-[#E2E8F0] shadow-sm">
      <h4 className="text-[18px] font-bold text-[#0F172A] mb-6 pb-4 border-b border-[#F1F5F9]">Client Details</h4>

      <div className="flex items-start gap-4 mb-8">
        <div className="relative">
          <div className="size-16 rounded-full bg-white border border-[#F1F5F9]">
            <img
              src={client.avatar || "https://i.pravatar.cc/150?u=jane"}
              alt=""
              className="w-full h-full rounded-full object-cover"
            />
          </div>
        </div>
        <div className="flex-1 pt-0.5">
          <div className="flex justify-between items-start">
            <h5 className="text-[16px] font-bold text-[#0F172A] mb-1">{client.name}</h5>
            <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#64748B]">
              <Star size={14} className="text-[#F59E0B] fill-[#F59E0B]" />
              {client.rating}
            </div>
          </div>
          <div className="text-[13px] text-[#001C34] mb-1 font-medium">{client.email}</div>
          <div className="flex items-center gap-1 text-[12px] text-[#64748B] font-medium">
            <Phone size={12} className="text-[#94A3B8]" />
            Phone: {client.phone}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Button onClick={handleCall} disabled={disabled || (!client?._id && !client?.phone)} className="w-full h-12 bg-[#001C34] disabled:bg-[#94A3B8] disabled:opacity-100 disabled:pointer-events-none text-white rounded-full font-medium flex items-center justify-center gap-2">
          <PhoneCall size={18} />
          Call Client
        </Button>
        <Button onClick={handleMessage} disabled={disabled || isChartStartLoading} variant="flat" className="w-full h-12 bg-[#F8FAFC] text-[#001C34] disabled:text-[#94A3B8] disabled:bg-transparent disabled:opacity-100 disabled:pointer-events-none border border-[#E2E8F0] rounded-full font-medium flex items-center justify-center gap-2 transition-colors hover:bg-white">
          <MessageCircle size={18} />
          Message Client
        </Button>
      </div>
    </div>
  );
}

function QuickActions({ status, bookingId }) {
  const [isFlagModalOpen, setIsFlagModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  return (
    <>
      <div className="bg-white p-6 rounded-[32px] border border-[#E2E8F0] shadow-sm">
        <h4 className="text-[18px] font-bold text-[#0F172A] mb-6 pb-4 border-b border-[#F1F5F9]">Quick Actions</h4>
        <div className="flex flex-col gap-3">
          <Button onClick={() => setIsReportModalOpen(true)} className="w-full h-12 bg-[#F8FAFC] text-[#344256] border border-[#E2E8F0] rounded-full flex items-center justify-center gap-2 text-[14px] font-medium transition-all">
            <AlertCircle size={18} className="text-[#64748B]" />
            Report an issue
          </Button>
          <Button onClick={() => setIsFlagModalOpen(true)} className="w-full h-12 bg-[#FFF1F0] text-[#F5222D] border border-[#FFA39E] rounded-full flex items-center justify-center gap-2 text-[14px] font-medium transition-all">
            <Flag size={18} className="text-[#F5222D]" />
            Flag Assignment
          </Button>
        </div>
      </div>

      <ReportIssueModal isOpen={isReportModalOpen} onOpenChange={setIsReportModalOpen} bookingId={bookingId} />
      <FlagAssignmentModal isOpen={isFlagModalOpen} onOpenChange={setIsFlagModalOpen} bookingId={bookingId} />
    </>
  );
}

const ISSUE_CATEGORIES = ["Service Quality", "Safety Concern", "Technical Issue", "Passenger Complaint", "Other"];

function ReportIssueModal({ isOpen, onOpenChange, bookingId }) {
  const [category, setCategory] = useState(ISSUE_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [reportIssue, { isLoading }] = useReportIssueMutation();

  const handleSubmit = async () => {
    if (!description.trim()) return;
    try {
      const response = await reportIssue({ bookingId, category, description }).unwrap();
      toast.success(response?.message || "Issue reported successfully!");
      setDescription("");
      setCategory(ISSUE_CATEGORIES[0]);
      onOpenChange(false);
    } catch (error) {
      toast.error(error?.data?.message || "Failed to report issue. Please try again.");
    }
  };

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="2xl" hideButtons hideCloseIcon={false} className="rounded-[24px]">
      <div className="border border-[#E4E4E7] rounded-[12px] p-4 text-center mb-2">
        <h3 className="text-[16px] font-bold text-[#001C34] mb-2">Report an Issue</h3>
        <p className="font-[400] text-[14px] text-[#344256] leading-relaxed mx-auto">
          Describe the issue you're experiencing. Our team will review and follow up with you.
        </p>
      </div>

      <div className="space-y-4 mt-4">
        <div>
          <label className="block text-[13px] font-semibold text-[#344256] mb-2">Category</label>
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="w-full h-11 px-4 border border-[#E4E4E7] rounded-[12px] text-[14px] text-[#001C34] bg-white focus:outline-none focus:ring-2 focus:ring-[#001C34]"
          >
            {ISSUE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-[13px] font-semibold text-[#344256] mb-2">Description</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Please describe the issue in detail..."
            rows={5}
            className="w-full px-4 py-3 border border-[#E4E4E7] rounded-[12px] text-[14px] text-[#001C34] bg-white resize-none focus:outline-none focus:ring-2 focus:ring-[#001C34]"
          />
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <Button
          onClick={() => onOpenChange(false)}
          variant="flat"
          className="flex-1 h-12 bg-[#F1F5F9] text-[#344256] rounded-full font-medium"
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          isDisabled={!description.trim() || isLoading}
          isLoading={isLoading}
          className="flex-1 h-12 bg-[#001C34] text-white rounded-full font-medium"
        >
          Submit Report
        </Button>
      </div>
    </Modal>
  );
}

function FlagAssignmentModal({ isOpen, onOpenChange, bookingId }) {
  const [reason, setReason] = useState("");
  const [flagAssignment, { isLoading }] = useFlagBookingAssignmentMutation();

  const handleFlag = async () => {
    if (!reason.trim()) return;
    
    try {
      const response = await flagAssignment({ bookingId, reason }).unwrap();
      console.log("Flag response:", response);
      toast.success(response?.message || "Assignment flagged successfully!");
      setReason("");
      onOpenChange(false);
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      console.error("Failed to flag assignment:", error);
      toast.error(error?.data?.message || "Failed to flag assignment. Please try again.");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="2xl"
      hideButtons
      hideCloseIcon={false}
      className="rounded-[24px]"
    >
      {/* Info box */}
      <div className="border border-[#E4E4E7] rounded-[12px] p-4 text-center mb-2">
        <h3 className="text-[16px] font-bold text-[#001C34] mb-2">Are you flagging this assignment?</h3>
        <p className="font-[400] text-[14px] text-[#344256] leading-relaxed mx-auto">
          Could you please provide more details on your reasons for flagging this assignment?
        </p>
      </div>

      {/* Textarea */}
      <div className="space-y-2">
        <label className="text-[14px] font-medium text-[#344256]">
          What is the reason why you are flagging this assignment?
        </label>
        <textarea
          value={reason}
          onChange={e => setReason(e.target.value)}
          placeholder="Write your reason here..."
          rows={5}
          className="w-full border border-[#E2E8F0] rounded-[12px] px-4 py-3 text-[14px] text-[#374151] placeholder:text-[#6B7280] resize-none focus:outline-none focus:border-[#47b0f3] transition-colors"
        />
      </div>

      {/* Footer buttons */}
      <div className="flex items-center gap-3 pt-2">
        <button
          onClick={() => onOpenChange(false)}
          className="flex-1 h-12 rounded-full border border-[#E2E8F0] text-[#374151] text-[14px] font-medium hover:bg-gray-50 transition-all"
        >
          Cancel
        </button>
        <button
          onClick={handleFlag}
          disabled={!reason.trim() || isLoading}
          className="flex-[1] h-12 rounded-full bg-[#001C34] text-white text-[14px] font-medium hover:bg-[#001C34]/90 transition-all disabled:opacity-40"
        >
          {isLoading ? "Flagging..." : "Flag Assignment"}
        </button>
      </div>
    </Modal>
  );
}

function ServiceTimer({ booking }) {
  const [currentTime, setCurrentTime] = useState(Date.now());
  
  const isConcluded = booking.status === "COMPLETED";
  const isDuration = booking.status === "IN_PROGRESS" || booking.status === "EN_ROUTE" || booking.status === "ON_SITE" || booking.status === "WITH_CLIENT";
  const countdownStart = booking.acceptedAt || booking.assignedAt || booking.createdAt;
  const completedDurationMs = Number.isFinite(booking.serviceDurationSeconds) ? booking.serviceDurationSeconds * 1000 : null;
  
  // Update time every second only if not concluded
  useEffect(() => {
    if (isConcluded) return; // Don't update timer if completed
    
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    
    return () => clearInterval(interval);
  }, [isConcluded]);
  
  const formatDuration = (ms) => {
    const totalSeconds = Math.floor(Math.abs(ms) / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const getTimeDisplay = () => {
    if (isConcluded && booking.completedAt && booking.startedAt) {
      return formatDuration(new Date(booking.completedAt) - new Date(booking.startedAt));
    }

    if (isConcluded && completedDurationMs !== null) {
      return formatDuration(completedDurationMs);
    }

    if (isDuration && booking.startedAt) {
      return formatDuration(currentTime - new Date(booking.startedAt));
    }

    if (booking.flightDateTime) {
      const timeUntil = new Date(booking.flightDateTime) - currentTime;
      return timeUntil > 0 ? formatDuration(timeUntil) : "00:00:00";
    }

    return "00:00:00";
  };
  
  const getProgress = () => {
    if (isConcluded) return 100;

    if (booking.startedAt && booking.flightDateTime) {
      const totalTime = new Date(booking.flightDateTime) - new Date(booking.startedAt);
      const elapsed = currentTime - new Date(booking.startedAt);
      if (totalTime <= 0) return 100;
      const progress = Math.min(100, Math.max(0, (elapsed / totalTime) * 100));
      return progress;
    }

    if (!isDuration && countdownStart && booking.flightDateTime) {
      const totalTime = new Date(booking.flightDateTime) - new Date(countdownStart);
      const elapsed = currentTime - new Date(countdownStart);
      if (totalTime <= 0) return 100;
      return Math.min(100, Math.max(0, (elapsed / totalTime) * 100));
    }

    return 0;
  };
  
  const getDescription = () => {
    if (isConcluded) {
      return "Your assignment has concluded and is marked as complete. Total service duration shown above.";
    } else if (booking.status === "WITH_CLIENT") {
      return "You're currently with your client. Service is in progress.";
    } else if (isDuration) {
      return "Assignment is active. Timer shows elapsed time since you started the service.";
    } else {
      return "Countdown to scheduled flight time.";
    }
  };

  return (
    <div className={`${isConcluded ? "bg-[#00101A]" : isDuration ? "bg-[#4CAF50]" : "bg-[#3B82F6]"} p-6 md:p-8 rounded-[32px] text-white shadow-lg overflow-hidden relative transition-colors duration-500`}>
      <div className="relative z-10">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <Clock size={20} />
            <span className="text-[12px] font-medium">{isConcluded || isDuration ? "Duration of Service Usage" : "Time to Service"}</span>
          </div>
          {isConcluded && <CheckCheck size={20} className="text-[#00C853]" />}
        </div>
        <div className="text-[32px] font-black mb-6 leading-none">
          {getTimeDisplay()}
        </div>

        <div className={`h-2 ${isConcluded ? "bg-white/10" : "bg-[#E9FFEA99]"} rounded-full mb-4 overflow-hidden`}>
          <div 
            className={`h-full ${isConcluded ? "bg-[#999999]" : "bg-[#193E55]"} rounded-full transition-all duration-1000`}
            style={{ width: `${getProgress()}%` }}
          />
        </div>

        <p className={`text-[12px] font-medium ${isConcluded ? "text-white/60" : "text-white/80"}`}>
          {getDescription()}
        </p>
      </div>
      {!isConcluded && (
        <div className="absolute top-0 right-0 p-4">
          <div className="size-3 bg-white/40 rounded-full animate-ping" />
        </div>
      )}
    </div>
  );
}

function InfoItem({ label, value, icon: Icon, icon2: Icon2, highlight }) {
  return (
    <div>
      <span className="text-[11px] text-[#64748B] font-bold uppercase tracking-wide">{label}</span>
      <div className={`flex items-center gap-2 mt-1 text-[14px] font-bold ${highlight ? "text-[#3B82F6]" : "text-[#1A1A1A]"}`}>
        {Icon && <Icon size={16} className="text-[#64748B]" />}
        {value}
        {Icon2 && <Icon2 size={16} className="text-[#64748B] ml-2" />}
      </div>
    </div>
  );
}

function TrackingView({ booking }) {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { start: startChat } = useStartChat();
  const [updateStatus, { isLoading: isUpdatingStatus }] = useUpdateAssignmentStatusMutation();
  const [updateConciergeTrackingLocation] = useUpdateConciergeTrackingLocationMutation();
  const [showTooltip, setShowTooltip] = useState(false);
  const [showNameTag, setShowNameTag] = useState(false);
  const [showLocationRequestModal, setShowLocationRequestModal] = useState(false);
  const [localLocationSharingEnabled, setLocalLocationSharingEnabled] = useState(booking?.tracking?.locationSharingEnabled !== false);
  const [localClientLocation, setLocalClientLocation] = useState(null);
  const [localConciergeLocation, setLocalConciergeLocation] = useState(() => {
    try {
      const saved = localStorage.getItem(`concierge_location_${id}`);
      return saved ? JSON.parse(saved) : null;
    } catch (e) { return null; }
  });
  const [currentTime, setCurrentTime] = useState(Date.now());

  const handleCall = () => {
    if (!booking.client?._id) return;
    startCall(dispatch, booking.client);
  };

  const handleMessage = () => {
    if (!booking.client?._id) return;
    startChat({ targetUserId: booking.client._id });
  };

  const handleSupport = () => {
    openTidioChat();
  };

  const handleStatusUpdate = async (newStatus) => {
    const bookingId = booking._id;
    try {
      const payload = { bookingId, status: newStatus };
      if (newStatus === "COMPLETED" && booking.startedAt) {
        payload.serviceDurationSeconds = Math.max(0, Math.round((Date.now() - new Date(booking.startedAt).getTime()) / 1000));
      }
      const response = await updateStatus(payload).unwrap();
      toast.success(response?.message || `Status updated to ${newStatus}`);
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      toast.error(error?.data?.message || "Failed to update status");
    }
  };

  // Toggle location sharing mutation
  const [toggleLocationSharing] = useToggleLocationSharingMutation();
  
  // Fetch tracking data
  const { data: trackingData, isLoading: isTrackingLoading } = useGetConciergeAssignmentTrackingQuery(
    { id: booking._id },
    { 
      skip: booking.status === "PENDING" || booking.status === "ASSIGNED" || booking.status === "ACCEPTED",
      pollingInterval: 10000 // Poll every 10 seconds for live updates
    }
  );
  
  const tracking = trackingData?.data;
  const hasActiveTracking = tracking && (tracking.dispatchStatus === "EN_ROUTE" || tracking.dispatchStatus === "ON_SITE");
  
  // Get location sharing status from booking tracking (default to ON)
  const locationSharingEnabled = booking.tracking?.locationSharingEnabled !== false;
  
  // Handle toggle location sharing
  const handleToggleLocation = async () => {
    if (!localLocationSharingEnabled) {
      setShowLocationRequestModal(true);
    } else {
      setLocalLocationSharingEnabled(false);
      toast.success("Location sharing disabled (Local)");
    }
  };

  const handleAllowLocationShare = async () => {
    setLocalLocationSharingEnabled(true);
    setShowLocationRequestModal(false);
    toast.success("Location sharing enabled (Local)");

    // Immediate first sync
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const data = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          timestamp: Date.now()
        };
        setLocalConciergeLocation(data);
        localStorage.setItem(`concierge_location_${id}`, JSON.stringify(data));
      });
    }
  };
  
  const isConcluded = booking.status === "COMPLETED";
  const isDuration = booking.status === "IN_PROGRESS" || booking.status === "EN_ROUTE" || booking.status === "ON_SITE" || booking.status === "WITH_CLIENT";
  const shouldCaptureLocation = !!id && localLocationSharingEnabled;
  const countdownStart = booking.acceptedAt || booking.assignedAt || booking.createdAt;
  const completedDurationMs = Number.isFinite(booking.serviceDurationSeconds) ? booking.serviceDurationSeconds * 1000 : null;

  useEffect(() => {
    if (!shouldCaptureLocation || !id || typeof navigator === "undefined" || !navigator.geolocation) {
      return;
    }

    const syncInterval = setInterval(() => {
      navigator.geolocation.getCurrentPosition(
        position => {
          const locationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            timestamp: Date.now()
          };
          setLocalConciergeLocation(locationData);
          localStorage.setItem(`concierge_location_${id}`, JSON.stringify(locationData));
        },
        () => { console.warn("Location permission not granted or available"); },
        { enableHighAccuracy: true }
      );
    }, 8000);

    return () => clearInterval(syncInterval);
  }, [id, shouldCaptureLocation, localLocationSharingEnabled]);
  
  // Update time every second only if not concluded
  useEffect(() => {
    if (isConcluded) return;
    
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    
    return () => clearInterval(interval);
  }, [isConcluded]);
  
  const formatDuration = (ms) => {
    const totalSeconds = Math.floor(Math.abs(ms) / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const getTimeDisplay = () => {
    if (isConcluded && booking.completedAt && booking.startedAt) {
      return formatDuration(new Date(booking.completedAt) - new Date(booking.startedAt));
    }

    if (isConcluded && completedDurationMs !== null) {
      return formatDuration(completedDurationMs);
    }

    if (isDuration && booking.startedAt) {
      return formatDuration(currentTime - new Date(booking.startedAt));
    }

    if (booking.flightDateTime) {
      const timeUntil = new Date(booking.flightDateTime) - currentTime;
      return timeUntil > 0 ? formatDuration(timeUntil) : "00:00:00";
    }

    return "00:00:00";
  };
  
  const getProgress = () => {
    if (isConcluded) return 100;

    if (booking.startedAt && booking.flightDateTime) {
      const totalTime = new Date(booking.flightDateTime) - new Date(booking.startedAt);
      const elapsed = currentTime - new Date(booking.startedAt);
      if (totalTime <= 0) return 100;
      const progress = Math.min(100, Math.max(0, (elapsed / totalTime) * 100));
      return progress;
    }

    if (!isDuration && countdownStart && booking.flightDateTime) {
      const totalTime = new Date(booking.flightDateTime) - new Date(countdownStart);
      const elapsed = currentTime - new Date(countdownStart);
      if (totalTime <= 0) return 100;
      return Math.min(100, Math.max(0, (elapsed / totalTime) * 100));
    }

    return 0;
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Passenger Info Bar */}
      <div className="bg-white p-8 rounded-[40px] border border-[#E2E8F0] shadow-sm relative">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-[24px] font-bold text-[#001C34]">Your Passenger</h4>
          <div className="flex items-center gap-2 bg-[#E6F4EA] text-[#1E8E3E] px-3 py-1 rounded-full text-[12px] font-bold">
            <div className="size-2 bg-[#1E8E3E] rounded-full animate-pulse" />
            Live
          </div>
        </div>
        <div className="h-[1px] bg-[#F1F5F9] w-full mb-8" />

        <div className="flex items-center gap-6 mb-8">
          <div className="relative">
            <div className="size-20 rounded-full border-[3px] border-[#DCFCE7] p-1 bg-white shadow-sm">
              <img src="https://i.pravatar.cc/150?u=ezekiel" className="w-full h-full rounded-full object-cover" alt="" />
            </div>
            <div className="absolute bottom-1 right-1 size-4 bg-[#10B981] rounded-full border-2 border-white shadow-sm" />
          </div>
          <div>
            <div className="text-[22px] font-bold text-[#001C34] mb-1">{booking.passenger?.name || booking.client?.name}</div>
            <div className="flex items-center gap-1.5 text-[15px] font-medium text-[#64748B]">
              <Star size={18} className="text-[#F59E0B] fill-[#F59E0B]" />
              4.9 Rating
            </div>
          </div>
        </div>

        {/* Action Buttons Row */}
        <div className="flex flex-col md:flex-row items-center gap-4">
          <Button
            onClick={handleCall}
            disabled={!booking.client?._id}
            className="h-14 px-10 bg-[#001C34] disabled:opacity-50 text-white rounded-full font-[500] flex items-center justify-center gap-3 flex-1 w-full md:w-auto"
          >
            <PhoneCall size={20} /> Call Client
          </Button>
          <Button
            onClick={handleMessage}
            disabled={!booking.client?._id}
            variant="flat"
            className="h-14 px-10 bg-[#F8FAFC] disabled:opacity-50 text-[#001C34] border border-[#E2E8F0] rounded-full font-[500] flex items-center justify-center gap-3 flex-1 w-full md:w-auto transition-colors hover:bg-white"
          >
            <MessageCircle size={20} /> Message Client
          </Button>
          <Button
            onClick={handleSupport}
            variant="flat"
            className="h-14 px-10 bg-[#F8FAFC] text-[#001C34] border border-[#E2E8F0] rounded-full font-[500] flex items-center justify-center gap-3 flex-1 w-full md:w-auto transition-colors hover:bg-white"
          >
            <Info size={20} /> Support
          </Button>
        </div>
      </div>

      <div className={`${booking.status === "COMPLETED" ? "bg-[#00101A]" : booking.status === "IN_PROGRESS" || booking.status === "EN_ROUTE" || booking.status === "ON_SITE" || booking.status === "WITH_CLIENT" ? "bg-[#4CAF50]" : "bg-[#3B82F6]"} p-8 md:p-10 rounded-[40px] text-white shadow-lg overflow-hidden relative transition-all duration-500`}>
        <div className="relative z-10">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2 text-white/90">
              <Clock size={24} />
              <span className="text-[16px] font-medium uppercase tracking-wider">
                {booking.status === "COMPLETED" ? "Duration of Service Usage" : booking.status === "IN_PROGRESS" || booking.status === "EN_ROUTE" || booking.status === "ON_SITE" || booking.status === "WITH_CLIENT" ? "Duration of Service Usage" : "Time to Service"}
              </span>
            </div>
            {booking.status === "COMPLETED" && <CheckCheck size={28} className="text-[#00C853]" />}
          </div>
          <div className="text-[56px] font-black mb-10 leading-none tracking-tighter">
            {getTimeDisplay()}
          </div>

          <div className={`h-4 ${booking.status === "COMPLETED" ? "bg-white/10" : "bg-[#E9FFEA99]"} rounded-full mb-8 overflow-hidden`}>
            <div 
              className={`h-full ${booking.status === "COMPLETED" ? "bg-[#999999]" : "bg-[#193E55]"} rounded-full transition-all duration-1000`}
              style={{ width: `${getProgress()}%` }}
            />
          </div>

          <div className="flex items-center gap-3 text-[14px] font-medium text-white/90 leading-relaxed">
            <div className="size-6 bg-white/20 rounded-full flex items-center justify-center shrink-0">
              <Info size={14} />
            </div>
            <p>
              {booking.status === "COMPLETED"
                ? "Your assignment is now complete, having taken a total of 1 hour and 23 minutes of collaboration with your client."
                : booking.status === "WITH_CLIENT"
                  ? "You're currently with your client. Service is in progress."
                  : booking.status === "IN_PROGRESS" || booking.status === "EN_ROUTE" || booking.status === "ON_SITE"
                    ? "Assignment is active. Timer shows elapsed time since you started the service."
                    : "Countdown to scheduled flight time."}
            </p>
          </div>
        </div>
        {booking.status !== "COMPLETED" && (
          <div className="absolute top-10 right-10">
            <div className="size-4 bg-white/40 rounded-full animate-ping" />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="relative lg:col-span-2 bg-white rounded-[40px] p-6 border border-[#E2E8F0] shadow-sm">
          <h4 className="text-[16px] font-bold text-[#001C34] mb-3">Service Status</h4>
          <div className="h-[1px] bg-[#F1F5F9] w-full mb-8" />

          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <StatusPill label="ACCEPTED" active={booking.status === "ACCEPTED"} completed={booking.status !== "PENDING"} />
            <span className="text-[#E2E8F0] font-black text-[20px] leading-none select-none px-0.5">·</span>
            <StatusPill label="IN PROGRESS" active={booking.status === "IN_PROGRESS"} completed={["EN_ROUTE", "ON_SITE", "WITH_CLIENT", "COMPLETED"].includes(booking.status)} />
            <span className="text-[#E2E8F0] font-black text-[20px] leading-none select-none px-0.5">·</span>
            <StatusPill label="EN ROUTE" active={booking.status === "EN_ROUTE"} completed={["ON_SITE", "WITH_CLIENT", "COMPLETED"].includes(booking.status)} />
            <span className="text-[#E2E8F0] font-black text-[20px] leading-none select-none px-0.5">·</span>
            <StatusPill label="ON SITE" active={booking.status === "ON_SITE"} completed={["WITH_CLIENT", "COMPLETED"].includes(booking.status)} />
            <span className="text-[#E2E8F0] font-black text-[20px] leading-none select-none px-0.5">·</span>
            <StatusPill label="WITH CLIENT" active={booking.status === "WITH_CLIENT"} completed={booking.status === "COMPLETED"} />
            <span className="text-[#E2E8F0] font-black text-[20px] leading-none select-none px-0.5">·</span>
            <StatusPill label="COMPLETED" active={false} completed={booking.status === "COMPLETED"} />
          </div>

          <div className="h-[1px] bg-[#F1F5F9] w-full my-6" />

          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-[14px] text-[#94A3B8] font-medium tracking-wider text-nowrap">Current Status:</span>
              {booking.status === "COMPLETED" ? (
                <span className="text-[#1E8E3E] px-4 py-1.5 rounded-full text-[12px] font-bold shadow-sm flex items-center gap-2 border border-[#C2E7CB] bg-[#E6F4EA]">
                  Completed
                </span>
              ) : (booking.status === "IN_PROGRESS" || booking.status === "EN_ROUTE" || booking.status === "ON_SITE" || booking.status === "WITH_CLIENT") ? (
                <span className="text-[#D81B60] px-4 py-1.5 rounded-full text-[12px] font-bold shadow-sm border border-[#FCE7F3] bg-[#FDF2F8]">
                  In Progress
                </span>
              ) : (
                <span className="text-[#64748B] border border-[#E2E8F0] px-4 py-1.5 rounded-full text-[12px] font-medium shadow-sm bg-white">
                  Not Yet Started
                </span>
              )}
            </div>

            {booking.status !== "COMPLETED" && (
              <Button
                onClick={() => {
                  const next = booking.status === "ACCEPTED" ? "IN_PROGRESS"
                    : booking.status === "IN_PROGRESS" ? "EN_ROUTE"
                    : booking.status === "EN_ROUTE" ? "ON_SITE"
                    : booking.status === "ON_SITE" ? "WITH_CLIENT"
                    : "COMPLETED";
                  handleStatusUpdate(next);
                }}
                disabled={isUpdatingStatus}
                className="w-fit h-10 px-6 bg-[#001C34] disabled:opacity-50 text-white rounded-full text-[13px] font-semibold flex items-center justify-center"
              >
                {isUpdatingStatus ? "Updating..." :
                  booking.status === "ACCEPTED" ? "Start Assignment" :
                  booking.status === "IN_PROGRESS" ? "Mark En Route" :
                  booking.status === "EN_ROUTE" ? "Mark On Site" :
                  booking.status === "ON_SITE" ? "With Client" : "Mark as Complete"}
              </Button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-[40px] p-6 border border-[#E2E8F0] shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-[16px] font-bold text-[#001C34]">Meeting Details</h4>
            <button
              onClick={() => setShowNameTag(true)}
              className="text-[11px] font-bold text-[#64748B] flex items-center gap-2 border border-[#E2E8F0] px-3 py-1.5 rounded-full hover:bg-[#F8FAFC] transition-colors shadow-sm"
            >
              Show Tag <Tag size={16} className="text-[#64748B]" />
            </button>
          </div>
          <div className="h-[1px] bg-[#F1F5F9] w-full mb-8" />

          <div className="space-y-10 relative mb-8">
            <div className="absolute top-10 left-[15px] bottom-10 w-[2px] border-l-2 border-dashed border-[#F1F5F9]" />
            <div className="flex gap-6 relative z-10">
              <div className="size-8 bg-[#EFF6FF] rounded-full flex items-center justify-center text-[#3B82F6] border-2 border-white shadow-md">
                <MapPin size={16} />
              </div>
              <div>
                <div className="text-[11px] text-[#94A3B8] font-bold uppercase mb-1">Pickup Location</div>
                <div className="text-[15px] font-bold text-[#001C34] mb-0.5">Gate B12</div>
                <p className="text-[11px] text-[#94A3B8] font-medium leading-relaxed">Meet client here</p>
              </div>
            </div>

            <div className="flex gap-6 relative z-10">
              <div className="size-8 bg-[#ECFDF5] rounded-full flex items-center justify-center text-[#10B981] border-2 border-white shadow-md">
                <MapPin size={16} />
              </div>
              <div>
                <div className="text-[11px] text-[#94A3B8] font-bold uppercase mb-1">Drop-off Location</div>
                <div className="text-[15px] font-bold text-[#001C34] mb-0.5">Area B12</div>
                <p className="text-[11px] text-[#94A3B8] font-medium leading-relaxed">Final destination</p>
              </div>
            </div>
          </div>
          <div className="text-center text-[14px] text-[#A2793C] font-[400] leading-relaxed">Look for your name board near the arrival exit.</div>
        </div>

        {/* Route Information Card */}
        {hasActiveTracking && tracking?.route && (
          <div className="bg-white rounded-[40px] p-6 border border-[#E2E8F0] shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-[16px] font-bold text-[#001C34]">Route Information</h4>
              <div className="flex items-center gap-2 bg-[#E6F4EA] text-[#1E8E3E] px-3 py-1 rounded-full text-[10px] font-bold">
                <Navigation size={12} />
                LIVE
              </div>
            </div>
            <div className="h-[1px] bg-[#F1F5F9] w-full mb-6" />

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-[13px] text-[#64748B] font-medium">Distance Remaining:</span>
                <span className="text-[16px] font-bold text-[#001C34]">{tracking.route.distanceKm} km</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[13px] text-[#64748B] font-medium">Estimated Time:</span>
                <span className="text-[16px] font-bold text-[#001C34]">{tracking.route.durationText}</span>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-[#F1F5F9]">
                <span className="text-[13px] text-[#64748B] font-medium">Destination:</span>
                <span className="text-[14px] font-bold text-[#3B82F6]">{tracking.destination?.name || tracking.destination?.code}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-[40px] p-8 border border-[#E2E8F0] min-h-[500px] flex flex-col relative shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <h4 className="text-[16px] font-bold text-[#001C34]">Live Location</h4>
          <div className="flex items-center gap-3">
            <div
              className="relative cursor-help"
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              onClick={() => setShowTooltip(!showTooltip)}
            >
              <Info size={18} className="text-[#CBD5E1] hover:text-[#3B82F6] transition-colors" />

              {showTooltip && (
                <div className="absolute bottom-full right-0 mb-3 w-[450px] animate-in fade-in zoom-in duration-200 z-50">
                  <div className="bg-white p-5 rounded-[20px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-[#F1F5F9] relative">
                    <div className="flex gap-4 items-start">
                      <div className="size-8 rounded-lg border-2 border-[#F59E0B] flex items-center justify-center shrink-0 mt-0.5">
                        <span className="text-[#F59E0B] font-bold text-[14px]">i</span>
                      </div>
                      <p className="text-[17px] text-[#64748B] leading-[1.4] font-medium">
                        Live location sharing allows both you and the client to see real-time location updates. Toggle this feature on or off as needed.
                      </p>
                    </div>
                    <div className="absolute -bottom-1.5 right-6 size-3 bg-white border-r border-b border-[#F1F5F9] rotate-45" />
                  </div>
                </div>
              )}
            </div>
            {["ACCEPTED", "IN_PROGRESS", "EN_ROUTE", "ON_SITE", "WITH_CLIENT", "COMPLETED"].includes(booking.status) ? (
              <div className="flex items-center gap-3">
                <span className={`text-[12px] font-bold ${localLocationSharingEnabled ? "text-[#10B981]" : "text-[#94A3B8]"}`}>
                  Location Sharing: {localLocationSharingEnabled ? "ON" : "OFF"}
                </span>
                <div 
                  onClick={handleToggleLocation}
                  className={cn(
                    "flex items-center p-1 rounded-full gap-2 cursor-pointer border shadow-sm transition-all",
                    localLocationSharingEnabled 
                      ? "bg-[#E6F4EA] border-[#C2E7CB] hover:bg-[#D1E7DD]" 
                      : "bg-[#F1F5F9] border-[#E2E8F0] hover:bg-[#E2E8F0]"
                  )}
                >
                  {localLocationSharingEnabled ? (
                    <>
                      <span className="text-[10px] font-bold text-[#1E8E3E] pl-3">On</span>
                      <div className="bg-[#1E8E3E] size-5 rounded-full shadow-md" />
                    </>
                  ) : (
                    <>
                      <div className="bg-[#999999] size-5 rounded-full shadow-md" />
                      <span className="text-[10px] font-bold text-[#64748B] pr-3">Off</span>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-[#F1F5F9] flex items-center p-1 rounded-full gap-2 cursor-not-allowed border border-[#E2E8F0] shadow-sm opacity-50">
                <div className="bg-[#999999] size-5 rounded-full shadow-md" />
                <span className="text-[10px] font-bold text-[#64748B] pr-3">Off</span>
              </div>
            )}
          </div>
        </div>
        <div className="h-[1px] bg-[#F1F5F9] w-full mb-10" />

        <div className={`flex-1 flex flex-col items-center justify-center ${["ACCEPTED", "IN_PROGRESS", "EN_ROUTE", "ON_SITE", "WITH_CLIENT", "COMPLETED"].includes(booking.status) ? "p-0 -mx-8 -mb-8 overflow-hidden rounded-b-[40px]" : ""}`}>
          {["ACCEPTED", "IN_PROGRESS", "EN_ROUTE", "ON_SITE", "WITH_CLIENT", "COMPLETED"].includes(booking.status) ? (
            <div className="h-full w-full">
              <RouteMap 
                tracking={{
                  ...tracking,
                  currentLocation: localConciergeLocation || tracking?.currentLocation,
                  conciergeLocation: localConciergeLocation || tracking?.conciergeLocation || tracking?.currentLocation,
                }} 
                bookingStatus={booking.status} 
                clientLocation={localClientLocation}
              />
            </div>
          ) : (
            <>
              <div className="mb-8">
                <MapPin size={64} className="text-[#6B7280]" />
              </div>
              <h3 className="text-[18px] font-bold text-[#001C34] mb-3">Interactive map would appear here</h3>
              <p className="text-[14px] text-[#64748B] font-medium text-center max-w-md leading-relaxed">
                Active Map view will be rendered when the assignment starts.
              </p>
            </>
          )}
        </div>
      </div>
      <AnimatePresence>
        {showNameTag && (
          <NameTagModal
            name={booking.passenger?.name || booking.client?.name || "Client"}
            onClose={() => setShowNameTag(false)}
          />
        )}
        {showLocationRequestModal && (
          <LocationPermissionModal 
            isOpen={showLocationRequestModal}
            onAllow={handleAllowLocationShare}
            onCancel={() => setShowLocationRequestModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function LocationPermissionModal({ isOpen, onAllow, onCancel }) {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} title="Live Tracking Preference">
      <div className="p-8 text-center flex flex-col items-center">
        <div className="size-20 bg-[#EFF6FF] text-[#3B82F6] rounded-3xl flex items-center justify-center mb-6 rotate-12 transition-transform hover:rotate-0">
          <Navigation size={40} />
        </div>
        <h3 className="text-[22px] font-bold text-[#001C34] mb-3">Share your Live Location?</h3>
        <p className="text-[15px] text-[#64748B] mb-8 leading-relaxed max-w-sm">
          Turning this on helps the client track your arrival and streamline the meeting process. Your location will be updated in real-time.
        </p>
        <div className="flex flex-col w-full gap-3">
          <Button onClick={onAllow} className="w-full h-14 bg-[#001C34] text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all">
            <CheckCircle2 size={20} /> Enable Sharing
          </Button>
          <Button variant="flat" onClick={onCancel} className="w-full h-14 bg-[#F1F5F9] text-[#64748B] rounded-2xl font-bold hover:bg-[#E2E8F0]">
            Maybe Later
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function NameTagModal({ name, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-white flex flex-col items-center justify-center lg:m-[3%] p-8 text-center backdrop-blur-sm rounded-[20px] z-50"
    >
      <button
        onClick={onClose}
        className="absolute top-6 right-6 p-3 rounded-full hover:bg-gray-100 transition-colors"
      >
        <X size={32} className="text-[#001C34]" />
      </button>

      <div className="flex flex-col items-center gap-32 max-w-2xl w-full">
        <img
          src={logo}
          alt="Worldwide Greeter"
          className="w-[80%] max-w-[500px] h-auto object-contain"
        />
        <div className="space-y-4">
          <h1 className="text-[50px] font-black text-[#001C34] leading-tight tracking-tight">
            {name.split(' ')[0]}
          </h1>
          {name.split(' ')[1] && (
            <h1 className="text-[50px] font-black text-[#001C34] leading-tight tracking-tight">
              {name.split(' ')[1]}
            </h1>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function StatusPill({ label, active, completed }) {
  const getStatusStyles = () => {
    if (completed) {
      switch (label) {
        case "ACCEPTED": return "bg-[#42A5F5] text-white border-[#42A5F5]";
        case "EN ROUTE": return "bg-[#35819B] text-white border-[#35819B]";
        case "ON SITE": return "bg-[#7A842F] text-white border-[#7A842F]";
        case "COMPLETED": return "bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]";
        default: return "bg-[#3B82F6] text-white border-[#3B82F6]";
      }
    }
    if (active) return "bg-white border-[#3B82F6] text-[#3B82F6] shadow-sm";
    return "bg-[#F8FAFC] border-[#F1F5F9] text-[#94A3B8]";
  };

  return (
    <div className={`
      relative z-10 px-4 py-2 rounded-full text-[11px] font-bold transition-all border
      ${getStatusStyles()}
    `}>
      <div className="flex items-center gap-2">
        {label}
        {completed && <CheckCheck size={14} strokeWidth={3} />}
      </div>
    </div>
  );
}
