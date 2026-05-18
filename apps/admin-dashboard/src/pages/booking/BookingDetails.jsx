import { useParams, Link } from "react-router";
import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  useGetAdminBookingDetailsQuery,
  useGetFlightStatusQuery,
  useUpdateBookingStatusMutation,
  useFlagBookingAssignmentMutation,
} from "@ui/api";
import { useDayjs } from "@ui/lib";
import { useStartChat, useDispatch } from "@ui/hooks";
import { callApi, getFullName } from "@ui/utils";
import { startCall } from "@ui/peer/utils";
import tls from "@/assets/booking/tls.svg";
import mapSvg from "@/assets/booking/map.svg";
import logo from "@ui/assets/logo/logo-light-bg-v2.svg";
import {
  MainHeadingAndCTA,
  RootContainer,
  Button,
  RouteMap,
} from "@ui/components";
import { BookingEditModal } from "./components/BookingEditModal";
import { AssignBackupModal } from "./components/AssignBackupModal";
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
  XCircle,
  Navigation,
  MessageCircle,
  Users,
  Briefcase,
  Edit2,
  PhoneCall,
  ShieldCheck,
  Star,
  CheckCheck,
  Tag,
  X,
  Flag,
  Loader2,
} from "lucide-react";


// RouteMap is imported from @ui/components

const getLivePriority = flightDateTime => {
  if (!flightDateTime) return "Low Priority";
  const diffHours = (new Date(flightDateTime).getTime() - Date.now()) / (1000 * 60 * 60);
  if (Number.isNaN(diffHours)) return "Low Priority";
  if (diffHours <= 6) return "High Priority";
  if (diffHours <= 24) return "Medium Priority";
  return "Low Priority";
};

