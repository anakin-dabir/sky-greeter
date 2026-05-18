import { useParams, Link } from "react-router";
import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import tls from "@/assets/booking/tls.svg";
import { openTidioChat } from "@/components/TidioChatbot";
import logo from "@ui/assets/logo/logo-light-bg-v2.svg";
import {
  RootContainer,
  Button,
  Modal,
  toast,
} from "@ui/components";
import { useStartChat, useDispatch } from "@ui/hooks";
import { startCall } from "@ui/peer/utils";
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
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useConfirmConciergeSeenMutation, useGetDashboardBookingByIdQuery, useGetBookingTrackingQuery, useRateBookingMutation, useRequestCancellationMutation, useModifyBookingMutation, useToggleLocationSharingMutation, useGetFlightStatusQuery, useReportIssueMutation } from "@ui/api";
import { cn } from "@ui/utils";

function RouteMap({ tracking, bookingStatus, clientLocation: localClientLocation }) {
  const path = Array.isArray(tracking?.route?.path) ? tracking.route.path : [];
  const conciergeLocation = tracking?.conciergeLocation || tracking?.currentLocation;
  const destination = tracking?.destination;
  const clientLocation = localClientLocation || tracking?.clientLocation;

  const points = [
    ...path,
    ...(conciergeLocation?.latitude ? [conciergeLocation] : []),
    ...(destination?.latitude ? [destination] : []),
    ...(clientLocation?.latitude ? [clientLocation] : []),
  ].filter(point => point && Number.isFinite(point?.latitude) && Number.isFinite(point?.longitude));

  if (!conciergeLocation?.latitude || !destination?.latitude) {
    return (
      <div className="flex h-full min-h-[360px] flex-col items-center justify-center gap-4 bg-[#F8FAFC]">
        {destination?.latitude && (
          <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DBEAFE]">
              <MapPin size={20} className="text-[#3B82F6]" />
            </div>
            <div>
              <p className="text-[14px] font-bold text-[#001C34]">{destination?.name || "Destination Airport"}</p>
              {destination?.code && <p className="text-[12px] text-[#64748B]">{destination.code}</p>}
            </div>
          </div>
        )}
        <p className="text-[13px] text-[#94A3B8]">
          {!conciergeLocation?.latitude ? "Waiting for concierge to share their live location…" : "Waiting for destination coordinates…"}
        </p>
      </div>
    );
  }

  const latitudes = points.map(point => point.latitude);
  const longitudes = points.map(point => point.longitude);
  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);
  const minLng = Math.min(...longitudes);
  const maxLng = Math.max(...longitudes);
  const latSpan = Math.max(maxLat - minLat, 0.001);
  const lngSpan = Math.max(maxLng - minLng, 0.001);
  const padding = 40;
  const width = 1000;
  const height = 520;
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;

  const projectPoint = point => ({
    x: padding + ((point.longitude - minLng) / lngSpan) * innerWidth,
    y: padding + (1 - (point.latitude - minLat) / latSpan) * innerHeight,
  });

  const polylinePoints = path
    .filter(point => Number.isFinite(point?.latitude) && Number.isFinite(point?.longitude))
    .map(projectPoint)
    .map(point => `${point.x},${point.y}`)
    .join(" ");

  const conciergePoint = projectPoint(conciergeLocation);
  const destinationPoint = projectPoint(destination);
  const clientPoint = clientLocation?.latitude ? projectPoint(clientLocation) : null;

  const conciergeLabel =
    bookingStatus === "COMPLETED" ? "Arrived" : "Concierge location";

  return (
    <div className="relative h-full min-h-[360px] overflow-hidden bg-[#F8FAFC]">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-full w-full" preserveAspectRatio="none">
        <rect width={width} height={height} fill="#F8FAFC" />
        {Array.from({ length: 7 }).map((_, index) => {
          const y = ((index + 1) * height) / 8;
          return <line key={`h-${index}`} x1="0" y1={y} x2={width} y2={y} stroke="#E2E8F0" strokeWidth="1" />;
        })}
        {Array.from({ length: 5 }).map((_, index) => {
          const x = ((index + 1) * width) / 6;
          return <line key={`v-${index}`} x1={x} y1="0" x2={x} y2={height} stroke="#E2E8F0" strokeWidth="1" />;
        })}
        {polylinePoints ? (
          <>
            <polyline points={polylinePoints} fill="none" stroke="#93C5FD" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={polylinePoints} fill="none" stroke="#0F4C81" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : null}

        {/* Destination */}
        <circle cx={destinationPoint.x} cy={destinationPoint.y} r="20" fill="#DBEAFE" />
        <circle cx={destinationPoint.x} cy={destinationPoint.y} r="9" fill="#3B82F6" />

        {/* Concierge */}
        <circle cx={conciergePoint.x} cy={conciergePoint.y} r="22" fill="#DCFCE7" />
        <circle cx={conciergePoint.x} cy={conciergePoint.y} r="10" fill="#16A34A" />

        {/* Client (Manual Sync) */}
        {clientPoint && (
          <>
            <circle cx={clientPoint.x} cy={clientPoint.y} r="22" fill="#FEE2E2" />
            <circle cx={clientPoint.x} cy={clientPoint.y} r="10" fill="#EF4444" />
          </>
        )}
      </svg>

      <div
        className="absolute rounded-full bg-white px-4 py-2 text-[12px] font-bold text-[#0F172A] shadow-lg"
        style={{ left: `calc(${((conciergePoint.x / width) * 100).toFixed(2)}% - 52px)`, top: `calc(${((conciergePoint.y / height) * 100).toFixed(2)}% - 56px)` }}
      >
        {conciergeLabel}
      </div>

      <div
        className="absolute rounded-full bg-white px-4 py-2 text-[12px] font-bold text-[#0F172A] shadow-lg"
        style={{ left: `calc(${((destinationPoint.x / width) * 100).toFixed(2)}% + 12px)`, top: `calc(${((destinationPoint.y / height) * 100).toFixed(2)}% - 18px)` }}
      >
        {destination?.name || destination?.code || "Destination"}
      </div>

      {clientPoint && (
        <div
          className="absolute rounded-full bg-white px-4 py-2 text-[12px] font-bold text-[#0F172A] shadow-lg"
          style={{ left: `calc(${((clientPoint.x / width) * 100).toFixed(2)}% - 52px)`, top: `calc(${((clientPoint.y / height) * 100).toFixed(2)}% + 24px)` }}
        >
          Your Location
        </div>
      )}

      {tracking?.route?.durationText ? (
        <div className="absolute bottom-6 left-6 rounded-2xl bg-white px-5 py-3 shadow-lg">
          <span className="text-[13px] font-medium text-[#64748B]">ETA </span>
          <span className="text-[24px] font-bold text-[#001C34]">{tracking.route.durationText}</span>
        </div>
      ) : null}
    </div>
  );
}

const LIVE_STATUS_ORDER = ["ASSIGNED", "IN PROGRESS", "EN ROUTE", "ON SITE", "WITH CLIENT", "COMPLETED"];

function normalizeStatus(status) {
  if (!status) return "PENDING";
  const normalized = String(status).trim().replaceAll("_", " ").toUpperCase();
  const aliases = {
    DONE: "COMPLETED",
    "ON THE WAY": "EN ROUTE",
    "ON LOCATION": "ON SITE",
  };
  return aliases[normalized] || normalized;
}

function getEffectiveBookingStatus(booking, tracking) {
  return normalizeStatus(tracking?.dispatchStatus || booking?.status || booking?.bookingStatus || "PENDING");
}

function isCompletedStatus(status) {
  return status === "COMPLETED";
}

function isActiveServiceStatus(status) {
  return ["IN PROGRESS", "EN ROUTE", "ON SITE", "WITH CLIENT"].includes(status);
}

function isLiveTrackingStatus(status) {
  return ["ASSIGNED", "ACCEPTED", "EN ROUTE", "ON SITE", "IN PROGRESS", "WITH CLIENT", "COMPLETED"].includes(status);
}

function hasServiceStartedStatus(status) {
  return ["IN PROGRESS", "EN ROUTE", "ON SITE", "WITH CLIENT", "COMPLETED"].includes(status);
}

function canMarkConciergeSeenStatus(status) {
  return status === "WITH CLIENT";
}

