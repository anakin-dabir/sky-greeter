import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Phone,
  Mail,
  Clock,
  MapPin,
  Calendar,
  CircleDollarSign,
  PhoneCall,
  MessageCircle,
  Loader2,
} from "lucide-react";
import { RootContainer, UserAvatar } from "@ui/components";
import { useDispatch, useStartChat } from "@ui/hooks";
import {
  useGetConciergeJobsQuery,
  useGetConciergeProfileQuery,
  useGetConciergeReviewsQuery,
  useUpdateDispatchStatusMutation,
} from "@ui/api";
import { startCall } from "@ui/peer/utils";
import { callApi, getFullName } from "@ui/utils";
import dayjs from "@ui/lib/dayjs";

const ACCEPTED_ACTIVE_DISPATCH_STATUSES = new Set(["ACCEPTED", "ON_THE_WAY", "EN_ROUTE", "ON_LOCATION", "ON_SITE", "IN_PROGRESS", "WITH_CLIENT"]);
const COMPLETED_DISPATCH_STATUSES = new Set(["COMPLETED", "DONE"]);
const TERMINAL_BOOKING_STATUSES = new Set(["COMPLETED", "CANCELLED", "ADMIN_REJECTED"]);
const normalizeStatusToken = value => String(value || "").trim().toUpperCase().replace(/[\s-]+/g, "_");

const formatDateTime = value => (value ? dayjs(value).format("YYYY-MM-DD HH:mm") : "-");
const formatDate = value => (value ? dayjs(value).format("YYYY-MM-DD") : "-");
const formatTime = value => (value ? dayjs(value).format("HH:mm") : "-");
const formatAmount = value => `$${Number(value || 0).toFixed(0)}`;
const getJobEarnings = booking => Number(booking?.financials?.conciergeEarnings ?? booking?.payoutSnapshot?.breakdown?.finalPayout ?? 0);
const DISPATCH_STATUS_OPTIONS = ["ASSIGNED", "ACCEPTED", "ON_THE_WAY", "EN_ROUTE", "ON_LOCATION", "IN_PROGRESS", "WITH_CLIENT", "DONE", "NO_SHOW"];
const formatStatusLabel = value => normalizeStatusToken(value).replace(/_/g, " ");