export function BookingDetailsPage() {
  const { id } = useParams();
  const [view, setView] = useState("details"); // details, tracking
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showNameTag, setShowNameTag] = useState(false);
  const [localConciergeLocation, setLocalConciergeLocation] = useState(null);
  const [localClientLocation, setLocalClientLocation] = useState(null);
  const [updateBookingStatus] = useUpdateBookingStatusMutation();
  const { start: startChat } = useStartChat();
  const dispatch = useDispatch();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [flagging, setFlagging] = useState(false);
  const [flagBookingAssignment] = useFlagBookingAssignmentMutation();
  const { dayjstz } = useDayjs();

  // Fetch booking details
  const { data: bookingData, isLoading, error } = useGetAdminBookingDetailsQuery({ id });
  const booking = bookingData?.data;
  const originalBooking = bookingData?.data;

  // Fetch flight status
  const { data: flightStatus } = useGetFlightStatusQuery({ id }, { skip: !booking });

  // Manual Relay poll removed as per user request

  // Transform API data to component format
  const transformedBooking = useMemo(() => {
    if (!booking) return null;

    const pickupLocation =
      typeof booking.pickupLocation === "string"
        ? booking.pickupLocation
        : booking.pickupLocation?.name || booking.coordination?.pickupLocation || "N/A";
    const dropOffLocation =
      typeof booking.dropOffLocation === "string"
        ? booking.dropOffLocation
        : booking.dropOffLocation?.name || booking.coordination?.dropOffLocation || "N/A";
    const coordinationDate =
      booking.coordination?.dropOff?.date || booking.coordination?.date || null;
    const coordinationTime =
      booking.coordination?.dropOff?.time || booking.coordination?.time || "N/A";
    const coordinationZone =
      booking.coordination?.dropOff?.zone || booking.coordination?.zone || "N/A";
    const coordinationTerminal =
      booking.coordination?.dropOff?.terminal || booking.flight?.terminal || "N/A";
    const coordinationLocationType =
      booking.coordination?.dropOff?.locationType || booking.coordination?.locationType || "N/A";
    const emergencyContact = booking.coordination?.emergencyContact;

    return {
      id: booking.bookingId,
      _id: booking._id,
      status: booking.status,
      priority: booking.priority || getLivePriority(booking.flight?.dateTime),
      reservationType: booking.serviceType,
      serviceType: booking.serviceType,
      package: booking.pricingSnapshot?.input?.packageTier || "Standard",
      pickupLocation,
      dropOffLocation,
      assignmentDateTime: booking.createdAt ? dayjstz(booking.createdAt).format("MMM DD, YYYY HH:mm") : "N/A",
      assignmentDate: booking.createdAt ? dayjstz(booking.createdAt).format("MMM DD, YYYY") : "N/A",
      assignmentTime: booking.createdAt ? dayjstz(booking.createdAt).format("HH:mm") : "N/A",

      flight: {
        code: booking.flight?.airport?.code || "N/A",
        name: booking.flight?.airport?.name || "N/A",
        location: booking.flight?.airport?.city || "N/A",
        airline: booking.flight?.airline || "N/A",
        airlineLogo: null,
        flightNumber: booking.flight?.flightNo || "N/A",
        gate: flightStatus?.data?.departure?.gate || booking.flight?.gate || "N/A",
        terminal: flightStatus?.data?.departure?.terminal || booking.flight?.terminal || "N/A",
        scheduledDateTime: booking.flight?.dateTime ? dayjstz(booking.flight.dateTime).format("MMM DD, YYYY HH:mm") : "N/A",
        status: flightStatus?.data?.status || booking.flight?.status || "Scheduled"
      },

      passenger: {
        userId: booking.user?._id || null,
        firstName: booking.passenger?.firstName || "",
        lastName: booking.passenger?.lastName || "",
        title: "Mr.",
        age: 67,
        email: booking.passenger?.email || "N/A",
        phone: booking.passenger?.phoneNo || "N/A",
        language: "English",
        gender: "Male",
        counts: {
          adults: booking.extras?.adults || 1,
          children: booking.extras?.children || 0,
          infants: booking.extras?.infants || 0,
          bags: booking.extras?.bags || 0,
          pets: booking.extras?.pets || 0,
          carSeats: booking.extras?.carSeats || 0
        },
        carSeatDetails: {
          count: booking.extras?.carSeats || 0,
          childrenAge: "N/A",
          childrenWeight: "N/A"
        },
        travelingWithChildren: (booking.extras?.children || 0) > 0,
        lookingForCarSeat: (booking.extras?.carSeats || 0) > 0,
        specialServices: booking.selectedAddOns?.map(addon => addon.label) || [],
        instructions: booking.passenger?.note || "No special instructions"
      },

      coordination: {
        locationType: coordinationLocationType,
        terminal: coordinationTerminal,
        date: coordinationDate ? dayjstz(coordinationDate).format("MMM DD, YYYY") : "N/A",
        zone: coordinationZone,
        time: coordinationTime,
        chauffeur: {
          company: booking.coordination?.chauffeur?.company || "N/A",
          name: booking.coordination?.chauffeur?.name || "N/A",
          confirmationNo: booking.coordination?.chauffeur?.confirmationNo || "N/A",
          plateNo: booking.coordination?.chauffeur?.plateNo || "N/A",
          phone: booking.coordination?.chauffeur?.phone || "N/A"
        },
        driverName: booking.coordination?.driverName || "N/A",
        emergencyContact: [emergencyContact?.name, emergencyContact?.phone].filter(Boolean).join(" · ") || "N/A",
        additionalNotes: booking.coordination?.additionalInstructions || booking.coordination?.additionalNotes || "No additional notes"
      },

      billing: {
        bookingId: booking.bookingId || "N/A",
        packagePrice: booking.price?.basePrice || 0,
        serviceFee: 0,
        travelCalculation: 0,
        timeAdjustment: 0,
        airportAdjustment: 0,
        addOns: booking.selectedAddOns?.map(addon => ({
          label: addon.label,
          price: addon.total || 0
        })) || [],
        discount: 0,
        tax: 0,
        total: booking.price?.basePrice || 0,
        transactionId: booking.payment?.id || "N/A",
        bookingDate: booking.createdAt ? dayjstz(booking.createdAt).format("MMM DD, YYYY HH:mm") : "N/A",
        paymentStatus: booking.payment?.status === "PAID" ? "Paid" : "Pending"
      },

      concierge: booking.concierge ? {
        _id: booking.concierge._id,
        name: getFullName(booking.concierge),
        rating: booking.concierge.stats?.rating || 0,
        avatar: booking.concierge.img_url || null,
        availabilityStatus: booking.concierge.moderation?.isSuspended
          ? "BLOCKED"
          : booking.concierge.profile?.status || "AVAILABLE",
        dispatchStatus: booking.dispatchStatus || "ASSIGNED",
        phone: booking.concierge.phoneNo || "N/A",
        email: booking.concierge.email || "N/A"
      } : null
    };
  }, [booking, flightStatus, dayjstz]);

  const openEditModal = () => {
    if (!originalBooking) return;
    setIsEditModalOpen(true);
  };

  const openBackupModal = () => {
    if (!originalBooking) return;
    setIsBackupModalOpen(true);
  };

  const handleFlagBooking = async () => {
    if (!originalBooking?._id || flagging) return;
    setFlagging(true);
    await callApi(
      flagBookingAssignment,
      { bookingId: originalBooking._id, reason: "Flagged from dispatch admin" },
      { serverSuccess: true, serverError: true },
      null,
      () => setFlagging(false)
    );
  };

  if (isLoading) {
    return (
      <RootContainer>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </RootContainer>
    );
  }

  if (error || !transformedBooking) {
    return (
      <RootContainer>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <XCircle className="w-16 h-16 text-red-500" />
          <h2 className="text-xl font-bold">Booking not found</h2>
          <Link to="/dispatch" className="text-primary hover:underline">
            Back to dispatch
          </Link>
        </div>
      </RootContainer>
    );
  }

  return (
    <RootContainer>
      <div className="px-4 xl:px-8 py-6">
        {/* Breadcrumb Header */}
        <div className="flex items-start gap-4 mb-6">
          {view === "tracking" ? (
            <button
              onClick={() => setView("details")}
              className="flex items-center gap-1.5 text-[13px] font-bold text-[#0F172A] mt-1 bg-white hover:bg-[#F8FAFC] px-3 py-1.5 rounded-lg border border-[#E2E8F0] shadow-sm transition-colors"
            >
              <ChevronLeft size={16} /> Back
            </button>
          ) : (
            <Link to="/dispatch" className="flex items-center gap-1.5 text-[13px] font-bold text-[#0F172A] mt-1 bg-white hover:bg-[#F8FAFC] px-3 py-1.5 rounded-lg border border-[#E2E8F0] shadow-sm transition-colors">
              <ChevronLeft size={16} /> Back
            </Link>
          )}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span
                className={`text-[16px] font-bold transition-colors hover:text-[#3B82F6] cursor-pointer ${view === "tracking" ? "text-[#0F172A]" : "text-[#0F172A]"}`}
                onClick={() => setView("details")}
              >
                Dispatch Operations
              </span>
              <ChevronRight size={16} className="text-[#CBD5E1]" />
              <span
                className={`text-[16px] font-bold transition-colors hover:text-[#3B82F6] cursor-pointer ${view === "tracking" ? "text-[#0F172A]" : "text-[#0F172A]"}`}
                onClick={() => setView("details")}
              >
                Booking
              </span>
              <ChevronRight size={16} className="text-[#CBD5E1]" />
              <span
                className={`text-[16px] font-medium transition-colors ${view === "tracking" ? "text-[#3B82F6]" : "text-[#3B82F6]"}`}
              >
                {transformedBooking.id}
              </span>
            </div>
            <span className="text-[12px] font-medium text-[#64748B]">{transformedBooking.passenger.firstName} {transformedBooking.passenger.lastName}</span>
          </div>
        </div>

        <div className="flex flex-col xl:flex-row gap-8">
          {/* Main Content Area */}
          <div className="flex-1 flex flex-col gap-8">
            {view === "details" ? (
              <>
                <ServiceInformation booking={transformedBooking} />
                <FlightDetails flight={transformedBooking.flight} />
                <PassengerInformation passenger={transformedBooking.passenger} />
                <DropOffCoordination coordination={transformedBooking.coordination} />
                <BillingInformation billing={transformedBooking.billing} />
              </>
            ) : (
              <TrackingView booking={transformedBooking} />
            )}
          </div>

          {/* Right Sidebar - Only visible in details view */}
          {view === "details" && (
            <div className="w-full xl:w-[380px] flex flex-col gap-8">
              <AdminConciergeCard
                concierge={transformedBooking.concierge}
                onCall={() => startCall(dispatch, transformedBooking.concierge)}
                onMessage={() => startChat({ targetUserId: transformedBooking.concierge?._id })}
              />
              <AdminClientCard
                passenger={transformedBooking.passenger}
                onCall={() => startCall(dispatch, { _id: transformedBooking.passenger?.userId, firstName: transformedBooking.passenger?.firstName, lastName: transformedBooking.passenger?.lastName })}
                onMessage={() => startChat({ targetUserId: transformedBooking.passenger?.userId })}
              />
              <AdminQuickActions
                onEdit={openEditModal}
                onAssignBackup={openBackupModal}
                onChangeStatus={() => setShowStatusModal(true)}
                onFlag={handleFlagBooking}
                flagDisabled={flagging}
              />

              {(transformedBooking.status === "ASSIGNED" || transformedBooking.status === "IN_PROGRESS" || transformedBooking.status === "COMPLETED") && (
                <Button
                  onPress={() => setView("tracking")}
                  className={`w-full ${transformedBooking.status === "COMPLETED" ? "bg-[#00C853]" : "bg-[#00A63E]"} hover:opacity-90 text-white rounded-full h-14 font-medium text-[14px] shadow-sm flex items-center justify-center gap-2 transition-all`}
                >
                  {transformedBooking.status === "COMPLETED" ? <img src={tls} alt="Worldwide Greeter" /> : <img src={tls} alt="Worldwide Greeter" />}
                  {transformedBooking.status === "COMPLETED" ? "View Tracking Details" : "Track Live Service"}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showRatingModal && (
          <RatingModal onClose={() => setShowRatingModal(false)} />
        )}
        {showCancelModal && (
          <CancelBookingModal bookingId={transformedBooking.id} onClose={() => setShowCancelModal(false)} />
        )}
        {showStatusModal && (
          <StatusChangeModal
            bookingId={transformedBooking._id}
            currentStatus={transformedBooking.status}
            onClose={() => setShowStatusModal(false)}
            onSubmit={updateBookingStatus}
          />
        )}
      </AnimatePresence>
      <BookingEditModal
        isOpen={isEditModalOpen}
        onOpenChange={() => setIsEditModalOpen(false)}
        editRequested={originalBooking || {}}
        queryArgs={{ page: 1, limit: 10 }}
      />
      <AssignBackupModal
        isOpen={isBackupModalOpen}
        onOpenChange={() => setIsBackupModalOpen(false)}
        booking={originalBooking}
      />
    </RootContainer>
  );
}

// ------------------------- Sub-Components -------------------------

function ServiceInformation({ booking }) {
  return (
    <div className="bg-white rounded-[32px] p-8 border border-[#E2E8F0] shadow-sm relative overflow-hidden">
      {/* Header Row */}
      <div className="flex justify-between items-center mb-6 pb-6 border-b border-[#F1F5F9]">
        <div className="flex items-center gap-3">
          <Briefcase size={24} className="text-[#0F172A]" />
          <h3 className="text-[16px] font-bold text-[#0F172A]">Service Information</h3>
        </div>
        <div className="flex items-center gap-3">
          <span className={`${booking.status === "COMPLETED" ? "bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]"
              : booking.status === "ACTIVE" ? "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]"
                : booking.status === "CANCELLED" ? "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]"
                  : booking.status === "ADMIN_REVIEW" ? "bg-[#FDF2F8] text-[#D81B60] border-[#FCE7F3]"
                    : "bg-[#FFF9F0] text-[#D97706] border-[#FFE7CC]"
            } px-4 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-2 border uppercase text-nowrap`}>
            {booking.status.replace(/_/g, " ")}
            {booking.status === "COMPLETED" ? <CheckCheck size={14} className="text-[#2E7D32]" /> : <Clock size={14} />}
          </span>
          <span className="bg-[#FFF1F1] border border-[#F5222D] text-[#F5222D] px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-tight">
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
          {booking.reservationType || "N/A"}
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
            {booking.assignmentDate}
          </div>
          <div className="flex items-center gap-3 text-[14px] font-bold text-[#001C34]">
            <Clock size={18} className="text-[#94A3B8]" />
            {booking.assignmentTime}
          </div>
        </div>
      </div>
    </div>
  );
}

function FlightDetails({ flight }) {
  return (
    <div className="bg-white rounded-[32px] p-8 border border-[#E2E8F0] shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5 pb-6 border-b border-[#F1F5F9]">
        <Plane size={24} className="text-[#0F172A]" />
        <h3 className="text-[16px] font-bold text-[#0F172A]">Flight Details</h3>
      </div>

      <div className="space-y-4 mb-5">
        {/* Reservation Type Row for Airport Code */}
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 text-[11px] text-[#6B7280] font-[400] uppercase tracking-wide mb-1">
              <Plane size={14} className="text-[#94A3B8]" />
              Airport Code:
            </div>
            <div className="text-[16px] font-bold text-[#001C34]">{flight.code}</div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`px-4 py-1 rounded-full text-[12px] font-bold uppercase border ${/landed/i.test(flight.status) ? "bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]"
                : /active|en.route/i.test(flight.status) ? "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]"
                  : /cancel/i.test(flight.status) ? "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]"
                    : "bg-[#FFF9F0] text-[#D97706] border-[#FFE7CC]"
              }`}>
              {flight.status}
            </span>
          </div>
        </div>

        {/* Airport Name and Location */}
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

        {/* Airline and Flight Number */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
          <div>
            <div className="text-[11px] text-[#6B7280] font-[400] uppercase tracking-wide mb-2">Airline:</div>
            <div className="flex items-center gap-2 text-[15px] font-bold text-[#001C34]">
              <div className="size-6 bg-[#1A3668] rounded-full flex items-center justify-center p-1">
                <ShieldCheck size={14} className="text-white" />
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

      {/* Footer Section */}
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
      {/* Header */}
      <div className="flex items-center gap-3 mb-8 pb-6 border-b border-[#F1F5F9]">
        <User size={24} className="text-[#0F172A]" />
        <h3 className="text-[16px] font-bold text-[#0F172A]">Passenger Information</h3>
      </div>

      {/* Profile Header */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-8 pb-8 border-b border-[#F1F5F9]">
        <div className="relative">
          <div className="size-20 rounded-full border-[3px] border-[#F1F5F9] p-1 bg-white ring-4 ring-[#F8FAFC]">
            <img
              src="https://i.pravatar.cc/150?u=ezekiel"
              alt=""
              className="w-full h-full rounded-full object-cover"
            />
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

      {/* Details Grid */}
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

      {/* Binary Info Row */}
      <div className="flex flex-col md:flex-row justify-between gap-6 mb-10 pb-8 border-b border-[#F1F5F9]">
        <div className="text-[14px] text-[#64748B] font-medium">
          Traveling with children: <span className="text-[#0F172A] font-bold">{passenger.travelingWithChildren ? "Yes" : "No"}</span>
        </div>
        <div className="text-[14px] text-[#64748B] font-medium md:text-right">
          Looking for a car seat for your kids: <span className="text-[#0F172A] font-bold">{passenger.lookingForCarSeat ? "Yes" : "No"}</span>
        </div>
      </div>

      {/* Special Services */}
      <div className="mb-10">
        <h4 className="text-[14px] font-bold text-[#0F172A] mb-4">Special Services</h4>
        <div className="flex flex-wrap gap-3">
          {passenger.specialServices.map((service, idx) => (
            <span key={idx} className="px-5 py-2 bg-white border border-[#F1F5F9] rounded-full text-[12px] font-bold text-[#475569] hover:bg-[#F8FAFC] transition-colors shadow-sm">
              {service}
            </span>
          ))}
        </div>
      </div>

      {/* Special Instructions */}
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
  return (
    <div className="bg-white rounded-[32px] p-8 border border-[#E2E8F0] shadow-sm">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2.5 bg-[#F5F3FF] rounded-xl text-[#8B5CF6]">
          <Navigation size={22} />
        </div>
        <h3 className="text-[16px] font-bold text-[#0F172A]">Drop-Off Coordination Details</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12 mb-10">
        <InfoItem label="Drop-Off Location Type:" value={coordination.locationType} icon={MapPin} />
        <InfoItem label="Airport Terminal:" value={coordination.terminal} />
        <InfoItem label="Drop-Off Date:" value={coordination.date} icon={Calendar} />
        <InfoItem label="Specific Zone / Area:" value={coordination.zone} />
        <InfoItem label="Drop-Off Time:" value={coordination.time} icon={Clock} />
      </div>

      <p className="text-[13px] text-[#64748B] font-medium mb-8">Do you have a driver dropping you off at the airport? <span className="text-[#0F172A] font-bold ml-2">Yes</span></p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12 mb-10 py-8 border-y border-[#F1F5F9]">
        <InfoItem label="Chauffeur Company Name:" value={coordination.chauffeur.company} />
        <InfoItem label="Chauffeur Name:" value={coordination.chauffeur.name} />
        <InfoItem label="Confirmation number:" value={coordination.chauffeur.confirmationNo} />
        <InfoItem label="Vehicle Plate Number:" value={coordination.chauffeur.plateNo} />
        <InfoItem label="Chauffeur Contact Number:" value={coordination.chauffeur.phone} icon={Phone} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12 mb-10">
        <InfoItem label="Driver Contact Full Name:" value={coordination.driverName} />
        <InfoItem label="Emergency Contact Phone Number:" value={coordination.emergencyContact} icon={Phone} />
      </div>

      <div className="bg-[#F8FAFC] border border-[#F1F5F9] rounded-2xl p-6">
        <h5 className="text-[12px] font-bold text-[#0F172A] mb-2 uppercase tracking-tight">Additional Instructions / Operational Notes</h5>
        <p className="text-[13px] text-[#64748B] leading-relaxed font-medium">{coordination.additionalNotes}</p>
      </div>
    </div>
  );
}

function BillingInformation({ billing }) {
  return (
    <div className="bg-white rounded-[32px] p-8 border border-[#E2E8F0] shadow-sm">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2.5 bg-[#ECFDF5] rounded-xl text-[#10B981]">
          <Briefcase size={22} />
        </div>
        <h3 className="text-[16px] font-bold text-[#0F172A]">Billing Information</h3>
      </div>

      <div className="px-2">
        <div className="space-y-4 mb-8">
          <h4 className="text-[12px] font-bold text-[#0F172A] uppercase tracking-wider mb-4">Service Package:</h4>
          <PriceRow label="Platinum Service:" value={billing.packagePrice} />
          <PriceRow label="Service Fee:" value={billing.serviceFee} />
          <PriceRow label="Travel Calculation:" value={billing.travelCalculation} />
          <PriceRow label="Time Adjustment:" value={billing.timeAdjustment} />
          <PriceRow label="Airport Adjustment:" value={billing.airportAdjustment} />
        </div>

        <div className="space-y-4 mb-8 pt-6 border-t border-[#F1F5F9]">
          <h4 className="text-[12px] font-bold text-[#0F172A] uppercase tracking-wider mb-4">Add-Ons Service:</h4>
          {billing.addOns.map((addon, idx) => (
            <PriceRow key={idx} label={addon.label} value={addon.price} />
          ))}
        </div>

        <div className="space-y-4 mb-8 pt-6 border-t border-[#F1F5F9]">
          <PriceRow label="Discount:" value={billing.discount} negative />
          <PriceRow label="Tax:" value={billing.tax} />
        </div>

        <div className="flex justify-between items-center pt-8 border-t border-[#F1F5F9] mb-10">
          <span className="text-[20px] font-bold text-[#0F172A]">Total Paid:</span>
          <span className="text-[28px] font-bold text-[#0F172A]">${billing.total.toFixed(2)}</span>
        </div>

        <div className="grid grid-cols-1 gap-y-4 gap-x-12 mb-5 text-[13px]">
          <div className="flex flex-col gap-1">
            <span className="text-[#64748B] font-medium">Transaction ID:</span>
            <span className="text-[#0F172A] font-bold uppercase">{billing.transactionId}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[#64748B] font-medium">Booking ID:</span>
            <span className="text-[#3B82F6] font-bold">{billing.bookingId}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[#64748B] font-medium">Booking Date & Time:</span>
            <span className="text-[#0F172A] font-bold">{billing.bookingDate}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[#64748B] font-medium">Payment Status:</span>
            <span className="text-[#10B981] font-bold uppercase">{billing.paymentStatus}</span>
          </div>
        </div>

        <button className="w-full h-14 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#344256] rounded-full font-medium flex items-center justify-center gap-3 transition-colors border border-[#E2E8F0]">
          <Download size={20} />
          Download Receipt
        </button>
      </div>
    </div>
  );
}

function AdminConciergeCard({ concierge, onCall, onMessage }) {
  if (!concierge) {
    return (
      <div className="bg-white p-6 rounded-[32px] border border-[#E2E8F0] shadow-sm">
        <h4 className="text-[18px] font-bold text-[#0F172A] mb-6 pb-4 border-b border-[#F1F5F9]">Assigned Concierge</h4>
        <div className="bg-[#FFF9ED] p-6 rounded-[24px] border border-[#FFEBC2] flex flex-col gap-3">
          <div className="flex items-center gap-2.5 text-[#B47E33]">
            <Info size={22} />
            <span className="text-[18px] font-bold">Pending Assignment</span>
          </div>
          <p className="text-[14px] text-[#B47E33]/90 font-medium leading-relaxed pr-4">
            A concierge has not yet been assigned to this reservation.
          </p>
        </div>
      </div>
    );
  }

  const availability = getConciergeAvailabilityMeta(concierge.availabilityStatus);

  return (
    <div className="bg-white p-6 rounded-[32px] border border-[#E2E8F0] shadow-sm">
      <h4 className="text-[18px] font-bold text-[#0F172A] mb-6 pb-4 border-b border-[#F1F5F9]">Assigned Concierge</h4>

      <div className="flex items-start gap-4 mb-8">
        <div className="relative">
          <div className="size-[60px] rounded-full border border-[#E2E8F0] p-0.5 bg-white">
            <img
              src={concierge.avatar || "https://i.pravatar.cc/150?u=concierge"}
              alt=""
              className="w-full h-full rounded-full object-cover"
            />
          </div>
        </div>
        <div className="flex-1 pt-0.5">
          <h5 className="text-[16px] font-bold text-[#0F172A] mb-1">{concierge.name}</h5>
          <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#64748B] mb-2">
            <Star size={14} className="text-[#F59E0B] fill-[#F59E0B]" />
            {concierge.rating} Rating
          </div>
          <div className="flex items-center gap-2 text-[12px] font-semibold mb-2">
            <span className={`w-2.5 h-2.5 rounded-full ${availability.dotClass}`} />
            <span className={`${availability.textClass}`}>{availability.label}</span>
          </div>
          <div className="text-[12px] text-[#64748B] font-medium mb-1">{concierge.email}</div>
          <div className="flex items-center gap-1 text-[12px] text-[#64748B] font-medium">
            <Phone size={12} className="text-[#94A3B8]" />
            Phone: {concierge.phone}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Button onPress={onCall} className="w-full h-11 bg-[#001C34] text-white rounded-full font-medium text-[13px] flex items-center justify-center gap-2">
          <PhoneCall size={16} />
          Call Concierge
        </Button>
        <Button onPress={onMessage} variant="flat" className="w-full h-11 bg-[#F8FAFC] text-[#001C34] border border-[#E2E8F0] rounded-full font-medium text-[13px] flex items-center justify-center gap-2 transition-colors hover:bg-white">
          <MessageCircle size={16} />
          Message Concierge
        </Button>
      </div>
    </div>
  );
}

const formatLabel = value => {
  if (!value) return "Unknown";
  return value.replace(/_/g, " ").replace(/\b\w/g, char => char.toUpperCase());
};

const getConciergeAvailabilityMeta = status => {
  const normalized = String(status || "AVAILABLE").toUpperCase();
  if (normalized === "AVAILABLE") return { label: "Available", dotClass: "bg-green-500", textClass: "text-green-600" };
  if (normalized === "UNAVAILABLE") return { label: "Unavailable", dotClass: "bg-orange-500", textClass: "text-orange-600" };
  if (normalized === "OFF_DUTY") return { label: "Off-Duty", dotClass: "bg-purple-500", textClass: "text-purple-600" };
  if (normalized === "OFFLINE") return { label: "Offline", dotClass: "bg-gray-500", textClass: "text-gray-600" };
  if (normalized === "ON_BREAK" || normalized === "BREAK") return { label: "On-Break", dotClass: "bg-yellow-500", textClass: "text-yellow-600" };
  if (normalized === "BLOCKED" || normalized === "SUSPENDED") return { label: "Blocked", dotClass: "bg-rose-500", textClass: "text-rose-600" };
  if (normalized === "BUSY") return { label: "Busy", dotClass: "bg-sky-500", textClass: "text-sky-600" };
  return { label: formatLabel(normalized), dotClass: "bg-slate-300", textClass: "text-slate-500" };
};

function AdminClientCard({ passenger, onCall, onMessage }) {
  return (
    <div className="bg-white p-6 rounded-[32px] border border-[#E2E8F0] shadow-sm">
      <h4 className="text-[18px] font-bold text-[#0F172A] mb-6 pb-4 border-b border-[#F1F5F9]">Client</h4>

      <div className="flex items-start gap-4 mb-8">
        <div className="relative">
          <div className="size-[60px] rounded-full border border-[#E2E8F0] p-0.5 bg-white">
            <img
              src={"https://i.pravatar.cc/150?u=ezekiel"}
              alt=""
              className="w-full h-full rounded-full object-cover"
            />
          </div>
        </div>
        <div className="flex-1 pt-0.5">
          <h5 className="text-[16px] font-bold text-[#0F172A] mb-1">{passenger.firstName} {passenger.lastName}</h5>
          <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#64748B] mb-2">
            <Star size={14} className="text-[#F59E0B] fill-[#F59E0B]" />
            4.9 Rating
          </div>
          <div className="text-[12px] text-[#64748B] font-medium mb-1">{passenger.email}</div>
          <div className="flex items-center gap-1 text-[12px] text-[#64748B] font-medium">
            <Phone size={12} className="text-[#94A3B8]" />
            Phone: {passenger.phone}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Button onPress={onCall} className="w-full h-11 bg-[#001C34] text-white rounded-full font-medium text-[13px] flex items-center justify-center gap-2">
          <PhoneCall size={16} />
          Call Client
        </Button>
        <Button onPress={onMessage} variant="flat" className="w-full h-11 bg-[#F8FAFC] text-[#001C34] border border-[#E2E8F0] rounded-full font-medium text-[13px] flex items-center justify-center gap-2 transition-colors hover:bg-white">
          <MessageCircle size={16} />
          Message Client
        </Button>
      </div>
    </div>
  );
}

function AdminQuickActions({ onEdit, onAssignBackup, onChangeStatus, onFlag, flagDisabled }) {
  return (
    <div className="bg-white p-6 rounded-[32px] border border-[#F1F5F9] shadow-sm">
      <h4 className="text-[18px] font-bold text-[#0F172A] mb-6 pb-4 border-b border-[#F1F5F9]">Quick Actions</h4>
      <div className="flex flex-col gap-3">
        <ActionButton label="Edit Booking" icon={Edit2} onClick={onEdit} />
        <ActionButton label="Assign Backup Concierge" icon={Users} onClick={onAssignBackup} />
        <ActionButton label="Change Status" icon={Tag} onClick={onChangeStatus} />
        <ActionButton label="Flag Booking" icon={Flag} danger onClick={onFlag} disabled={flagDisabled} />
      </div>
    </div>
  );
}

const BOOKING_STATUSES_OPTIONS = [
  { value: "PENDING", label: "Pending" },
  { value: "ACTIVE", label: "Active" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "COMPLETED", label: "Completed" },
];

const SUB_STATUS_OPTIONS = {
  PENDING: [
    { value: "AWAITING_ASSIGNMENT", label: "Awaiting Assignment" },
    { value: "ASSIGNMENT_PROGRESS", label: "Assignment In Progress" },
    { value: "CONFIRMED", label: "Confirmed" },
  ],
  ACTIVE: [{ value: "ACTIVE", label: "Active" }],
  CANCELLED: [
    { value: "CANCELLED", label: "Cancelled" },
    { value: "ADMIN_REJECTED", label: "Admin Rejected" },
    { value: "PAYMENT_FAILED", label: "Payment Failed" },
  ],
  COMPLETED: [{ value: "COMPLETED", label: "Completed" }],
};

function StatusChangeModal({ bookingId, currentStatus, onClose, onSubmit }) {
  const [status, setStatus] = useState(currentStatus || "PENDING");
  const [subStatus, setSubStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const subOptions = SUB_STATUS_OPTIONS[status] || [];

  const handleSubmit = async () => {
    if (!status) return;
    setLoading(true);
    await callApi(
      onSubmit,
      { bookingId, status, subStatus: subStatus || undefined },
      { serverSuccess: true, serverError: true },
      () => onClose(),
    );
    setLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-[24px] p-6 w-full max-w-md shadow-xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-[18px] font-bold text-[#0F172A]">Change Booking Status</h3>
          <button onClick={onClose} className="text-[#94A3B8] hover:text-[#0F172A]"><X size={20} /></button>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label className="text-[12px] font-semibold text-[#64748B] mb-1.5 block">Status</label>
            <select
              value={status}
              onChange={e => { setStatus(e.target.value); setSubStatus(""); }}
              className="w-full border border-[#E2E8F0] rounded-xl px-3 py-2.5 text-[13px] text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]"
            >
              {BOOKING_STATUSES_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {subOptions.length > 0 && (
            <div>
              <label className="text-[12px] font-semibold text-[#64748B] mb-1.5 block">Sub-Status (optional)</label>
              <select
                value={subStatus}
                onChange={e => setSubStatus(e.target.value)}
                className="w-full border border-[#E2E8F0] rounded-xl px-3 py-2.5 text-[13px] text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]"
              >
                <option value="">— Select —</option>
                {subOptions.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          )}

          {status === "CANCELLED" && (
            <p className="text-[11px] text-amber-600 bg-amber-50 rounded-lg px-3 py-2">
              If a concierge is currently assigned, they will be automatically unassigned and notified.
            </p>
          )}
        </div>

        <div className="flex gap-3 mt-6">
          <Button variant="flat" onPress={onClose} className="flex-1 h-11 bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0] rounded-full font-medium text-[13px]">
            Cancel
          </Button>
          <Button
            onPress={handleSubmit}
            isLoading={loading}
            className="flex-1 h-11 bg-[#001C34] text-white rounded-full font-medium text-[13px]"
          >
            Update Status
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ServiceTimer({ variant = "countdown" }) {
  const isDuration = variant === "duration";
  const isConcluded = variant === "concluded";

  return (
    <div className={`${isConcluded ? "bg-[#00101A]" : isDuration ? "bg-[#4CAF50]" : "bg-[#3B82F6]"} p-8 rounded-[32px] text-white shadow-lg overflow-hidden relative transition-colors duration-500`}>
      <div className="relative z-10">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <Clock size={20} />
            <span className="text-[12px] font-medium">{isConcluded ? "Duration of Service Usage" : isDuration ? "Duration of Service Usage" : "Time to Service"}</span>
          </div>
          {isConcluded && <CheckCheck size={20} className="text-[#00C853]" />}
        </div>
        <div className="text-[32px] font-black mb-6 leading-none">{isConcluded ? "02:39:43" : isDuration ? "00:00:45" : "01:45:00"}</div>

        <div className={`h-2 ${isConcluded ? "bg-[#E9FFEA44]" : "bg-[#E9FFEA99]"} rounded-full mb-4 overflow-hidden`}>
          <div className={`h-full ${isConcluded ? "bg-[#999999]" : "bg-[#1F4821]"} w-1/3 rounded-full`} />
        </div>

        <p className={`text-[12px] font-medium ${isConcluded ? "text-white/60" : "text-white/80"}`}>
          {isConcluded
            ? "Your booking has concluded and is marked as complete. You and your concierge collaborated for a total of 1 hour and 23 minutes."
            : isDuration
              ? "The concierge has begun this assignment and will be en route in 45 seconds."
              : "Less than 2 hour remaining until service time begin"}
        </p>
      </div>
      {/* Decorative pulse */}
      {!isConcluded && (
        <div className="absolute top-0 right-0 p-4">
          <div className="size-3 bg-red-400 rounded-full animate-ping" />
        </div>
      )}
    </div>
  );
}

function TrackingView({ booking }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [showNameTag, setShowNameTag] = useState(false);
  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Passenger Info Card */}
        <div className="bg-white p-6 rounded-[32px] border border-[#E2E8F0] shadow-sm">
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-[#F1F5F9]">
            <h4 className="text-[18px] font-bold text-[#0F172A]">Passenger Info</h4>
            <div className={`px-3 py-1 rounded-full text-[12px] font-bold flex items-center gap-1.5 ${booking.status === "IN_PROGRESS" || booking.status === "COMPLETED" ? "bg-[#E6F4EA] text-[#1E8E3E]" : "bg-[#F1F5F9] text-[#64748B]"}`}>
              <div className={`size-2 rounded-full ${booking.status === "IN_PROGRESS" || booking.status === "COMPLETED" ? "bg-[#1E8E3E]" : "bg-[#94A3B8]"}`} />
              {booking.status === "IN_PROGRESS" || booking.status === "COMPLETED" ? "Live" : "Offline"}
            </div>
          </div>

          <div className="flex items-start gap-4 mb-6">
            <div className="relative">
              <div className="size-[60px] rounded-full border border-[#E2E8F0] p-0.5 bg-white">
                <img src={"https://i.pravatar.cc/150?u=ezekiel"} className="w-full h-full rounded-full object-cover" alt="" />
              </div>
              <div className={`absolute bottom-0 right-0 size-3 rounded-full border border-white shadow-sm ${booking.status === "IN_PROGRESS" || booking.status === "COMPLETED" ? "bg-[#1E8E3E]" : "bg-[#94A3B8]"}`} />
            </div>
            <div className="flex-1 pt-0.5">
              <h5 className="text-[16px] font-bold text-[#0F172A] mb-1">{booking.passenger.firstName} {booking.passenger.lastName}</h5>
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#64748B] mb-2">
                <Star size={14} className="text-[#F59E0B] fill-[#F59E0B]" />
                4.9 Rating
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-[12px] text-[#64748B] font-medium">
                <span className="truncate">{booking.passenger.email}</span>
                <span className="flex items-center gap-1 whitespace-nowrap"><Phone size={12} className="text-[#94A3B8]" /> Phone: {booking.passenger.phone}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <Button className="h-11 flex-1 bg-[#001C34] text-white rounded-full font-medium text-[13px] flex items-center justify-center gap-2">
              <PhoneCall size={16} /> Call Client
            </Button>
            <Button variant="flat" className="h-11 flex-1 bg-[#F1F5F9] text-[#001C34] border border-[#E2E8F0] rounded-full font-medium text-[13px] flex items-center justify-center gap-2 hover:bg-[#E2E8F0] transition-colors">
              <MessageCircle size={16} /> Message Client
            </Button>
          </div>
        </div>

        {/* Assigned Concierge Card */}
        <div className="bg-white p-6 rounded-[32px] border border-[#E2E8F0] shadow-sm">
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-[#F1F5F9]">
            <h4 className="text-[18px] font-bold text-[#0F172A]">Assigned Concierge</h4>
            {booking.concierge && (() => {
              const s = String(booking.concierge.availabilityStatus || "AVAILABLE").toUpperCase();
              const cfg = s === "AVAILABLE" ? { bg: "bg-[#ECFDF3]", text: "text-[#16A34A]", dot: "bg-[#22C55E]", label: "Available" }
                : s === "UNAVAILABLE" ? { bg: "bg-[#FFF7ED]", text: "text-[#EA580C]", dot: "bg-[#F97316]", label: "Unavailable" }
                  : s === "OFF_DUTY" ? { bg: "bg-[#F3E8FF]", text: "text-[#9333EA]", dot: "bg-[#A855F7]", label: "Off-Duty" }
                    : s === "OFFLINE" ? { bg: "bg-[#F8FAFC]", text: "text-[#64748B]", dot: "bg-[#94A3B8]", label: "Offline" }
                      : s === "ON_BREAK" || s === "BREAK" ? { bg: "bg-[#FEF3C7]", text: "text-[#D97706]", dot: "bg-[#FACC15]", label: "On-Break" }
                        : s === "BLOCKED" || s === "SUSPENDED" ? { bg: "bg-[#FEF2F2]", text: "text-[#DC2626]", dot: "bg-[#DC2626]", label: "Blocked" }
                          : s === "BUSY" ? { bg: "bg-[#EFF6FF]", text: "text-[#2563EB]", dot: "bg-[#3B82F6]", label: "Busy" }
                            : { bg: "bg-[#F8FAFC]", text: "text-[#64748B]", dot: "bg-[#94A3B8]", label: s };
              return (
                <div className={`px-3 py-1 rounded-full text-[12px] font-bold flex items-center gap-1.5 ${cfg.bg} ${cfg.text}`}>
                  <div className={`size-2 rounded-full ${cfg.dot}`} />
                  {cfg.label}
                </div>
              );
            })()}
          </div>

          <div className="flex items-start gap-4 mb-6">
            <div className="relative">
              <div className="size-[60px] rounded-full border border-[#E2E8F0] p-0.5 bg-white">
                <img src={booking.concierge?.avatar || "https://i.pravatar.cc/150?u=concierge"} className="w-full h-full rounded-full object-cover" alt="" />
              </div>
              <div className={`absolute bottom-0 right-0 size-3 rounded-full border border-white shadow-sm ${
                (() => {
                  const status = String(booking.concierge?.availabilityStatus || "").toUpperCase();
                  if (status === "AVAILABLE") return "bg-[#1E8E3E]";
                  if (status === "UNAVAILABLE") return "bg-[#F97316]";
                  if (status === "OFF_DUTY") return "bg-[#A855F7]";
                  if (status === "OFFLINE") return "bg-[#94A3B8]";
                  if (status === "ON_BREAK" || status === "BREAK") return "bg-[#FACC15]";
                  if (status === "BLOCKED" || status === "SUSPENDED") return "bg-[#DC2626]";
                  return "bg-[#3B82F6]";
                })()
              }`} />
            </div>
            <div className="flex-1 pt-0.5">
              <h5 className="text-[16px] font-bold text-[#0F172A] mb-1">{booking.concierge?.name}</h5>
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#64748B] mb-2">
                <Star size={14} className="text-[#F59E0B] fill-[#F59E0B]" />
                {booking.concierge?.rating} Rating
              </div>
              {booking.status === "COMPLETED" ? (
                <div className="bg-[#E6F4EA] text-[#1E8E3E] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-block border border-[#C2E7CB]">
                  COMPLETED <span className="ml-1 text-[10px]">✓✓</span>
                </div>
              ) : booking.status === "IN_PROGRESS" ? (
                <div className="bg-[#FDF2F8] text-[#D81B60] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-block border border-[#FCE7F3]">
                  IN PROGRESS
                </div>
              ) : (
                <div className="bg-[#E6F7FF] text-[#3B82F6] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-block border border-[#DDF4FF]">
                  ASSIGNED
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-4">
            <Button className="h-11 flex-1 bg-[#001C34] text-white rounded-full font-medium text-[13px] flex items-center justify-center gap-2">
              <PhoneCall size={16} /> Call Concierge
            </Button>
            <Button variant="flat" className="h-11 flex-1 bg-[#F1F5F9] text-[#001C34] border border-[#E2E8F0] rounded-full font-medium text-[13px] flex items-center justify-center gap-2 hover:bg-[#E2E8F0] transition-colors">
              <MessageCircle size={16} /> Message Concierge
            </Button>
          </div>
        </div>
      </div>

      {/* Duration of Service / Time to Service Card */}
      <div className={`${booking.status === "COMPLETED" ? "bg-[#00101A]" : booking.status === "IN_PROGRESS" ? "bg-[#4CAF50]" : "bg-[#3B82F6]"} p-8 md:p-10 rounded-[40px] text-white shadow-lg overflow-hidden relative transition-all duration-500`}>
        <div className="relative z-10">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2 text-white/90">
              <Clock size={24} />
              <span className="text-[16px] font-medium uppercase tracking-wider">
                {booking.status === "COMPLETED" ? "Duration of Service Usage" : booking.status === "IN_PROGRESS" ? "Duration of Service Usage" : "Time to Service"}
              </span>
            </div>
            {booking.status === "COMPLETED" && <CheckCheck size={28} className="text-[#00C853]" />}
          </div>
          <div className="text-[56px] font-black mb-10 leading-none tracking-tighter">
            {booking.status === "COMPLETED" ? "02:39:43" : booking.status === "IN_PROGRESS" ? "00:00:45" : "01:45:00"}
          </div>

          <div className={`h-4 ${booking.status === "COMPLETED" ? "bg-white/10" : "bg-[#E9FFEA99]"} rounded-full mb-8 overflow-hidden`}>
            <div className={`h-full ${booking.status === "COMPLETED" ? "bg-[#999999]" : "bg-[#1F4821]"} w-2/3 rounded-full`} />
          </div>

          <div className="flex items-center gap-3 text-[14px] font-medium text-white/90 leading-relaxed">
            <div className="size-6 bg-white/20 rounded-full flex items-center justify-center shrink-0">
              <Info size={14} />
            </div>
            <p>
              {booking.status === "COMPLETED"
                ? "Your booking has concluded and is marked as complete. You and your concierge collaborated for a total of 1 hour and 23 minutes."
                : booking.status === "IN_PROGRESS"
                  ? "The concierge has begun this assignment and will be en route in 45 seconds. The service has been active for under a minute and is still running smoothly."
                  : "Less than 2 hour remaining until service time begin"}
            </p>
          </div>
        </div>
        {/* Animated pulse indicator for Live state */}
        {booking.status !== "COMPLETED" && (
          <div className="absolute top-10 right-10">
            <div className="size-4 bg-white/40 rounded-full animate-ping" />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Service Status Tracker */}
        <div className="relative lg:col-span-2 bg-white rounded-[40px] p-6 border border-[#E2E8F0] shadow-sm">
          <h4 className="text-[16px] font-bold text-[#001C34] mb-3">Service Status</h4>
          <div className="h-[1px] bg-[#F1F5F9] w-full mb-8" />

          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <StatusPill label="ASSIGNED" active={booking.status === "ASSIGNED"} completed={booking.status !== "PENDING"} />
            <span className="text-[#42A5F5] font-black text-[20px] leading-none select-none px-0.5">·</span>
            <StatusPill label="EN ROUTE" active={false} completed={booking.status === "COMPLETED" || booking.status === "WITH_YOU"} />
            <span className="text-[#42A5F5] font-black text-[20px] leading-none select-none px-0.5">·</span>
            <StatusPill label="ON SITE" active={false} completed={booking.status === "COMPLETED" || booking.status === "WITH_YOU"} />
            <span className="text-[#42A5F5] font-black text-[20px] leading-none select-none px-0.5">·</span>
            <StatusPill label="WITH YOU" active={false} completed={booking.status === "COMPLETED"} />
            <span className="text-[#42A5F5] font-black text-[20px] leading-none select-none px-0.5">·</span>
            <StatusPill label="COMPLETED" active={false} completed={booking.status === "COMPLETED"} />
          </div>

          <div className="h-[1px] bg-[#F1F5F9] w-full my-6" />

          <div className="mb-6 flex items-center gap-3">
            <span className="text-[14px] text-[#94A3B8] font-medium tracking-wider text-nowrap">Current Status:</span>
            {booking.status === "COMPLETED" ? (
              <span className="bg-[#E6F4EA] text-[#1E8E3E] border border-[#C2E7CB] px-5 py-2 rounded-full text-[12px] font-bold shadow-sm flex items-center gap-2">
                Completed <CheckCheck size={14} />
              </span>
            ) : booking.status === "IN_PROGRESS" ? (
              <span className="bg-[#FDF2F8] text-[#D81B60] border border-[#FCE7F3] px-5 py-2 rounded-full text-[12px] font-bold shadow-sm">
                In Progress
              </span>
            ) : (
              <span className="bg-white text-[#64748B] border border-[#E2E8F0] px-4 py-1.5 rounded-full text-[12px] font-medium shadow-sm">
                Not Yet Started
              </span>
            )}
          </div>

          {booking.status === "COMPLETED" && (
            <div className="mt-8 pt-8 border-t border-[#F1F5F9]">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-[14px] text-[#94A3B8] font-medium tracking-wider">Rate your experience:</span>
                <div className="flex items-center gap-1">
                  <Star size={18} className="text-[#F59E0B] fill-[#F59E0B]" />
                  <Star size={18} className="text-[#F59E0B] fill-[#F59E0B]" />
                  <Star size={18} className="text-[#E2E8F0]" />
                  <Star size={18} className="text-[#E2E8F0]" />
                  <Star size={18} className="text-[#E2E8F0]" />
                </div>
              </div>
              <div className="space-y-4">
                <span className="text-[14px] text-[#94A3B8] font-medium tracking-wider">Any Recommendations</span>
                <div className="relative">
                  <textarea
                    placeholder="Write your message here"
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-[20px] p-6 text-[14px] min-h-[120px] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 transition-all"
                  />
                  <button className="absolute bottom-4 right-4 bg-[#001C34] text-white px-8 py-2.5 rounded-full text-[13px] font-bold hover:opacity-90 transition-all">
                    Send
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Meeting Details Card */}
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

          <div className="space-y-10 relative">
            {/* Connector dashed line */}
            <div className="absolute top-10 left-[15px] bottom-10 w-[2px] border-l-2 border-dashed border-[#F1F5F9]" />

            <div className="flex gap-6 relative z-10">
              <div className="size-8 bg-[#EFF6FF] rounded-full flex items-center justify-center text-[#3B82F6] border-2 border-white shadow-md">
                <MapPin size={16} />
              </div>
              <div>
                <div className="text-[11px] text-[#94A3B8] font-bold uppercase mb-1">Pickup Location</div>
                <div className="text-[15px] font-bold text-[#001C34] mb-0.5">Gate B12</div>
                <p className="text-[11px] text-[#94A3B8] font-medium leading-relaxed">Your concierge will meet you here</p>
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

          <p className="mt-12 text-[11px] font-[400] text-[#A2793C] text-center leading-relaxed">
            Look for your name board near the arrival exit.
          </p>
        </div>
      </div>

      {/* Live Location Map Area */}
      <div className="bg-white rounded-[40px] p-8 border border-[#E2E8F0] min-h-[500px] flex flex-col relative shadow-sm">
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-[24px] font-bold text-[#001C34]">Live Location</h4>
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
                  <div className="bg-gray-200 p-5 rounded-[20px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-[#F1F5F9] relative">
                    <div className="flex gap-4 items-start">
                      <div className="size-8 rounded-lg border-2 border-[#F59E0B] flex items-center justify-center shrink-0 mt-0.5">
                        <span className="text-[#F59E0B] font-bold text-[14px]">i</span>
                      </div>
                      <p className="text-[17px] text-[#64748B] leading-[1.4] font-medium">
                        Live location sharing allows both the client and concierge to see real-time location updates during the service.
                      </p>
                    </div>
                    {/* Tooltip pointer */}
                    <div className="absolute -bottom-1.5 right-6 size-3 bg-white border-r border-b border-[#F1F5F9] rotate-45" />
                  </div>
                </div>
              )}
            </div>
            {booking.status === "IN_PROGRESS" ? (
              <div className="bg-[#E6F4EA] flex items-center p-1 rounded-full gap-2 cursor-pointer border border-[#C2E7CB] shadow-sm">
                <span className="text-[10px] font-bold text-[#1E8E3E] pl-3">On</span>
                <div className="bg-[#1E8E3E] size-5 rounded-full shadow-md" />
              </div>
            ) : (
              <div className="bg-[#F1F5F9] flex items-center p-1 rounded-full gap-2 cursor-pointer border border-[#E2E8F0] shadow-sm">
                <div className="bg-[#999999] size-5 rounded-full shadow-md" />
                <span className="text-[10px] font-bold text-[#64748B] pr-3">Off</span>
              </div>
            )}
          </div>
        </div>
        <div className="h-[1px] bg-[#F1F5F9] w-full mb-10" />

        <div className={`flex-1 flex flex-col items-center justify-center ${["IN_PROGRESS", "COMPLETED", "EN_ROUTE", "ON_SITE", "WITH_CLIENT"].includes(booking.status) ? "p-0 -mx-8 -mb-8 overflow-hidden rounded-b-[40px]" : ""}`}>
          {["ACCEPTED", "EN_ROUTE", "ON_SITE", "IN_PROGRESS", "WITH_CLIENT", "COMPLETED"].includes(booking.status) ? (
            <div className="w-full h-full relative group">
              <RouteMap
                tracking={booking.tracking || { currentLocation: localConciergeLocation, destination: transformedBooking?.flight }}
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
                Enable this feature to display the concierge's location in real-time.
              </p>
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showNameTag && (
          <NameTagModal
            name={booking.concierge.name}
            onClose={() => setShowNameTag(false)}
          />
        )}
      </AnimatePresence>
    </div>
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
          <h1 className="text-[50px] font-black text-[#001C34] leading-tight tracking-tight">
            {name.split(' ')[1]}
          </h1>
        </div>
      </div>
    </motion.div>
  );
}

function StatusPill({ label, active, completed }) {
  const getStatusStyles = () => {
    if (completed) {
      switch (label) {
        case "ASSIGNED": return "bg-[#42A5F5] text-white border-[#42A5F5]";
        case "EN ROUTE": return "bg-[#35819B] text-white border-[#35819B]";
        case "ON SITE": return "bg-[#7A842F] text-white border-[#7A842F]";
        case "WITH YOU": return "bg-[#4CAF50] text-white border-[#4CAF50]";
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

function StatusStep({ label, active, completed }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className={`size-9 rounded-full flex items-center justify-center border-2 z-10 transition-all ${completed ? "bg-[#3B82F6] border-[#3B82F6] text-white" :
        active ? "bg-white border-[#3B82F6] text-[#3B82F6]" :
          "bg-white border-[#F1F5F9] text-[#CBD5E1]"
        }`}>
        {completed ? <CheckCircle2 size={18} strokeWidth={3} /> : <div className="size-2 bg-current rounded-full" />}
      </div>
      <span className={`text-[10px] font-black uppercase tracking-wider ${active || completed ? "text-[#0F172A]" : "text-[#CBD5E1]"}`}>
        {label}
      </span>
    </div>
  );
}

function QuickActions({ onCancel }) {
  return (
    <div className="bg-white p-6 rounded-[32px] border border-[#F1F5F9] shadow-sm">
      <h4 className="text-[16px] font-bold text-[#0F172A] mb-8">Quick Actions</h4>
      <div className="flex flex-col gap-3">
        <ActionButton label="Modify Booking" icon={Mail} />
        <ActionButton label="Contact Support" icon={Phone} />
        <ActionButton onClick={onCancel} label="Cancel Booking" icon={XCircle} danger />
      </div>
    </div>
  );
}

function ActionButton({ label, icon: Icon, danger, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full h-12 rounded-full flex items-center justify-center gap-2 text-[13px] font-medium transition-all ${danger ? "bg-[#FFF1F0] text-[#F5222D] hover:bg-[#FEE2E2] border border-[#FFE2E2]" : "bg-[#F8FAFC] text-[#0F172A] hover:bg-[#F1F5F9] border border-[#E2E8F0]"} ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}>
      <Icon size={18} />
      {label}
    </button>
  );
}

function InfoItem({ label, value, icon: Icon, icon2: Icon2, highlight }) {
  const safeValue =
    value == null
      ? "-"
      : typeof value === "object"
        ? [value?.name, value?.phone, value?.email].filter(Boolean).join(" · ") || JSON.stringify(value)
        : value;
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] text-[#64748B] font-bold uppercase tracking-wide">{label}</span>
      <div className={`flex items-center gap-2 text-[14px] font-bold ${highlight ? "text-[#3B82F6]" : "text-[#1A1A1A]"}`}>
        {Icon && <Icon size={18} className="text-[#64748B]" />}
        {safeValue}
        {Icon2 && <Icon2 size={18} className="text-[#64748B] ml-2" />}
      </div>
    </div>
  );
}

function CountItem({ label, value }) {
  return (
    <div className="flex items-center justify-between text-[12px] font-medium">
      <span className="text-[#64748B]">{label}</span>
      <span className="text-[#0F172A] font-bold">{value}</span>
    </div>
  );
}

function PriceRow({ label, value, negative }) {
  return (
    <div className="flex justify-between items-center text-[13px] font-medium">
      <span className="text-[#64748B]">{label}</span>
      <span className={`font-bold ${negative ? "text-[#F5222D]" : "text-[#0F172A]"}`}>
        {negative ? "-" : ""}${Math.abs(value).toFixed(2)}
      </span>
    </div>
  );
}

function RatingModal({ onClose }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-0">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-[#001C34]/20 backdrop-blur-md"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white w-full max-w-[550px] rounded-[32px] p-6 md:p-8 shadow-2xl relative z-10 mx-4"
      >
        <button onClick={onClose} className="absolute top-2 right-4 p-2 text-[#94A3B8] hover:text-[#0F172A] transition-colors">
          <X size={24} />
        </button>

        <div className="bg-white flex flex-col gap-2 border border-[#E2E8F0] rounded-[12px] p-3 text-center mb-6 mt-4">
          <h2 className="text-[14px] md:text-[16px] font-black text-[#001C34]">Evaluate Your Experience with Your Concierge</h2>
          <p className="text-[12px] text-[#64748B] font-medium">Your feedback will guide us in enhancing our services for you.</p>
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <span className="text-[14px] md:text-[16px] text-[#6B7280] font-medium">Rate your experience:</span>
              <div className="flex gap-2">
                <Star size={20} className="text-[#F59E0B] fill-[#F59E0B]" />
                <Star size={20} className="text-[#F59E0B] fill-[#F59E0B]" />
                <Star size={20} className="text-[#E2E8F0]" />
                <Star size={20} className="text-[#E2E8F0]" />
                <Star size={20} className="text-[#E2E8F0]" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 pt-4">
            <button
              onClick={onClose}
              className="h-10 md:h-12 rounded-full border border-[#E2E8F0] text-[#0F172A] font-[500] text-[15px] md:text-[16px] hover:bg-[#F8FAFC] transition-all"
            >
              Cancel
            </button>
            <button
              className="h-10 md:h-12 rounded-full bg-[#001C34] text-white font-[500] text-[15px] md:text-[16px] hover:opacity-90 transition-all"
            >
              Send
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function CancelBookingModal({ bookingId, onClose }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-0">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-[#001C34]/20 backdrop-blur-md"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white w-full max-w-[550px] rounded-[32px] p-6 md:p-8 shadow-2xl relative z-10 mx-4"
      >
        <button onClick={onClose} className="absolute top-2 right-4 p-2 text-[#94A3B8] hover:text-[#0F172A] transition-colors">
          <X size={24} />
        </button>

        <div className="bg-white flex flex-col gap-2 border border-[#E2E8F0] rounded-[12px] p-3 text-center mb-6 mt-4">
          <h2 className="text-[14px] md:text-[16px] font-black text-[#001C34]">Cancel Booking</h2>
          <p className="text-[12px] text-[#64748B] font-medium leading-relaxed">
            We recognize that plans can change, but cancellations will result in reservation termination. Please read our <span className="text-[#3B82F6] cursor-pointer hover:underline">cancellation policy</span>.
          </p>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <h3 className="text-[15px] md:text-[16px] font-[500] text-[#344256]">Why are you cancelling?</h3>
            <textarea
              placeholder="Write your message here"
              className="w-full bg-white border border-[#E2E8F0] rounded-[12px] p-4 text-[14px] min-h-[120px] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10 transition-all placeholder:text-[#94A3B8]"
            />
          </div>

          <div className="grid grid-cols-2 gap-6 pt-4">
            <button
              onClick={onClose}
              className="h-10 md:h-12 rounded-full border border-[#E2E8F0] text-[#0F172A] font-[500] text-[15px] md:text-[16px] hover:bg-[#F8FAFC] transition-all"
            >
              No, Keep my Booking
            </button>
            <button
              className="h-10 md:h-12 rounded-full bg-[#D11010] text-white font-[500] text-[15px] md:text-[16px] hover:opacity-90 transition-all"
            >
              Yes, Cancel my Booking
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
