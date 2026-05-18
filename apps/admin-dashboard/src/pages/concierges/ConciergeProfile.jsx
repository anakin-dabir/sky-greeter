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
   CheckCircle2,
   AlertCircle,
   Search,
   MessageCircle,
   Plus,
   ArrowUpRight,
   Eye,
   CreditCard,
   UserCheck
} from "lucide-react";
import { RootContainer } from "@ui/components";
import { PaymentDetailsModal } from "../payments/components/PaymentDetails";
import { ConciergePackagePayouts } from "../payments/components/ConciergePackagePayouts";
import { ConciergeAddOnPayouts } from "../payments/components/ConciergeAddOnPayouts";
import { ConciergeBonusesAdjustments } from "../payments/components/ConciergeBonusesAdjustments";
import { UserModal } from "./components/UserModal";
import { useDisclosure, useStartChat, useDispatch } from "@ui/hooks";
import { useSocketListeners } from "@ui/socket";
import { startCall } from "@ui/peer/utils";
import { getFlagUrlFromPhone } from "@/utils/phoneUtils";
import { useGetConciergeProfileQuery, useGetConciergeJobsQuery, useGetConciergeReviewsQuery, useGetPayoutRequestsQuery } from "@ui/api";
import { getFullName } from "@ui/utils";
import { getImageUrl } from "@ui/utils/getImageUrl";
import dayjs from "@ui/lib/dayjs";
import { SOCKET_EVENTS } from "@config";

const ACCEPTED_ACTIVE_DISPATCH_STATUSES = new Set(["ACCEPTED", "ON_THE_WAY", "EN_ROUTE", "ON_LOCATION", "ON_SITE", "IN_PROGRESS", "WITH_CLIENT"]);
const COMPLETED_DISPATCH_STATUSES = new Set(["COMPLETED", "DONE"]);
const TERMINAL_BOOKING_STATUSES = new Set(["COMPLETED", "CANCELLED", "ADMIN_REJECTED"]);
const ACTIVE_BOOKING_STATUSES = new Set(["PENDING", "ACTIVE"]);
const PAYMENT_STRUCTURE_TABS = ["Transactions", "Package Payouts", "Add-On Payouts", "Bonuses & Adjustments"];
const LIVE_CONCIERGE_STATUS_PALETTE = {
   AVAILABLE: "bg-[#F0FDF4] text-[#16A34A] border-[#DCFCE7]",
   UNAVAILABLE: "bg-[#FFF7ED] text-[#EA580C] border-[#FED7AA]",
   OFF_DUTY: "bg-[#F3E8FF] text-[#9333EA] border-[#E9D5FF]",
   OFFLINE: "bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]",
   ON_BREAK: "bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]",
   BLOCKED: "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]",
   SUSPENDED: "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]",
   BUSY: "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]",
};

const getNormalizedDispatchStatus = job => {
   if (job?.subStatus === "CONFIRMED" && ["ASSIGNED", "PENDING", "UNASSIGNED", null, undefined].includes(job?.dispatchStatus)) {
      return "ACCEPTED";
   }
   return String(job?.dispatchStatus || "").toUpperCase();
};

const isAcceptedActiveJob = job => {
   const status = String(job?.status || "").toUpperCase();
   const dispatchStatus = getNormalizedDispatchStatus(job);
   if (COMPLETED_DISPATCH_STATUSES.has(dispatchStatus) || TERMINAL_BOOKING_STATUSES.has(status)) return false;
   if (ACCEPTED_ACTIVE_DISPATCH_STATUSES.has(dispatchStatus) && ACTIVE_BOOKING_STATUSES.has(status)) return true;
   return false;
};

const getStatusBadgeClass = status => {
   const normalized = String(status || "").toUpperCase();
   return LIVE_CONCIERGE_STATUS_PALETTE[normalized] || "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]";
};

const getEffectiveConciergeStatus = concierge => concierge?.storedAvailabilityStatus || concierge?.profile?.status || concierge?.status || concierge?.availabilityStatus || "AVAILABLE";
const getConciergeImageUrl = concierge => (
   getImageUrl(concierge?.img_url)
   || getImageUrl(concierge?.profile?.img_url)
   || getImageUrl(concierge?.profile?.image)
   || getImageUrl(concierge?.profile?.avatar)
   || getImageUrl(concierge?.imgUrl)
   || getImageUrl(concierge?.profileImage)
   || ""
);
const formatPayoutId = payout => payout?.payoutCode || payout?._id || "N/A";
const formatRelativeTime = value => {
   if (!value) return "N/A";
   const parsed = dayjs(value);
   return parsed.isValid() ? parsed.fromNow() : "N/A";
};
const getRatingValue = (concierge, reviews) => {
   const analyticsRating = Number(concierge?.analytics?.rating || concierge?.stats?.rating || 0);
   if (analyticsRating > 0) return analyticsRating;

   const reviewRatings = (reviews || [])
      .map(review => Number(review?.reviews?.userReview || 0))
      .filter(value => value > 0);
   if (reviewRatings.length > 0) {
      const sum = reviewRatings.reduce((acc, value) => acc + value, 0);
      return sum / reviewRatings.length;
   }

   return null;
};

const formatPaymentStatus = status => {
   const normalized = String(status || "").toUpperCase();
   if (normalized === "SUCCESS") return "Completed";
   if (normalized === "PENDING") return "Pending";
   if (normalized === "APPROVED") return "Approved";
   if (normalized === "FAILED") return "Failed";
   if (normalized === "REJECTED") return "Rejected";
   return status || "N/A";
};