function formatTimerDuration(ms) {
  const total = Math.max(0, Math.floor(Math.abs(ms) / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatCoordinate(value) {
  return typeof value === "number" ? value.toFixed(5) : "N/A";
}

function formatUpdatedAt(value) {
  if (!value) return "Awaiting concierge location";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Awaiting concierge location";
  return `Updated ${date.toLocaleString()}`;
}

function ConciergeAvatar({ src, name, className = "" }) {
  if (src) {
    return <img src={src} alt={name || "Concierge"} className={className} />;
  }

  return (
    <div className={`${className} flex items-center justify-center bg-[#F8FAFC] text-[#94A3B8]`}>
      <User size={28} />
    </div>
  );
}


export function BookingDetailsPage() {
  const { id } = useParams();
  const [view, setView] = useState("details"); // details, tracking
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [showLocationRequestModal, setShowLocationRequestModal] = useState(false);
  const [localLocationSharingEnabled, setLocalLocationSharingEnabled] = useState(true);
  const { start: startChat, isChartStartLoading } = useStartChat({ userDashboard: true });
  const [confirmConciergeSeen, { isLoading: isConfirmingConciergeSeen }] = useConfirmConciergeSeenMutation();

  // Fetch booking details from API
  const { data, isLoading, isError } = useGetDashboardBookingByIdQuery({ id });

  const booking = data?.data || null;
  const { data: trackingResponse, isLoading: isTrackingLoading } = useGetBookingTrackingQuery(
    { id: booking?._id },
    {
      skip: !booking?._id || !booking?.concierge?._id,
      pollingInterval: 15000,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    }
  );
  const tracking = trackingResponse?.data;
  const concierge = tracking?.concierge || booking?.concierge;
  const effectiveStatus = getEffectiveBookingStatus(booking, tracking);
  const hasServiceStarted = hasServiceStartedStatus(effectiveStatus);
  const canMarkConciergeSeen = canMarkConciergeSeenStatus(effectiveStatus);
  const canTrackLiveService = isLiveTrackingStatus(effectiveStatus);
  const hasLiveTracking = canTrackLiveService;
  const showTrackingMap = isActiveServiceStatus(effectiveStatus) || effectiveStatus === "COMPLETED";
  const hasConfirmedConciergeSeen = Boolean(booking?.assignment?.clientConfirmedAt);

  // Handle toggle location sharing
  const handleToggleLocation = async () => {
    if (!localLocationSharingEnabled) {
      setShowLocationRequestModal(true);
    } else {
      setLocalLocationSharingEnabled(false);
      fetch(`/api/v1/dev-relay/client_location_${id}`, { method: 'DELETE' }).catch(() => {});
      toast.success("Location sharing disabled (Local)");
    }
  };

  const handleAllowLocationShare = async () => {
    if (!id) return;
    setLocalLocationSharingEnabled(true);
    setShowLocationRequestModal(false);
    toast.success("Location sharing enabled (Local)");

    // Immediate first sync
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const data = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          timestamp: Date.now()
        };
        fetch(`/api/v1/dev-relay/client_location_${id}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        }).catch(() => {});
      }, null, { enableHighAccuracy: true });
    }
  };

  const handleMessageConcierge = async (concierge) => {
    if (!concierge?._id) {
      toast.error("Concierge chat is not available for this booking yet.");
      return;
    }

    try {
      await startChat({ targetUserId: concierge._id });
    } catch (err) {
      toast.error(err?.data?.message || err?.message || "Failed to open concierge chat.");
    }
  };

  const handleConfirmConciergeSeen = async () => {
    if (!booking?._id || hasConfirmedConciergeSeen) return;

    try {
      const response = await confirmConciergeSeen({ bookingId: booking._id }).unwrap();
      toast.success(response?.message || "Concierge marked as seen.");
    } catch (err) {
      toast.error(err?.data?.message || err?.message || "Failed to confirm concierge arrival.");
    }
  };

  const handleSupport = () => {
    if (openTidioChat()) return;
    toast.error("Support chat is still loading. Please try again.");
  };

  if (isLoading) {
    return (
      <RootContainer>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
            <p className="text-[14px] text-[#64748B] font-medium">Loading booking details...</p>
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
            <h3 className="text-[18px] font-bold text-[#0F172A] mb-2">Failed to load booking</h3>
            <p className="text-[14px] text-[#64748B] font-medium mb-6">Unable to fetch booking details. Please try again.</p>
            <Link to="/dashboard/booking">
              <Button className="bg-[#3B82F6] text-white px-6 py-3 rounded-full">
                Back to Bookings
              </Button>
            </Link>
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
            className="flex items-center gap-1.5 text-[13px] font-bold text-[#64748B] hover:text-[#0F172A] transition-colors"
          >
            <ChevronLeft size={16} />
            Back
          </button>
        ) : (
          <Link to="/dashboard/booking" className="flex items-center gap-1.5 text-[13px] font-bold text-[#64748B] hover:text-[#0F172A] transition-colors">
            <ChevronLeft size={16} />
            Back
          </Link>
        )}
        <div className="flex items-center gap-2">
          <span
            className={`text-[16px] font-bold transition-colors ${view === "tracking" ? "text-[#64748B] hover:text-[#0F172A] cursor-pointer" : "text-[#0F172A]"}`}
            onClick={() => setView("details")}
          >
            Booking
          </span>
          <ChevronRight size={16} className="text-[#CBD5E1]" />
          <span
            className={`text-[16px] font-medium transition-colors ${view === "tracking" ? "text-[#64748B] hover:text-[#3B82F6] cursor-pointer" : "text-[#3B82F6]"}`}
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
              <FlightDetails bookingId={booking._id} flight={booking.flight} />
              <PassengerInformation passenger={booking.passenger} />
              <DropOffCoordination coordination={booking.coordination} />
              <BillingInformation billing={booking.billing} bookingId={booking.bookingId || booking.id} />
            </>
          ) : (
            <TrackingView
              booking={booking}
              onMessageConcierge={handleMessageConcierge}
              isMessaging={isChartStartLoading}
              handleToggleLocation={handleToggleLocation}
              localLocationSharingEnabled={localLocationSharingEnabled}
              onSupport={handleSupport}
              showLocationRequestModal={showLocationRequestModal}
              handleAllowLocationShare={handleAllowLocationShare}
              setShowLocationRequestModal={setShowLocationRequestModal}
            />
          )}
        </div>

        {/* Right Sidebar - Only visible in details view */}
        {view === "details" && (
          <div className="w-full xl:w-[380px] flex flex-col gap-8">
            <ConciergeCard concierge={booking.concierge} onMessage={() => handleMessageConcierge(booking.concierge)} isMessaging={isChartStartLoading} />

            {booking.concierge.status !== "PENDING" && (
              <ServiceTimer booking={booking} statusOverride={effectiveStatus} />
            )}

            {canTrackLiveService && (
              <Button
                onPress={() => setView("tracking")}
                className={`w-full ${effectiveStatus === "COMPLETED" ? "bg-[#00C853]" : "bg-[#00A63E]"} hover:opacity-90 text-white rounded-full h-14 font-medium text-[14px] shadow-sm flex items-center justify-center gap-2 transition-all`}
              >
                <img src={tls} alt="Worldwide Greeter" />
                {effectiveStatus === "COMPLETED" ? "View Tracking Details" : "Track Live Service"}
              </Button>
            )}

            {effectiveStatus === "COMPLETED" && (
              <div className="bg-white p-6 rounded-[32px] border border-[#F1F5F9] shadow-sm">
                <h4 className="text-[16px] font-bold text-[#0F172A] mb-8 uppercase tracking-wider">Quick Actions</h4>
                <div className="flex flex-col gap-3">
                  <Button onClick={() => setShowRatingModal(true)} className="w-full h-12 bg-[#F1F5F9] text-[#0F172A] border border-[#E2E8F0] rounded-full flex items-center justify-center gap-2 text-[13px] font-medium transition-all">
                    <Star size={18} className="text-[#64748B]" />
                    Rate your Concierge
                  </Button>
                  <Button onClick={handleSupport} variant="flat" className="w-full h-12 bg-[#F1F5F9] text-[#0F172A] border border-[#E2E8F0] rounded-full flex items-center justify-center gap-2 text-[13px] font-medium transition-all">
                    <MessageCircle size={18} className="text-[#64748B]" />
                    Contact Support
                  </Button>
                </div>
              </div>
            )}

            {hasServiceStarted && effectiveStatus !== "COMPLETED" && (
              <InServiceActions
                canMarkConciergeSeen={canMarkConciergeSeen}
                hasConfirmedConciergeSeen={hasConfirmedConciergeSeen}
                isConfirmingConciergeSeen={isConfirmingConciergeSeen}
                onConfirmConciergeSeen={handleConfirmConciergeSeen}
                onSupport={handleSupport}
              />
            )}

            {!hasServiceStarted && <QuickActions bookingId={booking._id} onCancel={() => setShowCancelModal(true)} onEdit={() => setShowEditModal(true)} onSupport={handleSupport} />}

            <div className="bg-white p-6 rounded-[24px] border border-[#F1F5F9]">
              <h4 className="text-[12px] font-bold text-[#0F172A] mb-3 uppercase tracking-wider">Cancellation Policy</h4>
              <ul className="text-[12px] text-[#64748B] space-y-2 list-disc pl-4 font-medium">
                <li>Free cancellation: 24 hours before</li>
                <li>50% charge: Within 24 hours</li>
                <li>No refund: Within 6 hours</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showRatingModal && (
          <RatingModal bookingId={booking._id} onClose={() => setShowRatingModal(false)} />
        )}
        {showCancelModal && (
          <CancelBookingModal bookingId={booking._id} onClose={() => setShowCancelModal(false)} />
        )}
        {showEditModal && (
          <EditBookingModal bookingId={booking._id} booking={booking} onClose={() => setShowEditModal(false)} />
        )}
      </AnimatePresence>
    </RootContainer>
  );
}

// ------------------------- Sub-Components -------------------------

const PRIORITY_STYLES = {
  HIGH: "bg-[#FEE2E2] text-[#DC2626] border-[#FECACA]",
  MEDIUM: "bg-[#FFF7ED] text-[#EA580C] border-[#FED7AA]",
  LOW: "bg-[#F0FDF4] text-[#16A34A] border-[#BBF7D0]",
};

function getPriorityStyle(priority) {
  const key = String(priority || "").toUpperCase().split(" ")[0];
  return PRIORITY_STYLES[key] || "bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]";
}

function computePriority(booking) {
  if (booking.priority) return booking.priority;
  const dt = booking.flightDateTime || booking.flight?.dateTime;
  if (!dt) return null;
  const diffHours = (new Date(dt).getTime() - Date.now()) / (1000 * 60 * 60);
  if (diffHours <= 6) return "High";
  if (diffHours <= 24) return "Medium";
  return "Low";
}

function ServiceInformation({ booking }) {
  const priorityLabel = computePriority(booking) || "NORMAL";
  const displayStatus = normalizeStatus(booking.status);

  return (
    <div className="bg-white rounded-[32px] p-8 border border-[#E2E8F0] shadow-sm relative overflow-hidden">
      {/* Header Row */}
      <div className="flex justify-between items-center mb-6 pb-6 border-b border-[#F1F5F9]">
        <div className="flex items-center gap-3">
          <Briefcase size={24} className="text-[#0F172A]" />
          <h3 className="text-[16px] font-bold text-[#0F172A]">Service Information</h3>
        </div>
        <div className="flex items-center gap-3">
          <span className={`${displayStatus === "PENDING" ? "bg-[#FFF9F0] text-[#D97706] border-[#FFE7CC]" :
            displayStatus === "ASSIGNED" ? "bg-[#E6F4FF] text-[#0070F3] border-[#BAE0FF]" :
              displayStatus === "IN PROGRESS" ? "bg-[#F3E8FF] text-[#9333EA] border-[#E9D5FF]" :
                displayStatus === "EN ROUTE" ? "bg-[#E0F2FE] text-[#0284C7] border-[#BAE6FD]" :
                  ["ON SITE", "WITH CLIENT"].includes(displayStatus) ? "bg-[#F7FEE7] text-[#65A30D] border-[#D9F99D]" :
                    displayStatus === "COMPLETED" ? "bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]" :
                      "bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]"
            } px-4 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-2 border uppercase text-nowrap`}>
            {displayStatus}
            {displayStatus === "COMPLETED" ? <CheckCheck size={14} className="text-[#2E7D32]" /> : <Clock size={14} />}
          </span>
          <span className={`${getPriorityStyle(priorityLabel)} px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-tight border`}>
            {priorityLabel}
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
            {booking.assignmentDateTime?.split(' ')[0] || 'N/A'} {booking.assignmentDateTime?.split(' ')[1] || ''} {booking.assignmentDateTime?.split(' ')[2] || ''}
          </div>
          <div className="flex items-center gap-3 text-[14px] font-bold text-[#001C34]">
            <Clock size={18} className="text-[#94A3B8]" />
            {booking.assignmentDateTime?.split(' ')[3] || 'N/A'}
          </div>
        </div>
      </div>
    </div>
  );
}

function getFlightStatusColor(status) {
  const s = String(status || "").toUpperCase().trim();
  if (["ON TIME", "ON_TIME", "ONTIME", "ACTIVE", "SCHEDULED"].includes(s))
    return "bg-[#F0FDF4] text-[#16A34A] border-[#BBF7D0]";
  if (["EN ROUTE", "EN_ROUTE"].includes(s))
    return "bg-[#E0F2FE] text-[#0284C7] border-[#BAE6FD]";
  if (["DELAYED", "LATE"].includes(s))
    return "bg-[#FFF7ED] text-[#EA580C] border-[#FED7AA]";
  if (["BOARDING", "GATE_OPEN", "GATE OPEN"].includes(s))
    return "bg-[#E6F4FF] text-[#0070F3] border-[#BAE0FF]";
  if (["CANCELLED", "CANCELED", "SUSPENDED"].includes(s))
    return "bg-[#FEE2E2] text-[#DC2626] border-[#FECACA]";
  if (["LANDED", "ARRIVED", "COMPLETED"].includes(s))
    return "bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]";
  return "bg-[#E6F4FF] text-[#0070F3] border-[#BAE0FF]";
}

function FlightDetails({ bookingId, flight }) {
  const { data: flightStatusData, isLoading: isLoadingStatus } = useGetFlightStatusQuery(
    { id: bookingId },
    { skip: !bookingId, pollingInterval: 60000, refetchOnFocus: true, refetchOnReconnect: true }
  );

  const liveStatus = flightStatusData?.data?.status || flight.status || "N/A";
  const liveDeparture = flightStatusData?.data?.departure;
  const liveGate = liveDeparture?.gate || flight.gate || "N/A";
  const liveTerminal = liveDeparture?.terminal || flight.terminal || "N/A";
  const liveScheduled = liveDeparture?.scheduled || flight.scheduledDateTime || "N/A";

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
            <span className={`px-4 py-1 rounded-full text-[12px] font-bold uppercase border ${getFlightStatusColor(liveStatus)}`}>
              {isLoadingStatus ? "..." : liveStatus}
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
          <div className="text-[14px] font-bold text-[#001C34]">{liveGate}</div>
        </div>
        <div>
          <div className="text-[11px] text-[#6B7280] font-[400] uppercase tracking-wide mb-2">Terminal:</div>
          <div className="text-[14px] font-bold text-[#001C34]">{liveTerminal}</div>
        </div>
        <div className="md:text-right">
          <div className="text-[11px] text-[#6B7280] font-[400] uppercase tracking-wide mb-2">Scheduled Date & Time:</div>
          <div className="text-[14px] font-bold text-[#001C34]">{liveScheduled}</div>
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
            {passenger.avatar ? (
              <img
                src={passenger.avatar}
                alt={`${passenger.firstName || "Passenger"} ${passenger.lastName || ""}`.trim()}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-[#E2E8F0] text-[#475569] flex items-center justify-center text-[24px] font-bold">
                {passenger.firstName?.[0] || passenger.lastName?.[0] || "?"}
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
          Traveling with children: <span className="text-[#0F172A] font-bold">Yes</span>
        </div>
        <div className="text-[14px] text-[#64748B] font-medium md:text-right">
          Looking for a car seat for your kids: <span className="text-[#0F172A] font-bold">Yes</span>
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

function BillingInformation({ billing, bookingId }) {
  const packageLabel = billing.packagePrice > 0 ? "Platinum Service:" : "Package Price:";

  const handleDownloadReceipt = () => {
    if (billing.receiptUrl) {
      window.open(billing.receiptUrl, "_blank", "noopener,noreferrer");
      return;
    }
    const win = window.open("", "_blank", "width=520,height=720");
    if (!win) return;
    const doc = win.document;
    const style = doc.createElement("style");
    style.textContent = [
      "body{font-family:sans-serif;padding:32px;color:#001C34;max-width:480px;margin:0 auto}",
      "h2{margin:0 0 4px;font-size:20px}",
      ".sub{color:#6b7280;font-size:13px;margin-bottom:20px}",
      ".row{display:flex;justify-content:space-between;margin-bottom:10px;font-size:14px}",
      ".label{color:#6b7280}",
      ".divider{border:none;border-top:1px solid #e2e8f0;margin:14px 0}",
      ".total{font-weight:700;font-size:15px}",
      ".footer{color:#6b7280;font-size:12px;text-align:center;margin-top:24px;line-height:1.6}",
    ].join("");
    doc.head.appendChild(style);
    const addRow = (label, value, bold) => {
      const row = doc.createElement("div");
      row.className = "row" + (bold ? " total" : "");
      const l = doc.createElement("span");
      l.className = bold ? "" : "label";
      l.textContent = label;
      const v = doc.createElement("span");
      v.textContent = value;
      row.appendChild(l);
      row.appendChild(v);
      doc.body.appendChild(row);
    };
    const addDivider = () => {
      const hr = doc.createElement("hr");
      hr.className = "divider";
      doc.body.appendChild(hr);
    };
    const title = doc.createElement("h2");
    title.textContent = "Receipt";
    doc.body.appendChild(title);
    const sub = doc.createElement("p");
    sub.className = "sub";
    sub.textContent = `Booking ID: ${bookingId || "-"}`;
    doc.body.appendChild(sub);
    addDivider();
    addRow("Booking Date:", billing.bookingDate || "-");
    addRow("Transaction ID:", billing.transactionId || "-");
    addRow("Payment Status:", billing.paymentStatus || "-");
    addDivider();
    addRow("Service Amount:", `$${(billing.packagePrice || 0).toFixed(2)}`);
    addRow("Tax:", `$${(billing.tax || 0).toFixed(2)}`);
    addDivider();
    addRow("Total:", `$${(billing.total || 0).toFixed(2)}`, true);
    const footer = doc.createElement("p");
    footer.className = "footer";
    footer.textContent = "Thank you for choosing Worldwide Greeter! Questions? support@worldwidegreeter.com";
    doc.body.appendChild(footer);
    win.print();
  };

  return (
    <div className="bg-white rounded-[32px] p-8 border border-[#E2E8F0] shadow-sm">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#F1F5F9]">
        <div className="p-2.5 bg-[#F8FAFC] rounded-xl text-[#64748B] border border-[#E2E8F0]">
          <Calendar size={20} />
        </div>
        <h3 className="text-[16px] font-bold text-[#0F172A]">Billing Information</h3>
      </div>

      <div>
        <div className="space-y-3 mb-8">
          <h4 className="text-[12px] font-bold text-[#0F172A] uppercase tracking-wider">Service Package:</h4>
          <PriceRow label={packageLabel} value={billing.packagePrice} />
          <PriceRow label="Service Fee:" value={billing.serviceFee} />
          <PriceRow label="Traveler Calculation:" value={billing.travelCalculation} />
          <PriceRow label="Time Adjustment:" value={billing.timeAdjustment} />
          <PriceRow label="Airport Adjustment:" value={billing.airportAdjustment} />
        </div>

        {billing.addOns && billing.addOns.length > 0 && (
          <div className="space-y-3 mb-8 pt-6 border-t border-[#F1F5F9]">
            <h4 className="text-[12px] font-bold text-[#0F172A] uppercase tracking-wider">Add-Ons Service:</h4>
            {billing.addOns.map((addon, idx) => (
              <PriceRow key={idx} label={addon.label + ":"} value={addon.price} />
            ))}
          </div>
        )}

        <div className="space-y-3 mb-8 pt-6 border-t border-[#F1F5F9]">
          {billing.discount !== 0 && <PriceRow label="Discount:" value={billing.discount} negative />}
          <PriceRow label="Tax:" value={billing.tax} />
        </div>

        <div className="flex justify-between items-center pt-8 border-t border-[#F1F5F9] mb-8">
          <span className="text-[20px] font-bold text-[#0F172A]">Total Paid:</span>
          <span className="text-[28px] font-bold text-[#0F172A]">${billing.total.toFixed(2)}</span>
        </div>

        <div className="grid grid-cols-1 gap-y-3 gap-x-12 mb-6 text-[13px] pt-6 border-t border-[#F1F5F9]">
          <div className="flex flex-col gap-1">
            <span className="text-[#64748B] font-medium">Transaction ID:</span>
            <span className="text-[#0F172A] font-bold uppercase">{billing.transactionId}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[#64748B] font-medium">Booking ID:</span>
            <span className="text-[#3B82F6] font-bold">{bookingId}</span>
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

        <button
          onClick={handleDownloadReceipt}
          className="w-full h-14 rounded-full font-medium flex items-center justify-center gap-3 transition-colors border bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#344256] border-[#E2E8F0]"
        >
          <Download size={20} />
          Download Receipt
        </button>
      </div>
    </div>
  );
}

function ConciergeCard({ concierge, onMessage, isMessaging = false }) {
  const dispatch = useDispatch();

  const handleCall = () => {
    if (!concierge?._id) return;
    startCall(dispatch, concierge);
  };

  if (concierge.status === "PENDING") {
    return (
      <div className="bg-white p-6 rounded-[32px] border border-[#E2E8F0] shadow-sm">
        <h4 className="text-[18px] font-bold text-[#0F172A] mb-6 pb-4 border-b border-[#F1F5F9]">Your Concierge</h4>
        <div className="bg-[#FFF9ED] p-6 rounded-[24px] border border-[#FFEBC2] flex flex-col gap-3">
          <div className="flex items-center gap-2.5 text-[#B47E33]">
            <Info size={22} />
            <span className="text-[18px] font-bold">Pending Assignment</span>
          </div>
          <p className="text-[14px] text-[#B47E33]/90 font-medium leading-relaxed pr-4">
            A concierge will be designated for you within the next 24 hours.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-[32px] border border-[#E2E8F0] shadow-sm">
      <h4 className="text-[18px] font-bold text-[#0F172A] mb-6 pb-4 border-b border-[#F1F5F9]">Your Concierge</h4>

      <div className="flex items-start gap-4 mb-8">
        <div className="relative">
          <div className="size-20 rounded-full border-[3px] border-[#DCFCE7] p-1 bg-white">
            <ConciergeAvatar src={concierge.avatar} name={concierge.name} className="w-full h-full rounded-full object-cover" />
          </div>
          <div className="absolute bottom-1 right-1 size-4 bg-[#10B981] rounded-full border-2 border-white shadow-sm" />
        </div>
        <div className="flex-1 pt-1">
          <h5 className="text-[18px] font-bold text-[#0F172A] mb-1">{concierge.name}</h5>
          <div className="flex items-center gap-1.5 text-[14px] font-medium text-[#64748B] mb-1">
            <Star size={16} className="text-[#F59E0B] fill-[#F59E0B]" />
            {concierge.rating} Rating
          </div>
          <div className="text-[15px] text-[#001C34] mb-1 font-medium">{concierge.email}</div>
          <div className="flex items-center gap-1 text-[13px] text-[#64748B] font-medium">
            <Phone size={14} className="text-[#94A3B8]" />
            Phone: {concierge.phone}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Button
          onPress={handleCall}
          isDisabled={!concierge?._id}
          className="w-full h-14 bg-[#001C34] text-white rounded-full font-medium flex items-center justify-center gap-2"
        >
          <PhoneCall size={20} />
          Call Concierge
        </Button>
        <Button
          onPress={onMessage}
          isDisabled={!concierge?._id || isMessaging}
          variant="flat"
          className="w-full h-14 bg-[#F8FAFC] text-[#001C34] border border-[#E2E8F0] rounded-full font-medium flex items-center justify-center gap-2 transition-colors hover:bg-white"
        >
          <MessageCircle size={20} />
          {isMessaging ? "Opening Chat..." : "Message Concierge"}
        </Button>
      </div>
    </div>
  );
}

function ServiceTimer({ booking, statusOverride, large = false }) {
  const [currentTime, setCurrentTime] = useState(Date.now());

  const effectiveStatus = normalizeStatus(statusOverride || booking?.status || booking?.bookingStatus);
  const isConcluded = isCompletedStatus(effectiveStatus);
  const isDuration = isActiveServiceStatus(effectiveStatus);
  const countdownStart = booking?.assignment?.acceptedAt || booking?.assignment?.assignedAt || booking?.createdAt;
  const completedDurationMs = Number.isFinite(booking?.assignment?.serviceDurationSeconds) ? booking.assignment.serviceDurationSeconds * 1000 : null;

  useEffect(() => {
    if (isConcluded) return;
    const interval = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [isConcluded]);

  const getTimeDisplay = () => {
    if (isConcluded && completedDurationMs !== null) {
      return formatTimerDuration(completedDurationMs);
    }
    if (isConcluded && booking.assignment?.completedAt && booking.assignment?.startedAt) {
      return formatTimerDuration(new Date(booking.assignment.completedAt) - new Date(booking.assignment.startedAt));
    }
    if (isDuration && !booking.assignment?.startedAt) return "00:00:00";
    if (isDuration && booking.assignment?.startedAt) {
      return formatTimerDuration(currentTime - new Date(booking.assignment.startedAt));
    }
    if (booking.flightDateTime) {
      const remaining = new Date(booking.flightDateTime) - currentTime;
      return remaining > 0 ? formatTimerDuration(remaining) : "00:00:00";
    }
    return "00:00:00";
  };

  const getProgress = () => {
    if (isConcluded) return 100;

    if (isDuration && booking.assignment?.startedAt && booking.flightDateTime) {
      const total = new Date(booking.flightDateTime) - new Date(booking.assignment.startedAt);
      const elapsed = currentTime - new Date(booking.assignment.startedAt);
      if (total <= 0) return 100;
      return Math.min(100, Math.max(0, (elapsed / total) * 100));
    }

    if (!isDuration && countdownStart && booking.flightDateTime) {
      const total = new Date(booking.flightDateTime) - new Date(countdownStart);
      const elapsed = currentTime - new Date(countdownStart);
      if (total <= 0) return 100;
      return Math.min(100, Math.max(0, (elapsed / total) * 100));
    }

    return 0;
  };

  const getDescription = () => {
    if (isConcluded) return "Your booking has concluded and is marked as complete. Total service duration shown above.";
    if (isDuration) return "Your concierge has begun the assignment. Timer shows elapsed service time.";
    return "Countdown to your scheduled flight time.";
  };

  return (
    <div className={`${isConcluded ? "bg-[#00101A]" : isDuration ? "bg-[#4CAF50]" : "bg-[#3B82F6]"} p-8 rounded-[32px] text-white shadow-lg overflow-hidden relative transition-colors duration-500`}>
      <div className="relative z-10">
        <div className={`flex justify-between items-center ${large ? "mb-6" : "mb-4"}`}>
          <div className="flex items-center gap-2">
            <Clock size={large ? 24 : 20} />
            <span className={`${large ? "text-[16px] uppercase tracking-wider" : "text-[12px]"} font-medium`}>
              {isConcluded || isDuration ? "Duration of Service Usage" : "Time to Service"}
            </span>
          </div>
          {isConcluded && <CheckCheck size={large ? 28 : 20} className="text-[#00C853]" />}
        </div>
        <div className={`${large ? "text-[56px] tracking-tighter mb-10" : "text-[32px] mb-6"} font-black leading-none`}>{getTimeDisplay()}</div>
        <div className={`${large ? "h-4 mb-8" : "h-2 mb-4"} ${isConcluded ? "bg-[#E9FFEA44]" : "bg-[#E9FFEA99]"} rounded-full overflow-hidden`}>
          <div
            className={`h-full ${isConcluded ? "bg-[#999999]" : "bg-[#193E55]"} rounded-full transition-all duration-1000`}
            style={{ width: `${getProgress()}%` }}
          />
        </div>
        <p className={`${large ? "text-[14px] leading-relaxed" : "text-[12px]"} font-medium ${isConcluded ? "text-white/60" : "text-white/80"}`}>{getDescription()}</p>
      </div>
      {!isConcluded && (
        <div className={`absolute ${large ? "top-10 right-10" : "top-0 right-0 p-4"}`}>
          <div className={`${large ? "size-4" : "size-3"} bg-white/40 rounded-full animate-ping`} />
        </div>
      )}
    </div>
  );
}

function TrackingView({ booking, onMessageConcierge, isMessaging = false, handleToggleLocation, localLocationSharingEnabled: locationSharingEnabled, onSupport, showLocationRequestModal, handleAllowLocationShare, setShowLocationRequestModal }) {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [showTooltip, setShowTooltip] = useState(false);
  const [showNameTag, setShowNameTag] = useState(false);
  const [localConciergeLocation, setLocalConciergeLocation] = useState(null);
  const [localClientLocation, setLocalClientLocation] = useState(() => {
    try {
      const saved = localStorage.getItem(`client_location_${id}`);
      return saved ? JSON.parse(saved) : null;
    } catch (e) { return null; }
  });

  const handleCallConcierge = () => {
    if (!booking.concierge?._id) return;
    startCall(dispatch, booking.concierge);
  };
  const { data: trackingResponse, isFetching: isTrackingLoading } = useGetBookingTrackingQuery(
    { id: booking._id },
    {
      skip: !booking?._id || !isLiveTrackingStatus(booking?.status),
      pollingInterval: 15000,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    }
  );

  const tracking = trackingResponse?.data;

  // Relay sync removed as per user request

  useEffect(() => {
    if (!locationSharingEnabled || !id || typeof navigator === "undefined" || !navigator.geolocation) {
      return;
    }
    const sync = setInterval(() => {
      navigator.geolocation.getCurrentPosition((pos) => {
        const data = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          timestamp: Date.now()
        };
        setLocalClientLocation(data);
        localStorage.setItem(`client_location_${id}`, JSON.stringify(data));
      }, null, { enableHighAccuracy: true });
    }, 8000);
    return () => clearInterval(sync);
  }, [id, locationSharingEnabled]);

  const effectiveStatus = getEffectiveBookingStatus(booking, tracking);
  const concierge = tracking?.concierge || booking.concierge;

  const mergedTracking = useMemo(() => {
    if (!tracking && !localConciergeLocation) return null;
    return {
      ...tracking,
      conciergeLocation: localConciergeLocation || tracking?.conciergeLocation || tracking?.currentLocation
    };
  }, [tracking, localConciergeLocation]);

  const hasLiveTracking = Boolean(mergedTracking?.conciergeLocation || mergedTracking?.route || mergedTracking?.destination);
  const currentStatusIndex = LIVE_STATUS_ORDER.indexOf(effectiveStatus);
  const hasValidMapData = mergedTracking?.conciergeLocation?.latitude && mergedTracking?.destination?.latitude;
  const showTrackingMap = ["IN PROGRESS", "ON SITE", "WITH CLIENT", "COMPLETED"].includes(effectiveStatus) || hasValidMapData;

  return (
    <div className="flex flex-col gap-8">
      {/* Concierge Bar */}
      <div className="bg-white p-8 rounded-[40px] border border-[#E2E8F0] shadow-sm relative">
        {/* Header Row with separator line */}
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-[24px] font-bold text-[#001C34]">Your Concierge</h4>
          <div className="flex items-center gap-2 bg-[#E6F4EA] text-[#1E8E3E] px-3 py-1 rounded-full text-[12px] font-bold">
            <div className="size-2 bg-[#1E8E3E] rounded-full animate-pulse" />
            Live
          </div>
        </div>
        <div className="h-[1px] bg-[#F1F5F9] w-full mb-8" />

        {/* Concierge Info Row */}
        <div className="flex items-center gap-6 mb-10">
          <div className="relative">
            <div className="size-20 rounded-full border-[3px] border-[#DCFCE7] p-1 bg-white shadow-sm">
              <ConciergeAvatar src={concierge?.avatar} name={concierge?.name} className="w-full h-full rounded-full object-cover" />
            </div>
            <div className="absolute bottom-1 right-1 size-4 bg-[#10B981] rounded-full border-2 border-white shadow-sm" />
          </div>
          <div>
            <div className="text-[22px] font-bold text-[#001C34] mb-1">{concierge?.name || "Concierge Assigned"}</div>
            <div className="flex items-center gap-1.5 text-[15px] font-medium text-[#64748B] mb-3">
              <Star size={18} className="text-[#F59E0B] fill-[#F59E0B]" />
              {booking.concierge?.rating || 0} Rating
            </div>
            {effectiveStatus === "COMPLETED" ? (
              <div className="bg-[#E6F4EA] text-[#1E8E3E] px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider inline-block border border-[#C2E7CB]">
                COMPLETED <span className="ml-1 text-[10px]">✓✓</span>
              </div>
            ) : effectiveStatus === "IN PROGRESS" ? (
              <div className="bg-[#F3E8FF] text-[#9333EA] px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider inline-block border border-[#E9D5FF]">
                {effectiveStatus}
              </div>
            ) : effectiveStatus === "EN ROUTE" ? (
              <div className="bg-[#E0F2FE] text-[#0284C7] px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider inline-block border border-[#BAE6FD]">
                {effectiveStatus}
              </div>
            ) : ["ON SITE", "WITH CLIENT"].includes(effectiveStatus) ? (
              <div className="bg-[#F7FEE7] text-[#65A30D] px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider inline-block border border-[#D9F99D]">
                {effectiveStatus}
              </div>
            ) : (
              <div className="bg-[#E6F4FF] text-[#0070F3] px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider inline-block border border-[#BAE0FF]">
                {effectiveStatus}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons Row */}
        <div className="flex flex-col md:flex-row items-center gap-4">
          <Button
            onClick={handleCallConcierge}
            isDisabled={!booking.concierge?._id}
            className="h-14 px-10 bg-[#001C34] disabled:opacity-50 text-white rounded-full font-[500] flex items-center justify-center gap-3 flex-1 w-full md:w-auto"
          >
            <PhoneCall size={20} /> Call Concierge
          </Button>
          <Button
            onPress={() => onMessageConcierge?.(concierge)}
            isDisabled={!concierge?._id || isMessaging}
            variant="flat"
            className="h-14 px-10 bg-[#F1F5F9] text-[#001C34] border border-[#E2E8F0] rounded-full font-[500] flex items-center justify-center gap-3 flex-1 w-full md:w-auto transition-colors hover:bg-[#E2E8F0]"
          >
            <MessageCircle size={20} /> {isMessaging ? "Opening Chat..." : "Message Concierge"}
          </Button>
          <Button
            onPress={onSupport}
            variant="flat"
            className="h-14 px-10 bg-[#F1F5F9] text-[#001C34] border border-[#E2E8F0] rounded-full font-[500] flex items-center justify-center gap-3 flex-1 w-full md:w-auto transition-colors hover:bg-[#E2E8F0]"
          >
            <Info size={20} /> Support
          </Button>
        </div>
      </div>

      {/* Duration of Service / Time to Service Card */}
      <ServiceTimer booking={booking} statusOverride={effectiveStatus} large />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Service Status Tracker */}
        <div className="relative lg:col-span-2 bg-white rounded-[40px] p-6 border border-[#E2E8F0] shadow-sm">
          <h4 className="text-[16px] font-bold text-[#001C34] mb-3">Service Status</h4>
          <div className="h-[1px] bg-[#F1F5F9] w-full mb-8" />

          <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1">
            <StatusPill label="ASSIGNED" active={effectiveStatus === "ASSIGNED"} completed={currentStatusIndex > 0 || effectiveStatus === "ASSIGNED"} />
            <span className="text-[#42A5F5] font-black text-[20px] leading-none select-none px-0.5">·</span>
            <StatusPill label="IN PROGRESS" active={effectiveStatus === "IN PROGRESS"} completed={currentStatusIndex > 1 || effectiveStatus === "IN PROGRESS"} />
            <span className="text-[#42A5F5] font-black text-[20px] leading-none select-none px-0.5">·</span>
            <StatusPill label="EN ROUTE" active={effectiveStatus === "EN ROUTE"} completed={currentStatusIndex > 2 || effectiveStatus === "EN ROUTE"} />
            <span className="text-[#42A5F5] font-black text-[20px] leading-none select-none px-0.5">·</span>
            <StatusPill label="ON SITE" active={effectiveStatus === "ON SITE"} completed={currentStatusIndex > 3 || effectiveStatus === "ON SITE"} />
            <span className="text-[#42A5F5] font-black text-[20px] leading-none select-none px-0.5">·</span>
            <StatusPill label="WITH CLIENT" active={effectiveStatus === "WITH CLIENT"} completed={currentStatusIndex > 4 || effectiveStatus === "WITH CLIENT"} />
            <span className="text-[#42A5F5] font-black text-[20px] leading-none select-none px-0.5">·</span>
            <StatusPill label="COMPLETED" active={effectiveStatus === "COMPLETED"} completed={effectiveStatus === "COMPLETED"} />
          </div>

          <div className="h-[1px] bg-[#F1F5F9] w-full my-6" />

          <div className="mb-6 flex items-center gap-3">
            <span className="text-[14px] text-[#94A3B8] font-medium tracking-wider text-nowrap">Current Status:</span>
            {effectiveStatus === "COMPLETED" ? (
              <span className="bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] px-5 py-2 rounded-full text-[12px] font-bold shadow-sm flex items-center gap-2">
                Completed <CheckCheck size={14} />
              </span>
            ) : effectiveStatus === "IN PROGRESS" ? (
              <span className="bg-[#F3E8FF] text-[#9333EA] border border-[#E9D5FF] px-5 py-2 rounded-full text-[12px] font-bold shadow-sm uppercase">
                {effectiveStatus}
              </span>
            ) : effectiveStatus === "EN ROUTE" ? (
              <span className="bg-[#E0F2FE] text-[#0284C7] border border-[#BAE6FD] px-5 py-2 rounded-full text-[12px] font-bold shadow-sm uppercase">
                {effectiveStatus}
              </span>
            ) : ["ON SITE", "WITH CLIENT"].includes(effectiveStatus) ? (
              <span className="bg-[#F7FEE7] text-[#65A30D] border border-[#D9F99D] px-5 py-2 rounded-full text-[12px] font-bold shadow-sm uppercase">
                {effectiveStatus}
              </span>
            ) : effectiveStatus === "ASSIGNED" ? (
              <span className="bg-[#E6F4FF] text-[#0070F3] border border-[#BAE0FF] px-5 py-2 rounded-full text-[12px] font-bold shadow-sm uppercase">
                {effectiveStatus}
              </span>
            ) : (
              <span className="bg-white text-[#64748B] border border-[#E2E8F0] px-4 py-1.5 rounded-full text-[12px] font-medium shadow-sm uppercase">
                {effectiveStatus}
              </span>
            )}
          </div>

          {effectiveStatus === "COMPLETED" && (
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
                <div className="text-[15px] font-bold text-[#001C34] mb-0.5">{booking.pickupLocation || booking.flight?.gate || "To be confirmed"}</div>
                <p className="text-[11px] text-[#94A3B8] font-medium leading-relaxed">Your concierge will meet you at the pickup point on this booking.</p>
              </div>
            </div>

            <div className="flex gap-6 relative z-10">
              <div className="size-8 bg-[#ECFDF5] rounded-full flex items-center justify-center text-[#10B981] border-2 border-white shadow-md">
                <MapPin size={16} />
              </div>
              <div>
                <div className="text-[11px] text-[#94A3B8] font-bold uppercase mb-1">Drop-off Location</div>
                <div className="text-[15px] font-bold text-[#001C34] mb-0.5">{booking.dropOffLocation || tracking?.destination?.name || tracking?.destination?.code || "To be confirmed"}</div>
                <p className="text-[11px] text-[#94A3B8] font-medium leading-relaxed">Final destination for this service.</p>
              </div>
            </div>
          </div>

          <p className="mt-12 text-[11px] font-[400] text-[#A2793C] text-center leading-relaxed">
            {effectiveStatus === "ON SITE" || effectiveStatus === "WITH CLIENT"
              ? "Your concierge should now be at the agreed meeting point."
              : "Your concierge will use this booking information to find you quickly."}
          </p>
        </div>
      </div>

      {/* Live Location Map Area */}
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
                        Live location sharing allows both you and your concierge to see real-time location updates. Toggle this feature <span className="text-[#1A1A1A] font-bold">"ON"</span> to track your concierge's location.
                      </p>
                    </div>
                    {/* Tooltip pointer */}
                    <div className="absolute -bottom-1.5 right-6 size-3 bg-white border-r border-b border-[#F1F5F9] rotate-45" />
                  </div>
                </div>
              )}
            </div>
            {hasLiveTracking ? (
              <div
                onClick={handleToggleLocation}
                className={cn(
                  "flex items-center p-1 rounded-full gap-2 cursor-pointer border shadow-sm transition-all",
                  locationSharingEnabled
                    ? "bg-[#E6F4EA] border-[#C2E7CB] hover:bg-[#D1E7DD]"
                    : "bg-[#F1F5F9] border-[#E2E8F0] hover:bg-[#E2E8F0]"
                )}
              >
                {locationSharingEnabled ? (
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
            ) : (
              <div className="bg-[#F1F5F9] flex items-center p-1 rounded-full gap-2 cursor-not-allowed border border-[#E2E8F0] shadow-sm opacity-50">
                <div className="bg-[#999999] size-5 rounded-full shadow-md" />
                <span className="text-[10px] font-bold text-[#64748B] pr-3">Off</span>
              </div>
            )}
          </div>
        </div>
        <div className="h-[1px] bg-[#F1F5F9] w-full mb-10" />

        <AnimatePresence>
          {showLocationRequestModal && (
            <LocationPermissionModal
              isOpen={showLocationRequestModal}
              onAllow={handleAllowLocationShare}
              onCancel={() => setShowLocationRequestModal(false)}
            />
          )}
        </AnimatePresence>

        <div className={`flex-1 flex flex-col items-center justify-center ${showTrackingMap ? "p-0 -mx-8 -mb-8 overflow-hidden rounded-b-[40px]" : ""}`}>
          {showTrackingMap ? (
            <div className="h-full w-full">
              <RouteMap
                tracking={mergedTracking}
                bookingStatus={effectiveStatus}
                clientLocation={localClientLocation}
              />
            </div>
          ) : hasLiveTracking ? (
            <div className="w-full grid grid-cols-1 xl:grid-cols-3 gap-4">
              <div className="rounded-[28px] border border-[#E2E8F0] bg-[#F8FAFC] p-6">
                <div className="text-[11px] font-bold text-[#64748B] uppercase tracking-wide mb-2">Concierge Position</div>
                <div className="text-[15px] font-bold text-[#001C34] mb-1">
                  {formatCoordinate(tracking?.conciergeLocation?.latitude)}, {formatCoordinate(tracking?.conciergeLocation?.longitude)}
                </div>
                <p className="text-[12px] text-[#64748B]">{formatUpdatedAt(tracking?.conciergeLocation?.updatedAt)}</p>
              </div>

              <div className="rounded-[28px] border border-[#E2E8F0] bg-[#F8FAFC] p-6">
                <div className="text-[11px] font-bold text-[#64748B] uppercase tracking-wide mb-2">Destination</div>
                <div className="text-[15px] font-bold text-[#001C34] mb-1">
                  {tracking?.destination?.name || tracking?.destination?.code || booking.dropOffLocation || "Destination unavailable"}
                </div>
                <p className="text-[12px] text-[#64748B]">
                  {formatCoordinate(tracking?.destination?.latitude)}, {formatCoordinate(tracking?.destination?.longitude)}
                </p>
              </div>

              <div className="rounded-[28px] border border-[#E2E8F0] bg-[#F8FAFC] p-6">
                <div className="text-[11px] font-bold text-[#64748B] uppercase tracking-wide mb-2">Route Snapshot</div>
                <div className="text-[15px] font-bold text-[#001C34] mb-1">
                  {tracking?.route?.durationText || "ETA unavailable"}
                </div>
                <p className="text-[12px] text-[#64748B]">
                  {tracking?.route?.distanceKm ? `${tracking.route.distanceKm} km remaining` : "Distance unavailable"}
                </p>
              </div>

              <div className="xl:col-span-3 rounded-[28px] border border-[#E2E8F0] bg-white p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <div className="text-[11px] font-bold text-[#64748B] uppercase tracking-wide mb-2">Live Tracking Feed</div>
                    <div className="text-[16px] font-bold text-[#001C34]">
                      {tracking?.route?.durationText
                        ? `${concierge?.name || "Your concierge"} is ${tracking.route.durationText.toLowerCase()} from the destination.`
                        : `${concierge?.name || "Your concierge"} has reported a live location.`}
                    </div>
                  </div>
                  <div className="text-[12px] text-[#64748B]">
                    {isTrackingLoading ? "Refreshing live data..." : "Auto-refreshing every 15 seconds"}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <MapPin size={64} className="text-[#6B7280]" />
              </div>
              <h3 className="text-[18px] font-bold text-[#001C34] mb-3">Live location is not available yet</h3>
              <p className="text-[14px] text-[#64748B] font-medium text-center max-w-md leading-relaxed">
                The tracking API is connected, but this booking has not received a concierge location update yet.
              </p>
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showNameTag && (
          <NameTagModal
            name={concierge?.name || booking.concierge?.name || "Worldwide Greeter"}
            onClose={() => setShowNameTag(false)}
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
          Turning this on helps the concierge track your location and streamline the meeting process. Your location will be updated in real-time.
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
        case "IN PROGRESS": return "bg-[#3B82F6] text-white border-[#3B82F6]";
        case "WITH CLIENT": return "bg-[#3B82F6] text-white border-[#3B82F6]";
        case "WITH YOU": return "bg-[#3B82F6] text-white border-[#3B82F6]";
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

const USER_ISSUE_CATEGORIES = ["Service Quality", "Concierge Issue", "Safety Concern", "Billing Issue", "Other"];

function QuickActions({ bookingId, onCancel, onEdit, onSupport }) {
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [category, setCategory] = useState(USER_ISSUE_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [reportIssue, { isLoading: isReporting }] = useReportIssueMutation();

  const handleReport = async () => {
    if (!description.trim()) return;
    try {
      const res = await reportIssue({ bookingId, category, description }).unwrap();
      toast.success(res?.message || "Issue reported successfully!");
      setDescription("");
      setCategory(USER_ISSUE_CATEGORIES[0]);
      setIsReportOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to report issue.");
    }
  };

  return (
    <>
      <div className="bg-white p-6 rounded-[32px] border border-[#F1F5F9] shadow-sm">
        <h4 className="text-[16px] font-bold text-[#0F172A] mb-8">Quick Actions</h4>
        <div className="flex flex-col gap-3">
          <ActionButton label="Modify Booking" icon={Edit2} onClick={onEdit} />
          <ActionButton label="Contact Support" icon={MessageCircle} onClick={onSupport} />
          <ActionButton label="Report an Issue" icon={AlertCircle} onClick={() => setIsReportOpen(true)} />
          <ActionButton onClick={onCancel} label="Cancel Booking" icon={XCircle} danger />
        </div>
      </div>

      {isReportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-[24px] p-6 w-full max-w-md shadow-xl">
            <h3 className="text-[16px] font-bold text-[#0F172A] mb-1">Report an Issue</h3>
            <p className="text-[13px] text-[#64748B] mb-4">Our team will review and follow up with you.</p>

            <div className="space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#344256] mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full h-11 px-4 border border-[#E4E4E7] rounded-[12px] text-[14px] text-[#001C34] bg-white focus:outline-none focus:ring-2 focus:ring-[#001C34]"
                >
                  {USER_ISSUE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#344256] mb-1.5">Description</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Describe the issue..."
                  rows={4}
                  className="w-full px-4 py-3 border border-[#E4E4E7] rounded-[12px] text-[14px] text-[#001C34] bg-white resize-none focus:outline-none focus:ring-2 focus:ring-[#001C34]"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setIsReportOpen(false)}
                className="flex-1 h-11 rounded-full bg-[#F1F5F9] text-[#344256] font-medium text-[14px]"
              >
                Cancel
              </button>
              <button
                onClick={handleReport}
                disabled={!description.trim() || isReporting}
                className="flex-1 h-11 rounded-full bg-[#001C34] text-white font-medium text-[14px] disabled:opacity-50"
              >
                {isReporting ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function InServiceActions({ canMarkConciergeSeen, hasConfirmedConciergeSeen, isConfirmingConciergeSeen, onConfirmConciergeSeen, onSupport }) {
  return (
    <div className="bg-white p-6 rounded-[32px] border border-[#F1F5F9] shadow-sm">
      <h4 className="text-[16px] font-bold text-[#0F172A] mb-8">Quick Actions</h4>
      <div className="flex flex-col gap-3">
        <Button
          onPress={onConfirmConciergeSeen}
          isDisabled={!canMarkConciergeSeen || hasConfirmedConciergeSeen || isConfirmingConciergeSeen}
          className="w-full h-12 bg-[#001C34] text-white rounded-full flex items-center justify-center gap-2 text-[13px] font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {hasConfirmedConciergeSeen ? "Concierge Confirmed" : isConfirmingConciergeSeen ? "Confirming..." : "Mark as concierge seen"}
        </Button>
        <Button
          onPress={onSupport}
          variant="flat"
          className="w-full h-12 bg-[#F8FAFC] text-[#0F172A] hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-full flex items-center justify-center gap-2 text-[13px] font-medium transition-all"
        >
          Contact Support
        </Button>
      </div>
    </div>
  );
}

function ActionButton({ label, icon: Icon, danger, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full h-12 rounded-full flex items-center justify-center gap-2 text-[13px] font-medium transition-all ${danger ? "bg-[#FFF1F0] text-[#F5222D] hover:bg-[#FEE2E2] border border-[#FFE2E2]" : "bg-[#F8FAFC] text-[#0F172A] hover:bg-[#F1F5F9] border border-[#E2E8F0]"
        }`}>
      <Icon size={18} />
      {label}
    </button>
  );
}

function InfoItem({ label, value, icon: Icon, icon2: Icon2, highlight }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] text-[#64748B] font-bold uppercase tracking-wide">{label}</span>
      <div className={`flex items-center gap-2 text-[14px] font-bold ${highlight ? "text-[#3B82F6]" : "text-[#1A1A1A]"}`}>
        {Icon && <Icon size={18} className="text-[#64748B]" />}
        {value}
        {Icon2 && <Icon2 size={18} className="text-[#64748B] ml-2" />}
      </div>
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

function RatingModal({ bookingId, onClose }) {
  const [rateBooking, { isLoading }] = useRateBookingMutation();
  const [rating, setRating] = useState(0);
  const [recommendation, setRecommendation] = useState("");

  const handleSubmit = async () => {
    if (!bookingId) {
      toast.error("Booking not found for rating.");
      return;
    }
    if (rating < 1) {
      toast.error("Please select a rating before submitting.");
      return;
    }

    try {
      const response = await rateBooking({ id: bookingId, rating, recommendation }).unwrap();
      toast.success(response?.message || "Concierge rated successfully.");
      onClose();
    } catch (err) {
      toast.error(err?.data?.message || err?.message || "Failed to submit rating.");
    }
  };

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
                {[1, 2, 3, 4, 5].map((starValue) => (
                  <button key={starValue} type="button" onClick={() => setRating(starValue)} className="transition-transform hover:scale-105">
                    <Star size={20} className={starValue <= rating ? "text-[#F59E0B] fill-[#F59E0B]" : "text-[#E2E8F0]"} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-[15px] md:text-[16px] font-[500] text-[#344256]">Recommendations</h3>
            <textarea
              value={recommendation}
              onChange={(e) => setRecommendation(e.target.value)}
              placeholder="Write your message here"
              className="w-full bg-white border border-[#E2E8F0] rounded-[12px] p-4 text-[14px] min-h-[120px] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10 transition-all placeholder:text-[#94A3B8]"
            />
          </div>

          <div className="grid grid-cols-2 gap-6 pt-4">
            <button
              onClick={onClose}
              className="h-10 md:h-12 rounded-full border border-[#E2E8F0] text-[#0F172A] font-[500] text-[15px] md:text-[16px] hover:bg-[#F8FAFC] transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="h-10 md:h-12 rounded-full bg-[#001C34] text-white font-[500] text-[15px] md:text-[16px] hover:opacity-90 transition-all"
            >
              {isLoading ? "Sending..." : "Send"}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function CancelBookingModal({ bookingId, onClose }) {
  const [reason, setReason] = useState("");
  const [requestCancellation, { isLoading }] = useRequestCancellationMutation();

  const handleSubmit = async () => {
    try {
      // API endpoint: POST /v1/booking/{id}/cancellation/request
      // No request body needed - only the booking ID in the URL
      // Response: { status, message, data: { _id, cancellation, subStatus } }
      const response = await requestCancellation({
        id: bookingId,
      }).unwrap();

      // Use the message from the API response
      toast.success(response?.message || "Cancellation request submitted successfully!");
      onClose();
    } catch (err) {
      console.error("Failed to submit cancellation request:", err);
      toast.error(err?.data?.message || "Failed to submit cancellation request. Please try again.");
    }
  };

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
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Write your message here"
              className="w-full bg-white border border-[#E2E8F0] rounded-[12px] p-4 text-[14px] min-h-[120px] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10 transition-all placeholder:text-[#94A3B8]"
              disabled={isLoading}
            />
          </div>

          <div className="grid grid-cols-2 gap-6 pt-4">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="h-10 md:h-12 rounded-full border border-[#E2E8F0] text-[#0F172A] font-[500] text-[15px] md:text-[16px] hover:bg-[#F8FAFC] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              No, Keep my Booking
            </button>
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="h-10 md:h-12 rounded-full bg-[#D11010] text-white font-[500] text-[15px] md:text-[16px] hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Processing...
                </>
              ) : (
                "Yes, Cancel my Booking"
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function EditBookingModal({ bookingId, booking, onClose }) {
  // Convert ISO datetime to datetime-local format for input (YYYY-MM-DDTHH:mm)
  const convertToDatetimeLocal = (isoString) => {
    if (!isoString) return "";
    try {
      const date = new Date(isoString);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    } catch (e) {
      return "";
    }
  };

  const [formData, setFormData] = useState({
    flightNo: booking.flight?.flightNumber || "",
    flightDateTime: convertToDatetimeLocal(booking.flight?.scheduledDateTime),
    gate: booking.flight?.gate || "",
    terminal: booking.flight?.terminal || "",
    pickupLocation: booking.pickupLocation || "",
    dropOffLocation: booking.dropOffLocation || "",
    specialInstructions: booking.passenger?.instructions || "",
  });

  const [modifyBooking, { isLoading }] = useModifyBookingMutation();

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    try {
      // Convert datetime-local format back to ISO 8601
      const isoDateTime = formData.flightDateTime ? new Date(formData.flightDateTime).toISOString() : null;

      // API endpoint: PATCH /v1/booking/{id}/modify
      const response = await modifyBooking({
        id: bookingId,
        flight: {
          flightNo: formData.flightNo,
          dateTime: isoDateTime,
          gate: formData.gate,
          terminal: formData.terminal,
        },
        pickupLocation: formData.pickupLocation,
        dropOffLocation: formData.dropOffLocation,
        specialInstructions: formData.specialInstructions,
      }).unwrap();

      toast.success(response?.message || "Booking updated successfully!");

      // Refresh to show updated booking details
      setTimeout(() => {
        onClose();
        window.location.reload();
      }, 1000);
    } catch (err) {
      console.error("Failed to update booking:", err);
      toast.error(err?.data?.message || err?.message || "Failed to update booking. Please try again.");
    }
  };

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
        className="bg-white w-full max-w-[650px] max-h-[90vh] overflow-y-auto rounded-[32px] p-6 md:p-8 shadow-2xl relative z-10 mx-4"
      >
        <button onClick={onClose} className="absolute top-2 right-4 p-2 text-[#94A3B8] hover:text-[#0F172A] transition-colors">
          <X size={24} />
        </button>

        <div className="bg-white flex flex-col gap-2 border border-[#E2E8F0] rounded-[12px] p-3 text-center mb-6 mt-4">
          <h2 className="text-[14px] md:text-[18px] font-black text-[#001C34]">Modify Booking Details</h2>
          <p className="text-[12px] text-[#64748B] font-medium">Update your booking information below</p>
        </div>

        <div className="space-y-6">
          {/* Flight Details Section */}
          <div className="space-y-4">
            <h3 className="text-[15px] font-bold text-[#001C34] flex items-center gap-2">
              <Plane size={18} className="text-[#3B82F6]" />
              Flight Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[13px] text-[#64748B] font-medium mb-2 block">Flight Number</label>
                <input
                  type="text"
                  value={formData.flightNo}
                  onChange={(e) => handleChange("flightNo", e.target.value)}
                  className="w-full bg-white border border-[#E2E8F0] rounded-[12px] px-4 py-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10 transition-all"
                  placeholder="e.g., AA123"
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="text-[13px] text-[#64748B] font-medium mb-2 block">Flight Date & Time</label>
                <input
                  type="datetime-local"
                  value={formData.flightDateTime}
                  onChange={(e) => handleChange("flightDateTime", e.target.value)}
                  className="w-full bg-white border border-[#E2E8F0] rounded-[12px] px-4 py-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10 transition-all"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[13px] text-[#64748B] font-medium mb-2 block">Gate</label>
                <input
                  type="text"
                  value={formData.gate}
                  onChange={(e) => handleChange("gate", e.target.value)}
                  className="w-full bg-white border border-[#E2E8F0] rounded-[12px] px-4 py-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10 transition-all"
                  placeholder="e.g., G12"
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="text-[13px] text-[#64748B] font-medium mb-2 block">Terminal</label>
                <input
                  type="text"
                  value={formData.terminal}
                  onChange={(e) => handleChange("terminal", e.target.value)}
                  className="w-full bg-white border border-[#E2E8F0] rounded-[12px] px-4 py-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10 transition-all"
                  placeholder="e.g., T4"
                  disabled={isLoading}
                />
              </div>
            </div>
          </div>

          {/* Location Details Section */}
          <div className="space-y-4 pt-4 border-t border-[#F1F5F9]">
            <h3 className="text-[15px] font-bold text-[#001C34] flex items-center gap-2">
              <MapPin size={18} className="text-[#10B981]" />
              Location Details
            </h3>

            <div>
              <label className="text-[13px] text-[#64748B] font-medium mb-2 block">Pickup Location</label>
              <input
                type="text"
                value={formData.pickupLocation}
                onChange={(e) => handleChange("pickupLocation", e.target.value)}
                className="w-full bg-white border border-[#E2E8F0] rounded-[12px] px-4 py-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10 transition-all"
                placeholder="e.g., 123 Main St, Denver, CO"
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="text-[13px] text-[#64748B] font-medium mb-2 block">Drop-off Location</label>
              <input
                type="text"
                value={formData.dropOffLocation}
                onChange={(e) => handleChange("dropOffLocation", e.target.value)}
                className="w-full bg-white border border-[#E2E8F0] rounded-[12px] px-4 py-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10 transition-all"
                placeholder="e.g., Denver International Airport"
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Special Instructions Section */}
          <div className="space-y-4 pt-4 border-t border-[#F1F5F9]">
            <h3 className="text-[15px] font-bold text-[#001C34] flex items-center gap-2">
              <Info size={18} className="text-[#F59E0B]" />
              Special Instructions
            </h3>

            <div>
              <textarea
                value={formData.specialInstructions}
                onChange={(e) => handleChange("specialInstructions", e.target.value)}
                placeholder="e.g., Please bring a wheelchair"
                className="w-full bg-white border border-[#E2E8F0] rounded-[12px] p-4 text-[14px] min-h-[100px] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10 transition-all placeholder:text-[#94A3B8]"
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-6 pt-6">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="h-12 rounded-full border border-[#E2E8F0] text-[#0F172A] font-[500] text-[15px] md:text-[16px] hover:bg-[#F8FAFC] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="h-12 rounded-full bg-[#001C34] text-white font-[500] text-[15px] md:text-[16px] hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Updating...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