const getConciergeStatus = concierge => concierge?.storedAvailabilityStatus || concierge?.profile?.status || concierge?.status || concierge?.availabilityStatus || "AVAILABLE";
const AUTOMATIC_STATUS_STYLES = {
  UNASSIGNED: { bg: "#FEF7EB", text: "#F59E0B", label: "Unassigned" },
  ASSIGNED: { bg: "#F2F2FE", text: "#6366F1", label: "Assigned" },
  IN_PROGRESS: { bg: "#ECF9F5", text: "#10B77F", label: "In Progress" },
  ON_THE_WAY: { bg: "#FEF7EB", text: "#0284C7", label: "On The Way" },
  ON_LOCATION: { bg: "#EBF8FD", text: "#0EA5E9", label: "On Location" },
  DONE: { bg: "#EBF6F5", text: "#0D9488", label: "Done" },
  NO_SHOW: { bg: "#D8EEEC", text: "#F59E0B", label: "No Show" },
};
const CONCIERGE_STATUS_STYLES = {
  PENDING: { bg: "#FEF7EB", text: "#FFA726", label: "Pending" },
  ACCEPTED: { bg: "#F2F2FE", text: "#6366F1", label: "Accepted" },
  IN_PROGRESS: { bg: "#ECF9F5", text: "#883788", label: "In Progress" },
  EN_ROUTE: { bg: "#EAF5FA", text: "#34819C", label: "En Route" },
  ON_SITE: { bg: "#EBF8FD", text: "#73762A", label: "On Site" },
  WITH_CLIENT: { bg: "#ECF9F5", text: "#4CAF50", label: "With Client" },
  COMPLETED: { bg: "#EBF6F5", text: "#0D9488", label: "Completed" },
  NO_SHOW: { bg: "#D8EEEC", text: "#F59E0B", label: "No Show" },
};
const mapConciergeDispatchToken = value => {
  const normalized = normalizeStatusToken(value);
  if (["UNASSIGNED", "PENDING"].includes(normalized)) return "PENDING";
  if (["ASSIGNED", "ACCEPTED"].includes(normalized)) return "ACCEPTED";
  if (normalized === "IN_PROGRESS") return "IN_PROGRESS";
  if (["EN_ROUTE", "ON_THE_WAY"].includes(normalized)) return "EN_ROUTE";
  if (["ON_SITE", "ON_LOCATION"].includes(normalized)) return "ON_SITE";
  if (normalized === "WITH_CLIENT") return "WITH_CLIENT";
  if (["DONE", "COMPLETED"].includes(normalized)) return "COMPLETED";
  if (normalized === "NO_SHOW") return "NO_SHOW";
  return normalized;
};
const getNormalizedDispatchStatus = booking => {
  if (booking?.subStatus === "CONFIRMED" && ["ASSIGNED", "PENDING", "UNASSIGNED", null, undefined].includes(booking?.dispatchStatus)) {
    return "ACCEPTED";
  }
  return normalizeStatusToken(booking?.dispatchStatus);
};
const getAddOnServiceCount = booking => Array.isArray(booking?.selectedAddOns) ? booking.selectedAddOns.length : 0;
const formatDuration = booking => {
  const seconds = Number(booking?.assignment?.serviceDurationSeconds || 0);
  if (seconds > 0) {
    const totalMinutes = Math.floor(seconds / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    if (!hours) return `${minutes}m`;
    if (!minutes) return `${hours}h`;
    return `${hours}h ${minutes}m`;
  }

  const start = booking?.assignment?.startedAt ? dayjs(booking.assignment.startedAt) : null;
  const end = booking?.updatedAt ? dayjs(booking.updatedAt) : null;
  if (!start?.isValid() || !end?.isValid() || end.isBefore(start)) return "-";

  const totalMinutes = end.diff(start, "minute");
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (!hours) return `${minutes}m`;
  if (!minutes) return `${hours}h`;
  return `${hours}h ${minutes}m`;
};
const getConciergeStatusClasses = status => {
  const normalized = String(status || "").toUpperCase();
  if (normalized === "AVAILABLE") return "bg-emerald-50 text-emerald-600";
  if (normalized === "BUSY") return "bg-amber-50 text-amber-600";
  if (normalized === "OFFLINE") return "bg-slate-100 text-slate-600";
  if (normalized === "SUSPENDED") return "bg-rose-50 text-rose-600";
  return "bg-blue-50 text-blue-600";
};
const getDispatchStatusBadgeStyle = status => {
  const token = mapConciergeDispatchToken(status);
  return CONCIERGE_STATUS_STYLES[token] || { bg: "#F8FAFC", text: "#64748B", label: formatStatusLabel(status) };
};

const getBookingStatusBadgeStyle = status => {
  const normalized = normalizeStatusToken(status);
  if (["PENDING", "UNASSIGNED"].includes(normalized)) return AUTOMATIC_STATUS_STYLES.UNASSIGNED;
  if (["ASSIGNED", "ACTIVE", "ACCEPTED"].includes(normalized)) return AUTOMATIC_STATUS_STYLES.ASSIGNED;
  if (normalized === "IN_PROGRESS") return AUTOMATIC_STATUS_STYLES.IN_PROGRESS;
  if (["EN_ROUTE", "ON_THE_WAY"].includes(normalized)) return AUTOMATIC_STATUS_STYLES.ON_THE_WAY;
  if (["ON_LOCATION", "ON_SITE"].includes(normalized)) return AUTOMATIC_STATUS_STYLES.ON_LOCATION;
  if (["DONE", "COMPLETED", "WITH_CLIENT"].includes(normalized)) return AUTOMATIC_STATUS_STYLES.DONE;
  if (normalized === "NO_SHOW") return AUTOMATIC_STATUS_STYLES.NO_SHOW;
  return { bg: "#F8FAFC", text: "#64748B", label: formatStatusLabel(status) };
};

const isActiveJob = booking => {
  const status = String(booking?.status || "").toUpperCase();
  const dispatchStatus = getNormalizedDispatchStatus(booking);

  if (COMPLETED_DISPATCH_STATUSES.has(dispatchStatus) || TERMINAL_BOOKING_STATUSES.has(status)) return false;
  if (ACCEPTED_ACTIVE_DISPATCH_STATUSES.has(dispatchStatus)) return true;

  return false;
};

const isCompletedJob = booking => {
  const dispatchStatus = getNormalizedDispatchStatus(booking);
  const status = String(booking?.status || "").toUpperCase();
  return COMPLETED_DISPATCH_STATUSES.has(dispatchStatus) || status === "COMPLETED";
};

const normalizeRatioToPercent = value => {
  const num = Number(value || 0);
  if (!Number.isFinite(num) || num <= 0) return 0;
  if (num <= 1) return num * 100;
  return num;
};

const normalizeRatingToPercent = value => {
  const num = Number(value || 0);
  if (!Number.isFinite(num) || num <= 0) return 0;
  if (num <= 5) return (num / 5) * 100;
  if (num <= 100) return num;
  return 100;
};

const getPriorityClasses = priority => {
  if (priority === "High Priority") return "bg-[#FFF1F2] text-[#F43F5E]";
  if (priority === "Medium Priority") return "bg-[#FFF7ED] text-[#F59E0B]";
  return "bg-[#ECFDF5] text-[#16A34A]";
};

export function DispatchConciergeProfile() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { start: startChat, isChartStartLoading } = useStartChat();
  const { id } = useParams();
  const [updatingJobId, setUpdatingJobId] = useState("");
  const [updateDispatchStatus] = useUpdateDispatchStatusMutation();

  const { data: profileData, isLoading: profileLoading, isFetching: profileFetching, error: profileError } = useGetConciergeProfileQuery(
    { id },
    { skip: !id }
  );
  const { data: jobsData, isLoading: jobsLoading, isFetching: jobsFetching, refetch: refetchJobs } = useGetConciergeJobsQuery(
    { id, page: 1, limit: 100 },
    { skip: !id }
  );
  const { data: reviewsData, isLoading: reviewsLoading, isFetching: reviewsFetching } = useGetConciergeReviewsQuery(
    { id, page: 1, limit: 10 },
    { skip: !id }
  );

  const concierge = profileData?.data;
  const jobs = jobsData?.data?.data || [];
  const jobsMeta = jobsData?.data?.meta || {};
  const reviews = reviewsData?.data?.data || [];

  const activeJobs = useMemo(() => jobs.filter(isActiveJob), [jobs]);
  const activeJobsCount = useMemo(() => {
    const liveCount = Number(concierge?.activeAssignments);
    if (Number.isFinite(liveCount) && liveCount > 0) return liveCount;
    return activeJobs.length;
  }, [concierge?.activeAssignments, activeJobs.length]);
  const totalJobsCount = useMemo(() => {
    const fromMeta = Number(jobsMeta?.totalDocuments);
    if (Number.isFinite(fromMeta) && fromMeta > 0) return fromMeta;
    const fromStats = Number(concierge?.stats?.totalJobs);
    if (Number.isFinite(fromStats) && fromStats > 0) return fromStats;
    return jobs.length;
  }, [jobsMeta?.totalDocuments, concierge?.stats?.totalJobs, jobs.length]);
  const completedJobs = useMemo(() => jobs.filter(isCompletedJob).slice(0, 10), [jobs]);
  const completionRatePercent = useMemo(() => {
    if (Number.isFinite(Number(concierge?.stats?.completionRate)) && Number(concierge?.stats?.completionRate) > 0) {
      return normalizeRatioToPercent(concierge?.stats?.completionRate);
    }
    if (totalJobsCount > 0) return (completedJobs.length / totalJobsCount) * 100;
    return 0;
  }, [concierge?.stats?.completionRate, totalJobsCount, completedJobs.length]);
  const onTimeRatePercent = useMemo(() => normalizeRatioToPercent(concierge?.stats?.onTimeRate), [concierge?.stats?.onTimeRate]);
  const performanceStats = useMemo(
    () => [
      { label: "Completion Rate", value: completionRatePercent, color: "#10B981" },
      { label: "On-Time Performance", value: onTimeRatePercent, color: "#0EA5E9" },
      { label: "Customer Satisfaction", value: normalizeRatingToPercent(concierge?.stats?.satisfactionRate), color: "#8B5CF6" },
    ],
    [completionRatePercent, onTimeRatePercent, concierge?.stats?.satisfactionRate]
  );
  const ratingValue = useMemo(() => {
    const analyticsRating = Number(concierge?.analytics?.rating || concierge?.stats?.rating || 0);
    if (analyticsRating > 0) return analyticsRating;

    const reviewRatings = reviews
      .map(review => Number(review?.reviews?.userReview || 0))
      .filter(value => value > 0);
    if (reviewRatings.length > 0) {
      const sum = reviewRatings.reduce((acc, value) => acc + value, 0);
      return sum / reviewRatings.length;
    }
    return 0;
  }, [concierge, reviews]);

  const loading = profileLoading || profileFetching || jobsLoading || jobsFetching || reviewsLoading || reviewsFetching;
  const handleDispatchStatusChange = async (job, nextStatus) => {
    const currentStatus = getNormalizedDispatchStatus(job);
    if (!job?._id || !nextStatus || nextStatus === currentStatus) return;

    setUpdatingJobId(job._id);
    await callApi(
      updateDispatchStatus,
      { bookingId: job._id, dispatchStatus: nextStatus },
      { serverSuccess: true, serverError: true },
      async () => refetchJobs(),
      () => setUpdatingJobId("")
    );
  };

  if (loading) {
    return (
      <RootContainer>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </RootContainer>
    );
  }

  if (profileError || !concierge) {
    return (
      <RootContainer>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <h2 className="text-xl font-bold text-[#1E293B]">Concierge not found</h2>
          <button onClick={() => navigate("/dispatch")} className="text-primary hover:underline">
            Back to dispatch
          </button>
        </div>
      </RootContainer>
    );
  }

  return (
    <RootContainer>
      <div className="flex flex-col">
        <div className="bg-white border-b border-gray-100 flex items-center gap-6 px-8 py-8 mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-[11px] font-bold text-[#1E293B] border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-all shadow-sm"
          >
            <ChevronLeft size={14} />
            Back
          </button>
          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-[20px] font-bold text-[#00010E]">
              <span>Dispatch Operations</span>
              <ChevronRight size={18} className="text-[#94A3B8]" />
              <span className="text-[#001C34]">Concierge Profile</span>
            </div>
            <span className="text-[14px] text-[#344256] font-medium mt-1">{getFullName(concierge)}</span>
          </div>
        </div>

        <div className="px-4 xl:px-8 pb-12 flex flex-col gap-8">
          <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8 items-start">
            <div className="flex flex-col gap-6">
              <div className="bg-white rounded-[32px] p-8 pb-10 border border-gray-100 shadow-sm flex flex-col items-center text-center">
                <div className="relative mb-4">
                  <UserAvatar user={concierge} className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md" />
                  <span className="absolute bottom-1 right-1 w-5 h-5 bg-white border-2 border-white rounded-full flex items-center justify-center overflow-hidden">
                    <div className="w-full h-full bg-emerald-400 rounded-full" />
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[#1E293B] mb-1">{getFullName(concierge)}</h2>
                <div className={`text-[10px] font-bold px-4 py-1 rounded-full uppercase tracking-wider mb-8 ${getConciergeStatusClasses(getConciergeStatus(concierge))}`}>
                  {getConciergeStatus(concierge)}
                </div>

                <div className="w-full flex flex-col gap-4 text-left mb-8">
                  <div className="flex items-center gap-3 text-xs text-[#64748B] font-medium">
                    <Mail size={14} />
                    {concierge.email || "-"}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#64748B] font-medium">
                    <Phone size={14} />
                    {concierge.phoneNo || "-"}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#64748B] font-medium">
                    <Clock size={14} />
                    Added on {formatDateTime(concierge.createdAt)}
                  </div>
                </div>

                <div className="w-full grid grid-cols-3 gap-2 mb-8 pt-6 border-t border-gray-50">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1 text-amber-500 justify-center">
                      <Star size={12} fill="currentColor" />
                      <span className="text-[12px] font-bold text-[#1E293B]">{ratingValue > 0 ? `${ratingValue.toFixed(1)} / 5.0` : "N/A"}</span>
                    </div>
                    <span className="text-[9px] text-[#94A3B8] font-bold uppercase">Rating</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[12px] font-bold text-[#1E293B]">{totalJobsCount}</span>
                    <span className="text-[9px] text-[#94A3B8] font-bold uppercase">Total Jobs</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[12px] font-bold text-[#1E293B]">{activeJobsCount}</span>
                    <span className="text-[9px] text-[#94A3B8] font-bold uppercase">Active Jobs</span>
                  </div>
                </div>

                <div className="w-full flex flex-col gap-3">
                  <button
                    onClick={() => startCall(dispatch, concierge)}
                    className="w-full flex items-center justify-center gap-3 py-3.5 bg-[#000100] text-white rounded-full font-bold text-sm shadow-xl shadow-black/10 transition-transform active:scale-95"
                  >
                    <PhoneCall size={18} fill="white" />
                    Call Concierge
                  </button>
                  <button
                    onClick={() => startChat({ targetUserId: concierge._id })}
                    disabled={isChartStartLoading}
                    className="w-full flex items-center justify-center gap-3 py-3.5 bg-[#F1F5F9] text-[#64748B] rounded-full font-bold text-sm transition-transform active:scale-95 disabled:opacity-50"
                  >
                    <MessageCircle size={18} />
                    Message Concierge
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm">
                <h3 className="text-[11px] font-bold text-[#1E293B] mb-8 uppercase tracking-wider">Performance Stats</h3>
                <div className="space-y-6">
                  {performanceStats.map(stat => (
                    <div key={stat.label}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-bold text-[#64748B]">{stat.label}</span>
                        <span className="text-[11px] font-bold text-[#1E293B]">{Math.max(0, Math.min(100, stat.value)).toFixed(1)}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-50 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${Math.max(0, Math.min(100, stat.value))}%`, backgroundColor: stat.color }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-8">
              <div className="bg-white rounded-[32px] p-10 border border-gray-100 shadow-sm">
                <h3 className="text-[24px] text-lg font-bold text-[#001C34] pb-3 border-b border-gray-100">Active Jobs ({activeJobsCount})</h3>
                <div className="flex flex-col gap-0">
                  {activeJobs.length > 0 ? (
                    activeJobs.map(job => (
                      <div key={job._id} className="py-5 border-b border-gray-100 last:border-0">
                        <div className="flex items-center justify-between mb-8 gap-4">
                          <h4 className="text-[18px] font-semibold text-[#001C34] tracking-tight">{job.bookingId || job._id}</h4>
                          <span className={`px-4 py-1.5 rounded-full text-[12px] font-bold ${getPriorityClasses(job.priority)}`}>
                            {job.priority || "Standard"}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-8">
                          <div className="flex items-center gap-4 min-w-[240px]">
                            <UserAvatar user={concierge} className="w-10 h-10 rounded-full object-cover border border-gray-100 shadow-sm" />
                            <span className="text-[16px] font-bold text-[#344256]">{getFullName(concierge)}</span>
                          </div>

                          <div className="flex items-center gap-2 text-[#64748B] text-[14px] font-bold">
                            <MapPin size={18} className="text-[#94A3B8]" />
                            {job?.flight?.airport?.code || job?.flight?.airport?.city || "-"}
                          </div>

                          <div className="flex items-center gap-2 text-[#64748B] text-[14px] font-bold">
                            <Calendar size={18} className="text-[#94A3B8]" />
                            {formatDate(job?.flight?.dateTime)}
                          </div>

                          <div className="flex items-center gap-2 text-[#64748B] text-[14px] font-bold">
                            <Clock size={18} className="text-[#94A3B8]" />
                            {formatTime(job?.flight?.dateTime)}
                          </div>

                          <div className="flex items-center gap-2 text-[#64748B] text-[14px] font-medium">
                            <CircleDollarSign size={18} className="text-[#94A3B8]" />
                            <span>
                              Will Earn: <span className="text-[#344256] font-bold">{formatAmount(getJobEarnings(job))}</span>
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-[#64748B] text-[14px] font-bold">
                            <span className="text-[#94A3B8]">Flight:</span>
                            {job?.flight?.status || "-"}
                          </div>

                          <div className="flex items-center gap-2 text-[#64748B] text-[14px] font-bold">
                            <span className="text-[#94A3B8]">Add-Ons:</span>
                            {getAddOnServiceCount(job)}
                          </div>

                          <div className="flex items-center gap-2 text-[#64748B] text-[14px] font-bold">
                            <span className="text-[#94A3B8]">Duration:</span>
                            {formatDuration(job)}
                          </div>

                          <span
                            className="px-4 py-1.5 rounded-full text-[12px] font-bold"
                            style={(() => {
                              const style = getDispatchStatusBadgeStyle(getNormalizedDispatchStatus(job));
                              return { backgroundColor: style.bg, color: style.text };
                            })()}
                          >
                            {getDispatchStatusBadgeStyle(getNormalizedDispatchStatus(job)).label || formatStatusLabel(getNormalizedDispatchStatus(job)) || "-"}
                          </span>
                          <select
                            value={getNormalizedDispatchStatus(job) || ""}
                            onChange={e => handleDispatchStatusChange(job, e.target.value)}
                            disabled={updatingJobId === job._id}
                            className="h-9 min-w-[170px] rounded-full border border-[#E2E8F0] bg-white px-4 text-[12px] font-bold text-[#344256] outline-none focus:border-[#3B82F6] disabled:opacity-60"
                          >
                            {DISPATCH_STATUS_OPTIONS.map(status => (
                              <option key={status} value={status}>
                                {formatStatusLabel(status)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-10 text-sm font-medium text-[#64748B]">No active jobs</div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm min-h-[400px]">
                <h3 className="text-[24px] font-bold text-[#1E293B] mb-6">Recent Completed Jobs</h3>
                {completedJobs.length > 0 ? (
                  <div className="overflow-x-auto scrollbar-none">
                    <table className="w-full border-separate border-spacing-0">
                      <thead>
                        <tr className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-wider bg-[#F8FAFC]">
                          <th className="px-4 py-3 text-left first:rounded-l-2xl">Booking ID</th>
                          <th className="px-4 py-3 text-left">Client Name</th>
                          <th className="px-4 py-3 text-left">Service</th>
                          <th className="px-4 py-3 text-left">Amount Earned</th>
                          <th className="px-4 py-3 text-left">Airport</th>
                          <th className="px-4 py-3 text-center">Date & Time</th>
                          <th className="px-4 py-3 text-left">Dispatch Status</th>
                          <th className="px-4 py-3 text-left last:rounded-r-2xl">Booking Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {completedJobs.map(job => (
                          <tr key={job._id} className="hover:bg-gray-50/50 transition-all font-medium">
                            <td className="px-4 py-4 text-[11px] text-[#64748B] font-bold">{job.bookingId || "-"}</td>
                            <td className="px-4 py-4">
                              <div className="flex flex-col">
                                <span className="text-[11px] font-bold text-[#1E293B] mb-0.5">{getFullName(job.user) || "-"}</span>
                                <span className="text-[9px] text-[#94A3B8]">{job.user?.email || "-"}</span>
                              </div>
                            </td>
                            <td className="px-4 py-4 text-[11px] text-[#64748B] font-bold">{job.serviceType || "-"}</td>
                            <td className="px-4 py-4 text-[11px] font-bold text-[#1E293B]">{formatAmount(getJobEarnings(job))}</td>
                            <td className="px-4 py-4 text-[11px] font-bold text-[#64748B] uppercase">{job?.flight?.airport?.code || "-"}</td>
                            <td className="px-4 py-4 text-[11px] text-[#64748B] text-center w-[120px] font-bold">{formatDateTime(job?.flight?.dateTime)}</td>
                            <td className="px-4 py-4">
                              <span
                                className="text-[9px] font-bold px-3 py-1 rounded-full uppercase tracking-wider"
                                style={(() => {
                                  const style = getDispatchStatusBadgeStyle(job.dispatchStatus);
                                  return { backgroundColor: style.bg, color: style.text };
                                })()}
                              >
                                {getDispatchStatusBadgeStyle(job.dispatchStatus).label}
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              <span
                                className="text-[9px] font-bold px-3 py-1 rounded-full uppercase tracking-wider"
                                style={(() => {
                                  const style = getBookingStatusBadgeStyle(job.status);
                                  return { backgroundColor: style.bg, color: style.text };
                                })()}
                              >
                                {getBookingStatusBadgeStyle(job.status).label}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center py-20 bg-[#FBFCFD] rounded-2xl border border-dashed border-gray-100">
                    <p className="text-[#64748B] text-sm font-medium">No completed jobs</p>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm">
                <h3 className="text-[24px] font-bold text-[#1E293B] mb-8">Recent Reviews</h3>
                <div className="flex flex-col gap-10">
                  {reviews.length > 0 ? (
                    reviews.map(review => (
                      <div key={review._id} className="pb-8 border-b border-gray-100/60 last:border-0 last:pb-0">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <span className="text-[14px] font-bold text-[#1E293B]">{getFullName(review.user) || "Anonymous Client"}</span>
                            <div className="flex items-center gap-0.5 text-amber-500">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} size={14} fill={i < Number(review?.reviews?.userReview || 0) ? "currentColor" : "none"} />
                              ))}
                            </div>
                            <span className="text-[#94A3B8] font-bold text-[12px]">{Number(review?.reviews?.userReview || 0).toFixed(1)} / 5.0</span>
                          </div>
                        </div>
                        <p className="text-[12px] text-[#64748B] leading-[1.8] mb-6 font-medium">
                          Booking {review.bookingId || "-"} at {review?.flight?.airport?.name || review?.flight?.airport?.code || "Unknown airport"}.
                        </p>
                        <p className="text-[13px] text-[#1E293B] leading-[1.8] mb-6 font-medium">
                          {review?.reviews?.userRecommendation || "No recommendation message provided."}
                        </p>
                        <div className="flex items-center gap-6 text-[10px] text-[#94A3B8] font-bold">
                          <span>- {review.serviceType || "Service"}</span>
                          <span className="flex items-center gap-2">
                            <Clock size={14} /> {formatDate(review.updatedAt || review.createdAt)}
                          </span>
                          <span className="flex items-center gap-2">
                            <Clock size={14} /> {formatTime(review.updatedAt || review.createdAt)}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm font-medium text-[#64748B]">No reviews yet</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </RootContainer>
  );
}