const getPaymentStatusClass = status => {
   const normalized = String(status || "").toUpperCase();
   if (normalized === "COMPLETED") return "bg-[#F0FDF4] text-[#16A34A] border-[#DCFCE7]";
   if (normalized === "PENDING") return "bg-[#FFF7ED] text-[#D97706] border-[#FED7AA]";
   if (normalized === "APPROVED") return "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]";
   if (normalized === "FAILED" || normalized === "REJECTED") return "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]";
   return "bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]";
};

const getActiveJobStatusClass = status => {
   const normalized = String(status || "").toUpperCase();
   if (["ACCEPTED", "ASSIGNED"].includes(normalized)) return "bg-blue-50 text-blue-600";
   if (["ON_THE_WAY", "EN_ROUTE"].includes(normalized)) return "bg-cyan-50 text-cyan-700";
   if (["ON_LOCATION", "ON_SITE"].includes(normalized)) return "bg-amber-50 text-amber-700";
   if (["IN_PROGRESS", "WITH_CLIENT"].includes(normalized)) return "bg-emerald-50 text-emerald-700";
   if (COMPLETED_DISPATCH_STATUSES.has(normalized)) return "bg-emerald-50 text-emerald-600";
   return "bg-slate-100 text-slate-600";
};

export function ConciergeProfile() {
   const navigate = useNavigate();
   const { id } = useParams();

   const [activeTab, activeTabSet] = useState("Overview");
   const [activePaymentTab, setActivePaymentTab] = useState("Transactions");
   const [paymentSearchQuery, setPaymentSearchQuery] = useState("");
   const { isOpen: isDetailsOpen, onOpen: onDetailsOpen, onClose: onDetailsClose } = useDisclosure();
   const { isOpen: isUserModalOpen, onOpen: onUserModalOpen, onOpenChange: onUserModalOpenChange } = useDisclosure();
   const [selectedPayment, setSelectedPayment] = useState(null);
   const [editConcierge, setEditConcierge] = useState(null);
   const [profileImageFailed, setProfileImageFailed] = useState(false);

   const dispatch = useDispatch();
   const { start: startChat, isChartStartLoading } = useStartChat();

   // Fetch concierge profile data from API
   const { data: profileData, isLoading: isProfileLoading, refetch: refetchProfile } = useGetConciergeProfileQuery({ id });
   const concierge = profileData?.data;

   // Fetch jobs, reviews, and payments
   const { data: jobsData, isLoading: isJobsLoading, refetch: refetchJobs } = useGetConciergeJobsQuery({ id, page: 1, limit: 50 });
   const { data: reviewsData, isLoading: isReviewsLoading, refetch: refetchReviews } = useGetConciergeReviewsQuery({ id, page: 1, limit: 20 });
   const { data: paymentsData, isLoading: isPaymentsLoading, refetch: refetchPayments } = useGetPayoutRequestsQuery({ page: 1, limit: 50 });

   const jobs = jobsData?.data?.data || [];
   const reviews = reviewsData?.data?.data || [];
   const payments = Array.isArray(paymentsData?.data)
      ? paymentsData.data
      : Array.isArray(paymentsData?.data?.data)
         ? paymentsData.data.data
         : Array.isArray(paymentsData?.data?.docs)
            ? paymentsData.data.docs
            : [];
   const conciergePayments = useMemo(() => {
      const conciergeId = String(id || "");
      return payments.filter(req => {
         const requestUserId = String(req?.user?._id || req?.user || req?.concierge?._id || req?.concierge || "");
         return requestUserId === conciergeId;
      });
   }, [id, payments]);
   const filteredPayments = useMemo(() => {
      const query = paymentSearchQuery.trim().toLowerCase();
      if (!query) return conciergePayments;

      return conciergePayments.filter(req => {
         const paymentId = formatPayoutId(req);
         const bookingId = String(req.serviceDetails || req.booking?.bookingId || "").toLowerCase();
         const serviceType = String(req.serviceDetails || req.notes || req.description || "").toLowerCase();
         const method = String(req.paymentMethod || "").toLowerCase();
         const name = String(getFullName(concierge) || "").toLowerCase();

         return [paymentId, bookingId, serviceType, method, name].some(value => value.includes(query));
      });
   }, [concierge, conciergePayments, paymentSearchQuery]);

   const activeJobs = useMemo(
      () => jobs.filter(isAcceptedActiveJob),
      [jobs]
   );

   const completedJobs = useMemo(
      () => jobs.filter((job) => job?.status === "COMPLETED"),
      [jobs]
   );

   const activeJobCount = activeJobs.length;
   const paymentTransactionCount = conciergePayments.length;
   const profileRating = useMemo(() => getRatingValue(concierge, reviews), [concierge, reviews]);
   const conciergeImageUrl = useMemo(() => getConciergeImageUrl(concierge), [concierge]);

   useSocketListeners(
      useMemo(
         () => ({
            [SOCKET_EVENTS.CACHE_INVALIDATE]: (_socket, payload) => {
               if (payload?.type === "Bookings") {
                  refetchProfile();
                  refetchJobs();
                  refetchReviews();
                  refetchPayments();
               }

               if (payload?.type === "Users" && String(payload?.id) === String(id)) {
                  refetchProfile();
               }
            },
         }),
         [id, refetchJobs, refetchPayments, refetchProfile, refetchReviews]
      )
   );

   const profileStats = useMemo(() => ([
      { label: "Total Assigned Job", value: concierge?.stats?.totalJobs ?? 0, icon: UserCheck, bg: "bg-blue-50", color: "text-blue-600" },
      { label: "Total Earning", value: `$${Number(concierge?.stats?.totalEarnings || 0).toLocaleString()}`, icon: ArrowUpRight, bg: "bg-emerald-50", color: "text-emerald-600" },
      { label: "Accepted Jobs", value: concierge?.stats?.acceptedJobs ?? 0, icon: CheckCircle2, bg: "bg-gray-50", color: "text-gray-600" },
      { label: "Rejected Jobs", value: concierge?.stats?.rejectedJobs ?? 0, icon: AlertCircle, bg: "bg-rose-50", color: "text-rose-600" },
   ]), [concierge]);

   const performanceStats = useMemo(() => ([
      { label: "Completion Rate", value: Math.round(Number(concierge?.stats?.completionRate || 0) * 100) / 100, color: "#10B981" },
      { label: "On-Time Performance", value: Math.round(Number(concierge?.stats?.onTimeRate || 0) * 100) / 100, color: "#0EA5E9" },
      { label: "Customer Satisfaction", value: Math.round(Number(concierge?.stats?.satisfactionRate || 0) * 100) / 100, color: "#8B5CF6" },
   ]), [concierge]);

   if (isProfileLoading) {
      return (
         <RootContainer>
            <div className="flex items-center justify-center h-96">
               <div className="text-lg text-gray-500">Loading concierge profile...</div>
            </div>
         </RootContainer>
      );
   }

   if (!concierge) {
      return (
         <RootContainer>
            <div className="flex items-center justify-center h-96">
               <div className="text-lg text-gray-500">Concierge not found</div>
            </div>
         </RootContainer>
      );
   }

   return (
      <RootContainer>
         <div className="flex flex-col">
            {/* Header Navigation */}
            <div className="flex items-center justify-between mb-8">
               <div className="flex items-center gap-6">
                  <button
                     onClick={() => navigate(-1)}
                     className="bg-[#FFFFFF] flex items-center gap-2 text-[18px] font-medium text-[#001C34] border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-all shadow-sm"
                  >
                     <ChevronLeft size={18} />
                     Back
                  </button>
                  <div className="flex flex-col gap-1">
                     <div className="flex items-center gap-2 text-[18px] font-semibold">
                        <span className="text-[#001C34]">Concierges</span>
                        <ChevronRight size={16} className="text-[#94A3B8]" />
                        <span className="text-[#001C34]">Profile</span>
                        <ChevronRight size={16} className="text-[#94A3B8]" />
                        <span className="text-[#409EDB]">{getFullName(concierge)}</span>
                     </div>
                     <p className="text-[12px] text-[#64748B] font-medium">Manage concierges and their data</p>
                  </div>
               </div>
               <div className="flex items-center gap-3">
                  <button
                     onClick={() => {
                        setEditConcierge(concierge);
                        onUserModalOpen();
                     }}
                     className="px-10 py-3 border border-[#E2E8F0] rounded-full font-medium text-[13px] text-[#1E293B] bg-white hover:bg-gray-50 transition-all"
                  >
                     Change
                  </button>
                  <button
                     onClick={() => {
                        setEditConcierge(null);
                        onUserModalOpen();
                     }}
                     className="px-10 py-3 bg-[#001C34] text-white rounded-full font-medium text-[13px] flex items-center gap-2 hover:bg-[#002a4d] transition-all"
                  >
                     <Plus size={18} />
                     Add New Concierge
                  </button>
               </div>
            </div>

            <div className="flex flex-col">

               {/* Top Stats */}
               <div className="grid grid-cols-4 gap-6 mb-8">
                  {profileStats.map((stat) => (
                     <div key={stat.label} className="bg-white rounded-[12px] p-5 shadow-sm border border-gray-100 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-3">
                           <span className="text-[13px] font-semibold text-[#344256] tracking-wider">{stat.label}</span>
                           <div className={`p-2 rounded-lg ${stat.bg} ${stat.color}`}>
                              <stat.icon size={16} />
                           </div>
                        </div>
                        <div className="text-[28px] font-bold text-[#1E293B]">{stat.value}</div>
                     </div>
                  ))}
               </div>

               {/* Main Profile Card */}
               <div className="bg-white rounded-[32px] p-10 shadow-sm border border-gray-100 mb-8">
                  <div className="flex flex-col">
                     {/* Top Section: Avatar, Name & Actions */}
                     <div className="flex items-start justify-between mb-10">
                        <div className="flex items-center gap-6">
                           <div className="relative">
                              {conciergeImageUrl && !profileImageFailed ? (
                                 <img
                                    src={conciergeImageUrl}
                                    className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-xl bg-gray-100"
                                    alt={getFullName(concierge)}
                                    onError={() => setProfileImageFailed(true)}
                                 />
                              ) : (
                                 <div className="w-20 h-20 rounded-full border-4 border-white shadow-xl bg-gray-100 text-[#64748B] font-bold text-lg flex items-center justify-center">
                                    {getFullName(concierge).split(" ").filter(Boolean).map((x) => x[0]).join("").slice(0, 2).toUpperCase() || "NA"}
                                 </div>
                              )}
                           </div>
                           <div className="flex flex-col gap-2">
                              <div>
                                 <h2 className="text-[18px] font-bold text-[#001C34]">{getFullName(concierge)}</h2>
                                 <p className="text-[13px] text-[#94A3B8] font-medium tracking-tight">ID: WGCCG - {concierge._id?.slice(-8)}</p>
                              </div>
                              <div className={`flex items-center gap-1.5 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider w-fit border ${getStatusBadgeClass(getEffectiveConciergeStatus(concierge))}`}>
                                 <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                 {getEffectiveConciergeStatus(concierge)}
                              </div>
                           </div>
                        </div>

                        <div className="flex gap-4">
                           <button
                              onClick={() => startCall(dispatch, concierge)}
                              className="flex items-center gap-3 px-10 py-3.5 bg-[#001C34] text-white rounded-full font-bold text-sm shadow-xl shadow-blue-900/10 active:scale-95 transition-all"
                           >
                              <Phone size={18} fill="currentColor" />
                              Call
                           </button>
                           <button
                              onClick={() => startChat({ targetUserId: concierge._id })}
                              disabled={isChartStartLoading}
                              className="flex items-center gap-3 px-10 py-3.5 bg-[#F1F5F9] text-[#475569] rounded-full font-bold text-sm border border-[#E2E8F0] active:scale-95 transition-all hover:bg-gray-100 disabled:opacity-50"
                           >
                              <MessageCircle size={18} />
                              Message
                           </button>
                        </div>
                     </div>

                     {/* Contact Row */}
                              <div className="flex items-center gap-14 mb-10">
                                 <div className="flex items-center gap-3 text-[#64748B] text-[13px] font-medium">
                                    <Mail size={18} className="text-[#94A3B8]" />
                                    {concierge.email}
                                 </div>
                        <div className="flex items-center gap-3 text-[#64748B] text-[13px] font-medium">
                           <div className="w-8 h-6 bg-gray-50 flex items-center justify-center rounded-full border border-gray-100 shadow-sm overflow-hidden">
                              <img src={getFlagUrlFromPhone(concierge.phoneNo)} className="w-full h-auto object-cover scale-150" alt="flag" />
                           </div>
                           {concierge.phoneNo}
                        </div>
                                 <div className="flex items-center gap-3 text-[#64748B] text-[13px] font-medium">
                                    <Clock size={18} className="text-[#94A3B8]" />
                           Last active: <span className="text-[#1E293B] font-bold ml-1">{formatRelativeTime(concierge.lastActive || concierge.lastSeenAt || concierge.updatedAt)}</span>
                                 </div>
                              </div>

                              <div className="h-px bg-gray-100 w-full mb-10" />

                              {/* Metadata Section */}
                              <div className="flex items-start gap-40 mb-10">
                                 <div>
                                    <p className="text-[13px] text-[#94A3B8] font-medium mb-3">Added On:</p>
                                    <div className="flex items-center gap-3 text-[15px] text-[#64748B] font-medium">
                                       <Clock size={18} className="text-[#94A3B8]" />
                                       {dayjs(concierge.createdAt).format("YYYY-MM-DD HH:mm:ss")}
                                    </div>
                                 </div>
                                 <div>
                                    <p className="text-[13px] text-[#94A3B8] font-medium mb-3">Created By:</p>
                                    {concierge.createdBy ? (
                                       <div className="flex items-center gap-3">
                                          {concierge.createdBy.img_url ? (
                                             <img src={concierge.createdBy.img_url} className="w-8 h-8 rounded-full border border-gray-100 bg-gray-100 object-cover" alt={getFullName(concierge.createdBy)} />
                                          ) : (
                                             <div className="w-8 h-8 rounded-full border border-gray-100 bg-gray-100 text-[#64748B] font-bold text-[10px] flex items-center justify-center">
                                                {getFullName(concierge.createdBy).split(" ").filter(Boolean).map((x) => x[0]).join("").slice(0, 2).toUpperCase() || "NA"}
                                             </div>
                                          )}
                                          <div>
                                             <p className="text-[14px] font-bold text-[#1E293B]">{getFullName(concierge.createdBy)}</p>
                                             <p className="text-[12px] text-[#94A3B8] font-medium">{concierge.createdBy.email || "N/A"}</p>
                                          </div>
                                       </div>
                                    ) : (
                                       <div className="flex items-center gap-3">
                                          <div className="w-8 h-8 rounded-full border border-gray-100 bg-gray-100 text-[#64748B] font-bold text-[10px] flex items-center justify-center">
                                             SY
                                          </div>
                                          <div>
                                             <p className="text-[14px] font-bold text-[#1E293B]">System</p>
                                             <p className="text-[12px] text-[#94A3B8] font-medium">N/A</p>
                                          </div>
                                       </div>
                                    )}
                                 </div>
                              </div>

                     <div className="h-px bg-gray-100 w-full mb-10" />

                     {/* Bottom Stats Section */}
                     <div className="flex items-center justify-between px-2">
                        <div className="flex items-center gap-4">
                           <div className="p-2.5 bg-amber-50 rounded-xl">
                              <Star size={18} className="text-amber-500" />
                           </div>
                           <div className="flex flex-col">
                              <span className="text-[11px] text-[#94A3B8] font-bold uppercase tracking-wider">Rating</span>
                              <span className="text-[14px] font-bold text-[#1E293B]">{profileRating ? `${profileRating.toFixed(1)} / 5.0` : "N/A"}</span>
                           </div>
                        </div>

                        <div className="flex items-center gap-4">
                           <div className="p-2.5 bg-emerald-50 rounded-xl">
                              <CheckCircle2 size={18} className="text-emerald-500" />
                           </div>
                           <div className="flex flex-col">
                              <span className="text-[11px] text-[#94A3B8] font-bold uppercase tracking-wider">Total Jobs</span>
                              <span className="text-[14px] font-bold text-[#1E293B]">{concierge?.stats?.totalJobs || 0}</span>
                           </div>
                        </div>

                        <div className="flex items-center gap-4">
                           <div className="p-2.5 bg-blue-50 rounded-xl">
                              <Clock size={18} className="text-blue-500" />
                           </div>
                           <div className="flex flex-col">
                              <span className="text-[11px] text-[#94A3B8] font-bold uppercase tracking-wider">Active Jobs</span>
                              <span className="text-[14px] font-bold text-[#1E293B]">{activeJobCount}</span>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Tab Navigation */}
               <div className="bg-white w-fit p-1 rounded-full border border-gray-100 flex gap-1 mb-10 shadow-sm">
                  {["Overview", "Clients Served", "Payment Request", "KYC Verification"].map((tab) => (
                     <button
                        key={tab}
                        onClick={() => activeTabSet(tab)}
                        className={`px-8 py-2.5 rounded-full text-[13px] font-bold transition-all ${activeTab === tab
                           ? "bg-[#D9DDDE] text-[#001C34] shadow-sm border border-[#B0B8BB]"
                           : "text-[#64748B] hover:text-[#001C34] hover:bg-gray-50"
                           }`}
                     >
                        {tab}
                     </button>
                  ))}
               </div>

               {/* Tab Content */}
               <div className="bg-white rounded-[32px] p-10 border border-gray-100 shadow-sm min-h-[600px]">
                  {activeTab === "Overview" && (
                     <div className="flex flex-col gap-12">
                        {/* Active Jobs */}
                        <div>
                           <h3 className="text-[20px] font-bold text-[#001C34] mb-8">Active Jobs ({activeJobs.length})</h3>
                           <div className="flex flex-col">
                              {activeJobs.map((job) => (
                                 <div key={job._id} className="py-5 border-b border-gray-100 last:border-0">
                                    <div className="flex items-center justify-between mb-8">
                                       <h4 className="text-[16px] font-bold text-[#001C34] tracking-tight">{job.bookingId || job._id}</h4>
                                       <span className={`px-5 py-2 rounded-full text-[11px] font-bold ${job.priority === "High Priority" ? "bg-[#FFF1F2] text-[#F43F5E]" : "bg-[#FFF7ED] text-[#F59E0B]"
                                          }`}>
                                          {job.priority || "Priority N/A"}
                                       </span>
                                    </div>

                                    <div className="flex items-center gap-16">
                                       <div className="flex items-center gap-4 min-w-[280px]">
                                          {job.user?.img_url ? (
                                             <img src={job.user.img_url} className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-sm bg-gray-100" />
                                          ) : (
                                             <div className="w-9 h-9 rounded-full border-2 border-white shadow-sm bg-gray-100 text-[#64748B] text-[10px] font-bold flex items-center justify-center">
                                                {`${job.user?.firstName || ""} ${job.user?.lastName || ""}`.trim().split(" ").filter(Boolean).map((x) => x[0]).join("").slice(0, 2).toUpperCase() || "NA"}
                                             </div>
                                          )}
                                          <span className="text-[14px] font-bold text-[#344256]">{`${job.user?.firstName || ""} ${job.user?.lastName || ""}`.trim() || "N/A"}</span>
                                       </div>

                                       <div className="flex items-center gap-2 text-[#64748B] text-[13px] font-bold">
                                          <MapPin size={16} className="text-[#94A3B8]" />
                                          {job.flight?.airport?.code || "N/A"}
                                       </div>

                                       <div className="flex items-center gap-2 text-[#64748B] text-[13px] font-bold">
                                          <Clock size={16} className="text-[#94A3B8]" />
                                          {dayjs(job.flight?.dateTime || job.createdAt).format("YYYY-MM-DD")}
                                       </div>

                                       <div className="flex items-center gap-2 text-[#64748B] text-[13px] font-bold">
                                          <Clock size={16} className="text-[#94A3B8]" />
                                          {dayjs(job.flight?.dateTime || job.createdAt).format("HH:mm")}
                                       </div>

                                       <div className="flex items-center gap-2 text-[#64748B] text-[13px] font-medium">
                                          <CreditCard size={16} className="text-[#94A3B8]" />
                                          <span>Will Earn: <span className="text-[#344256] font-bold">${Number(job.financials?.conciergeEarnings || 0).toFixed(2)}</span></span>
                                       </div>

                                       <span className={`px-4 py-1.5 rounded-full text-[11px] font-bold ${getActiveJobStatusClass(getNormalizedDispatchStatus(job))}`}>
                                          {getNormalizedDispatchStatus(job) || "-"}
                                       </span>
                                    </div>
                                 </div>
                              ))}
                              {!isJobsLoading && !activeJobs.length && (
                                 <div className="text-sm text-[#64748B] py-6">No active jobs found.</div>
                              )}
                           </div>
                        </div>

                        {/* Performance Stats */}
                        <div className="pt-10 border-t border-gray-100">
                           <h3 className="text-[11px] font-bold text-[#94A3B8] mb-10 uppercase tracking-[0.2em]">Performance Stats</h3>
                           <div className="space-y-10">
                              {performanceStats.map((stat) => (
                                 <div key={stat.label}>
                                    <div className="flex items-center justify-between mb-4">
                                       <span className="text-[12px] font-bold text-[#64748B]">{stat.label}</span>
                                       <span className="text-[12px] font-bold text-[#001C34]">{stat.value}%</span>
                                    </div>
                                    <div className="w-full h-2 bg-gray-50 rounded-full overflow-hidden">
                                       <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${stat.value}%`, backgroundColor: stat.color }} />
                                    </div>
                                 </div>
                              ))}
                           </div>
                        </div>

                        {/* Recent Reviews */}
                        <div className="pt-12 border-t border-gray-100">
                           <h3 className="text-[22px] font-bold text-[#001C34] mb-10">Recent Reviews</h3>
                           <div className="flex flex-col gap-10">
                              {reviews.map((review) => (
                                 <div key={review._id} className="pb-10 border-b border-gray-100 last:border-0 last:pb-0">
                                    <div className="flex items-center justify-between mb-4">
                                       <div className="flex items-center gap-4">
                                          <span className="text-[14px] font-bold text-[#001C34]">{`${review.user?.firstName || ""} ${review.user?.lastName || ""}`.trim() || "Anonymous"}</span>
                                          <div className="flex items-center gap-0.5 text-amber-500">
                                             {[...Array(5)].map((_, i) => <Star key={i} size={12} fill={i < Math.round(Number(review?.reviews?.userReview || 0)) ? "currentColor" : "none"} />)}
                                          </div>
                                          <span className="text-[#94A3B8] font-bold text-[12px]">{Number(review?.reviews?.userReview || 0).toFixed(1)} / 5.0</span>
                                       </div>
                                    </div>
                                    <p className="text-[12px] text-[#64748B] leading-[1.8] mb-6 font-medium max-w-4xl">
                                       Service: {review.serviceType || "N/A"} • Booking: {review.bookingId || "N/A"}
                                    </p>
                                    <p className="text-[13px] text-[#001C34] leading-[1.8] mb-6 font-medium max-w-4xl">
                                       {review?.reviews?.userRecommendation || "No recommendation message provided."}
                                    </p>
                                    <div className="flex items-center gap-8 text-[11px] text-[#94A3B8] font-bold uppercase tracking-wider">
                                       <span>- {review.flight?.airport?.name || "Airport N/A"}</span>
                                       <span className="flex items-center gap-2"><Clock size={14} /> {dayjs(review.updatedAt || review.createdAt).format("YYYY-MM-DD")}</span>
                                       <span className="flex items-center gap-2"><Clock size={14} /> {dayjs(review.updatedAt || review.createdAt).format("HH:mm")}</span>
                                    </div>
                                 </div>
                              ))}
                              {!isReviewsLoading && !reviews.length && (
                                 <div className="text-sm text-[#64748B] py-6">No reviews available.</div>
                              )}
                           </div>
                        </div>
                     </div>
                  )}

                  {activeTab === "Clients Served" && (
                     <div className="flex flex-col gap-10">
                        <div className="flex items-center justify-between pb-8 border-b border-gray-100">
                           <h3 className="text-[22px] font-bold text-[#001C34]">All Clients Served ({concierge?.stats?.totalJobs ?? jobs.length})</h3>
                           <div className="relative">
                              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-[#94A3B8]" size={18} />
                              <input
                                 type="text"
                                 placeholder="Search by booking ID, or name"
                                 className="h-14 pl-14 pr-8 bg-white border border-gray-200 rounded-[16px] text-[14px] font-medium text-[#64748B] w-[400px] focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-400/50 transition-all"
                              />
                           </div>
                        </div>

                        <div className="overflow-x-auto custom-scrollbar">
                           <table className="w-full border-separate border-spacing-0 min-w-[1100px]">
                              <thead>
                                 <tr className="text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider bg-[#F8FAFC]">
                                    <th className="px-6 py-4 text-left first:rounded-l-2xl">Booking ID</th>
                                    <th className="px-6 py-4 text-left">Client Name</th>
                                    <th className="px-6 py-4 text-left font-bold">Service</th>
                                    <th className="px-6 py-4 text-left">Amount Earned</th>
                                    <th className="px-6 py-4 text-left text-center">Airport</th>
                                    <th className="px-6 py-4 text-left text-center">Date & Time</th>
                                    <th className="px-6 py-4 text-left">Backup Concierge</th>
                                    <th className="px-6 py-4 text-left last:rounded-r-2xl">Status</th>
                                 </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-50">
                                 {completedJobs.map((job) => (
                                    <tr key={job._id} className="hover:bg-gray-50/50 transition-all">
                                       <td className="px-6 py-5 text-[12px] text-[#64748B] font-bold">{job.bookingId || job._id}</td>
                                       <td className="px-6 py-5">
                                          <div className="flex flex-col">
                                             <span className="text-[13px] font-bold text-[#001C34]">{`${job.user?.firstName || ""} ${job.user?.lastName || ""}`.trim() || "N/A"}</span>
                                             <span className="text-[11px] text-[#64748B] font-medium">{job.user?.email || "N/A"}</span>
                                          </div>
                                       </td>
                                       <td className="px-6 py-5 text-[12px] text-[#64748B] font-bold">{job.serviceType || "N/A"}</td>
                                       <td className="px-6 py-5 text-[12px] font-bold text-[#001C34]">${Number(job.financials?.conciergeEarnings || 0).toFixed(2)}</td>
                                       <td className="px-6 py-5 text-[12px] font-bold text-center text-[#64748B] uppercase tracking-tighter">{job.flight?.airport?.code || "N/A"}</td>
                                       <td className="px-6 py-5 text-[12px] text-[#64748B] text-center font-bold">{dayjs(job.flight?.dateTime || job.createdAt).format("YYYY-MM-DD HH:mm")}</td>
                                       <td className="px-6 py-5 text-[12px] text-[#64748B] font-bold">{job.assignment?.backupConcierge || "-"}</td>
                                       <td className="px-6 py-5">
                                          <span className="bg-[#F0FDF4] text-[#16A34A] text-[10px] font-bold px-4 py-1.5 rounded-full">{job.status}</span>
                                       </td>
                                    </tr>
                                 ))}
                                 {!isJobsLoading && !completedJobs.length && (
                                    <tr>
                                       <td colSpan={8} className="px-6 py-8 text-sm text-[#64748B]">No completed jobs found.</td>
                                    </tr>
                                 )}
                              </tbody>
                           </table>
                        </div>
                     </div>
                  )}

                  {activeTab === "Payment Request" && (
                     <div className="flex flex-col gap-10">
                        <div className="bg-[#FFFFFF] p-6 lg:p-10 rounded-[32px] border border-gray-100 shadow-sm">
                           <div className="mb-10">
                              <h2 className="text-[14px] lg:text-[20px] font-bold text-[#001C34] mb-2">Concierge Payout Structure</h2>
                              <p className="text-[14px] text-[#374758] font-[400] tracking-tight">Transactions, base payouts, tier adjustments, and performance bonuses</p>
                           </div>

                           <div className="flex items-center gap-8 border-b border-gray-100 mb-10 overflow-x-auto scrollbar-none pb-1">
                              {PAYMENT_STRUCTURE_TABS.map(tab => (
                                 <button
                                    key={tab}
                                    onClick={() => setActivePaymentTab(tab)}
                                    className={`pb-4 text-[13px] lg:text-[14px] font-medium transition-all relative whitespace-nowrap px-2 ${activePaymentTab === tab ? "text-[#001C34]" : "text-[#344256] hover:text-gray-600"
                                       }`}
                                 >
                                    {tab} {tab === "Transactions" && `(${paymentTransactionCount})`}
                                    {activePaymentTab === tab && <div className="absolute bottom-0 left-0 w-full h-[3px] bg-[#3B82F6] rounded-t-full shadow-[0_-2px_8px_rgba(59,130,246,0.3)]" />}
                                 </button>
                              ))}
                           </div>

                           {activePaymentTab === "Transactions" ? (
                              <>
                                 <div className="flex flex-col md:flex-row gap-4 mb-10 items-center">
                                    <div className="relative flex-1">
                                       <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                                       <input
                                          type="text"
                                          placeholder="Search"
                                          value={paymentSearchQuery}
                                          onChange={e => setPaymentSearchQuery(e.target.value)}
                                          className="w-full h-14 pl-14 pr-4 bg-white border border-gray-100 rounded-[14px] focus:outline-none transition-all text-[15px] font-medium shadow-none"
                                       />
                                    </div>
                                 </div>

                                 <div className="flex flex-col gap-6">
                                   {isPaymentsLoading ? (
                                       [1, 2, 3].map(i => <div key={i} className="bg-white rounded-[24px] border border-gray-100 h-32 animate-pulse" />)
                                    ) : filteredPayments.length === 0 ? (
                                       <p className="text-gray-400 text-center py-20">No transactions found</p>
                                    ) : (
                                       filteredPayments.map(req => {
                                          const mappedPayment = {
                                             ...req,
                                             id: req._id,
                                             paymentId: formatPayoutId(req),
                                             kind: "payout",
                                             user: {
                                                name: getFullName(req?.user || concierge),
                                                role: "Concierge",
                                                email: req?.user?.email || concierge?.email,
                                                phoneNo: req?.user?.phoneNo || concierge?.phoneNo,
                                                img_url: getConciergeImageUrl(req?.user || concierge),
                                             },
                                             bookingId: req.serviceDetails || req.payoutCode || req.booking?.bookingId || "N/A",
                                             serviceType: req.serviceDetails || req.notes || req.description || "N/A",
                                             method: req.payoutMethod || req.paymentMethod || "N/A",
                                             status: formatPaymentStatus(req.status),
                                             description: req.notes || req.serviceDetails || req.description || "Payout request",
                                             amount: Number(req.amount || 0),
                                             date: dayjs(req.createdAt).format("YYYY-MM-DD HH:mm"),
                                             transactionId: req._id,
                                          };

                                          return (
                                             <div
                                                key={req._id}
                                                className="flex flex-col md:flex-row items-center justify-between p-6 bg-white border border-gray-100 rounded-[24px] hover:border-[#3B82F6]/30 transition-all gap-8 cursor-pointer"
                                                onClick={() => {
                                                   setSelectedPayment(mappedPayment);
                                                   onDetailsOpen();
                                                }}
                                             >
                                                <div className="flex items-center gap-8 flex-1">
                                                   <div className="shrink-0">
                                                      {mappedPayment.user.img_url ? (
                                                         <img
                                                            src={mappedPayment.user.img_url}
                                                            className="w-[100px] h-[100px] rounded-full object-cover border border-gray-100 shadow-sm"
                                                            alt={mappedPayment.user.name}
                                                         />
                                                      ) : (
                                                         <div className="w-[100px] h-[100px] rounded-full border border-gray-100 shadow-sm bg-gray-100 text-[#64748B] font-bold text-[28px] flex items-center justify-center">
                                                            {mappedPayment.user.name.split(" ").filter(Boolean).map((x) => x[0]).join("").slice(0, 2).toUpperCase() || "NA"}
                                                         </div>
                                                      )}
                                                   </div>
                                                   <div className="flex flex-col gap-2">
                                                      <div className="flex items-center gap-4">
                                                         <span className="text-[16px] font-semibold text-[#001C34]">{mappedPayment.paymentId}</span>
                                                         <span className={`px-5 py-1.5 rounded-full text-[14px] font-bold border ${getPaymentStatusClass(mappedPayment.status)}`}>
                                                            {mappedPayment.status}
                                                         </span>
                                                      </div>
                                                      <div className="flex items-center text-[16px] font-[400] text-[#344256]">
                                                         <span className="text-[#001C34]">{mappedPayment.user.name}</span>
                                                         <span className="mx-2">•</span>
                                                         <span>{mappedPayment.bookingId || "N/A"}</span>
                                                      </div>
                                                      <div className="text-[16px] text-[#344256] font-[400]">{mappedPayment.description}</div>
                                                      <div className="text-[12px] text-[#94A3B8] font-medium break-all">Transaction ID: {mappedPayment.transactionId}</div>
                                                   </div>
                                                </div>

                                                <div className="flex items-center gap-10">
                                                   <div className="flex flex-col items-end gap-1.5 min-w-[120px]">
                                                      <span className="text-[16px] font-semibold text-[#001C34]">${mappedPayment.amount.toFixed(2)}</span>
                                                      <span className="text-[14px] text-[#344256] font-[400]">{mappedPayment.method || "N/A"}</span>
                                                      <span className="text-[14px] text-[#344256] font-[400]">{mappedPayment.date}</span>
                                                   </div>

                                                   <div className="flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
                                                      <button
                                                         className="p-3.5 text-[#64748B] hover:bg-gray-100 rounded-full transition-all"
                                                         onClick={() => {
                                                            setSelectedPayment(mappedPayment);
                                                            onDetailsOpen();
                                                         }}
                                                      >
                                                         <Eye size={20} />
                                                      </button>
                                                   </div>
                                                </div>
                                             </div>
                                          );
                                       })
                                    )}
                                 </div>
                              </>
                           ) : activePaymentTab === "Package Payouts" ? (
                              <ConciergePackagePayouts />
                           ) : activePaymentTab === "Add-On Payouts" ? (
                              <ConciergeAddOnPayouts />
                           ) : activePaymentTab === "Bonuses & Adjustments" ? (
                              <ConciergeBonusesAdjustments />
                           ) : null}
                        </div>
                     </div>
                  )}

                  {activeTab === "KYC Verification" && (
                     <div className="flex flex-col gap-10">
                        <h3 className="text-[22px] font-bold text-[#001C34] pb-8 border-b border-gray-100">Concierge KYC Verifications</h3>
                        <div className="grid grid-cols-2 gap-6">
                           <div className="bg-[#F8FAFC] border border-gray-100 rounded-[20px] p-6">
                              <p className="text-[12px] font-bold text-[#94A3B8] uppercase tracking-wider mb-2">Verification Status</p>
                              <p className="text-[18px] font-bold text-[#001C34]">{concierge?.verified ? "Verified" : "Pending Verification"}</p>
                           </div>
                           <div className="bg-[#F8FAFC] border border-gray-100 rounded-[20px] p-6">
                              <p className="text-[12px] font-bold text-[#94A3B8] uppercase tracking-wider mb-2">SSN On File</p>
                              <p className="text-[18px] font-bold text-[#001C34]">{concierge?.legal?.ssn || "Not provided"}</p>
                           </div>
                           <div className="bg-[#F8FAFC] border border-gray-100 rounded-[20px] p-6">
                              <p className="text-[12px] font-bold text-[#94A3B8] uppercase tracking-wider mb-2">Profile Bio</p>
                              <p className="text-[14px] font-medium text-[#344256]">{concierge?.profile?.bio || "No bio submitted"}</p>
                           </div>
                           <div className="bg-[#F8FAFC] border border-gray-100 rounded-[20px] p-6">
                              <p className="text-[12px] font-bold text-[#94A3B8] uppercase tracking-wider mb-2">Profile Status</p>
                              <p className="text-[18px] font-bold text-[#001C34]">{getEffectiveConciergeStatus(concierge)}</p>
                           </div>
                        </div>
                     </div>
                  )}
               </div>
            </div>
         </div>

         <PaymentDetailsModal
            isOpen={isDetailsOpen}
            onClose={onDetailsClose}
            payment={selectedPayment}
            onApprove={() => console.log("Approved")}
            onReject={() => console.log("Rejected")}
            onMarkAsPaid={() => console.log("Marked as Paid")}
         />

         <UserModal
            isOpen={isUserModalOpen}
            onOpenChange={onUserModalOpenChange}
            edit={editConcierge}
         />
      </RootContainer>
   );
}
